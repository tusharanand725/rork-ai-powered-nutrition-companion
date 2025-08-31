import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Message } from '@/types';
import { saveChatMessage, getChatMessages } from '@/lib/supabase';

interface ChatState {
  messages: Message[];
  isLoading: boolean;
  lastSyncedAt: number;
  
  // Actions
  addMessage: (message: Message) => void;
  setMessages: (messages: Message[]) => void;
  clearMessages: () => void;
  setLoading: (isLoading: boolean) => void;
  
  // Supabase sync functions
  syncMessagesToSupabase: (userId: string) => Promise<void>;
  loadMessagesFromSupabase: (userId: string) => Promise<void>;
  saveMessageToSupabase: (message: Message, userId: string) => Promise<void>;
}

export const useChatStore = create<ChatState>()(
  persist(
    (set, get) => ({
      messages: [],
      isLoading: false,
      lastSyncedAt: 0,
      
      addMessage: (message) => {
        set((state) => ({
          messages: [...state.messages, message]
        }));
      },
      
      setMessages: (messages) => {
        set({
          messages,
          lastSyncedAt: Date.now()
        });
      },
      
      clearMessages: () => {
        set({
          messages: [],
          lastSyncedAt: 0
        });
      },
      
      setLoading: (isLoading) => {
        set({ isLoading });
      },
      
      // Save a single message to Supabase
      saveMessageToSupabase: async (message: Message, userId: string) => {
        try {
          const messageData = {
            id: message.id,
            user_id: userId,
            role: message.role,
            content: message.content,
            timestamp: message.timestamp,
            mood: message.mood || null,
            created_at: new Date(message.timestamp).toISOString(),
          };
          
          const { success, error } = await saveChatMessage(messageData);
          
          if (!success) {
            console.error('Failed to save message to Supabase:', error);
          }
        } catch (error) {
          console.error('Error saving message to Supabase:', error);
        }
      },
      
      // Load messages from Supabase
      loadMessagesFromSupabase: async (userId: string) => {
        try {
          set({ isLoading: true });
          
          const { success, data, error } = await getChatMessages(userId, 100);
          
          if (success && data) {
            const messages: Message[] = data.map((msg: any) => ({
              id: msg.id,
              role: msg.role,
              content: msg.content,
              timestamp: msg.timestamp,
              mood: msg.mood,
            }));
            
            set({
              messages,
              lastSyncedAt: Date.now(),
              isLoading: false
            });
          } else {
            console.error('Failed to load messages from Supabase:', error);
            set({ isLoading: false });
          }
        } catch (error) {
          console.error('Error loading messages from Supabase:', error);
          set({ isLoading: false });
        }
      },
      
      // Sync local messages to Supabase (for offline-first approach)
      syncMessagesToSupabase: async (userId: string) => {
        try {
          const { messages, lastSyncedAt } = get();
          
          // Only sync messages that are newer than last sync
          const unsyncedMessages = messages.filter(msg => msg.timestamp > lastSyncedAt);
          
          if (unsyncedMessages.length === 0) {
            return;
          }
          
          // Save each unsynced message
          const savePromises = unsyncedMessages.map(message => {
            const messageData = {
              id: message.id,
              user_id: userId,
              role: message.role,
              content: message.content,
              timestamp: message.timestamp,
              mood: message.mood || null,
              created_at: new Date(message.timestamp).toISOString(),
            };
            
            return saveChatMessage(messageData);
          });
          
          await Promise.all(savePromises);
          
          set({ lastSyncedAt: Date.now() });
        } catch (error) {
          console.error('Error syncing messages to Supabase:', error);
        }
      },
    }),
    {
      name: 'chat-storage',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        messages: state.messages,
        lastSyncedAt: state.lastSyncedAt,
      }),
    }
  )
);