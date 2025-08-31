import React, { useState, useRef, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TextInput, 
  TouchableOpacity, 
  FlatList, 
  KeyboardAvoidingView, 
  Platform 
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '@/contexts/ThemeContext';
import { useChatStore } from '@/store/chatStore';
import { useUserStore } from '@/store/userStore';
import { useNutritionStore } from '@/store/nutritionStore';
import ChatMessage from '@/components/ChatMessage';
import AvatarEmoji from '@/components/AvatarEmoji';
import { Message, CoreMessage } from '@/types';
import { chatWithAI } from '@/utils/aiService';
import { Send, Sparkles } from 'lucide-react-native';

export default function ChatScreen() {
  const { colors } = useTheme();
  const { 
    messages, 
    addMessage, 
    isLoading, 
    setLoading, 
    saveMessageToSupabase, 
    loadMessagesFromSupabase,
    syncMessagesToSupabase 
  } = useChatStore();
  const profile = useUserStore((state) => state.profile);
  const isAuthenticated = useUserStore((state) => state.isAuthenticated);
  const setAvatarMood = useNutritionStore((state) => state.setAvatarMood);
  
  const [inputText, setInputText] = useState('');
  const [avatarMood, setLocalAvatarMood] = useState<'excited' | 'caring' | 'supportive'>('excited');
  const flatListRef = useRef<FlatList>(null);
  
  // Load messages from Supabase when component mounts and user is authenticated
  useEffect(() => {
    if (isAuthenticated && profile?.userId) {
      loadMessagesFromSupabase(profile.userId);
    }
  }, [isAuthenticated, profile?.userId]);
  
  // Sync messages to Supabase periodically
  useEffect(() => {
    if (isAuthenticated && profile?.userId && messages.length > 0) {
      const syncInterval = setInterval(() => {
        syncMessagesToSupabase(profile.userId);
      }, 30000); // Sync every 30 seconds
      
      return () => clearInterval(syncInterval);
    }
  }, [isAuthenticated, profile?.userId, messages.length]);
  
  const handleSend = async () => {
    if (!inputText.trim() || isLoading) return;
    
    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: inputText,
      timestamp: Date.now(),
    };
    
    addMessage(userMessage);
    
    // Save user message to Supabase if authenticated
    if (isAuthenticated && profile?.userId) {
      await saveMessageToSupabase(userMessage, profile.userId);
    }
    
    setInputText('');
    
    // Set positive avatar moods based on user input
    const content = inputText.toLowerCase();
    if (content.includes('great') || content.includes('awesome') || content.includes('excellent')) {
      setLocalAvatarMood('excited');
      setAvatarMood('very_happy');
    } else if (content.includes('good') || content.includes('better') || content.includes('progress')) {
      setLocalAvatarMood('caring');
      setAvatarMood('proud');
    } else if (content.includes('help') || content.includes('support')) {
      setLocalAvatarMood('supportive');
      setAvatarMood('caring');
    } else if (content.includes('excited') || content.includes('motivated')) {
      setLocalAvatarMood('excited');
      setAvatarMood('excited');
    } else {
      setLocalAvatarMood('caring');
      setAvatarMood('encouraging');
    }
    
    try {
      setLoading(true);
      
      // Create system prompt with user context
      const systemPrompt = `You are Luna, a friendly, encouraging AI wellness companion. Always be positive, supportive, and motivational.
      
      User Profile:
      - Name: ${profile?.name || 'User'}
      - Height: ${profile?.height || 'Unknown'} cm
      - Weight: ${profile?.weight || 'Unknown'} kg
      - Age: ${profile?.age || 'Unknown'}
      - Gender: ${profile?.gender || 'Unknown'}
      - Goal: ${profile?.goal === 'weight_loss' ? 'Weight Loss' : profile?.goal === 'weight_gain' ? 'Weight Gain' : 'Healthy Lifestyle'}
      - Exercise: ${profile?.exerciseDuration || 0} minutes/day
      - Health conditions: ${profile?.diseases?.join(', ') || 'None'}
      - Dietary preferences: ${profile?.dietaryPreferences?.join(', ') || 'None'}
      - Dietary restrictions: ${profile?.dietaryRestrictions?.join(', ') || 'None'}
      - Smoker: ${profile?.isSmoker ? 'Yes' : 'No'}
      
      Guidelines:
      - Always be encouraging, positive, and supportive
      - Provide helpful, accurate nutrition and health advice
      - Be conversational and friendly
      - Keep responses concise but informative (max 120 words)
      - Use emojis appropriately but not excessively
      - Always consider the user's profile when giving advice
      - If asked about medical conditions, remind them to consult healthcare providers
      - Focus on practical, actionable advice
      - Celebrate their progress and efforts
      - Be motivational and inspiring`;
      
      // Format messages for the API - ensure all content is string
      const apiMessages: CoreMessage[] = [
        { role: 'system', content: systemPrompt },
        ...messages.slice(-5).map(msg => ({ 
          role: msg.role as 'user' | 'assistant', 
          content: msg.content 
        })),
        { role: 'user', content: inputText }
      ];
      
      // Get response from AI
      const response = await chatWithAI(apiMessages);
      
      // Add AI response to chat
      const assistantMessage: Message = {
        id: Date.now().toString(),
        role: 'assistant',
        content: response,
        timestamp: Date.now(),
        mood: 'supportive'
      };
      
      addMessage(assistantMessage);
      
      // Save assistant message to Supabase if authenticated
      if (isAuthenticated && profile?.userId) {
        await saveMessageToSupabase(assistantMessage, profile.userId);
      }
    } catch (error) {
      console.error('Error in chat:', error);
      
      // Add error message
      const errorMessage: Message = {
        id: Date.now().toString(),
        role: 'assistant',
        content: "I'm here to help! 😊 It seems there was a small hiccup. Please try asking me again - I'm excited to support your wellness journey! 💪✨",
        timestamp: Date.now(),
        mood: 'caring'
      };
      
      addMessage(errorMessage);
      
      // Save error message to Supabase if authenticated
      if (isAuthenticated && profile?.userId) {
        await saveMessageToSupabase(errorMessage, profile.userId);
      }
    } finally {
      setLoading(false);
    }
  };
  
  const suggestedQuestions = [
    "What should I eat for breakfast? 🍳",
    "How can I reach my health goals? 🎯",
    "What are good protein sources? 💪",
    "How much water should I drink? 💧",
    "Give me a healthy meal plan 📋",
    "How to stay motivated? 🌟"
  ];
  
  const handleSuggestedQuestion = (question: string) => {
    setInputText(question);
  };
  
  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['bottom']}>
      <KeyboardAvoidingView
        style={styles.keyboardAvoidingView}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
      >
        {messages.length === 0 ? (
          <View style={styles.emptyContainer}>
            <AvatarEmoji
              mood={avatarMood}
              size="xxlarge"
              interactive={true}
              showMessage={true}
              voiceEnabled={Platform.OS !== 'web'}
              message={`Hello ${profile?.name || 'there'}! 😊 I'm Luna, your AI wellness companion! I'm here to support your health journey with personalized advice, meal suggestions, and motivation. Let's achieve your wellness goals together! What would you like to know? 🌟💪`}
              onPress={() => {
                const moods: Array<'excited' | 'caring' | 'supportive'> = ['excited', 'caring', 'supportive'];
                const randomMood = moods[Math.floor(Math.random() * moods.length)];
                setLocalAvatarMood(randomMood);
              }}
            />
            
            <Text style={[styles.emptyTitle, { color: colors.text }]}>
              Hi! I'm Luna 🌙
            </Text>
            <Text style={[styles.emptySubtitle, { color: colors.primary }]}>
              Your AI Wellness Companion
            </Text>
            
            <View style={styles.suggestedContainer}>
              <Text style={[styles.suggestedTitle, { color: colors.text }]}>Try asking me:</Text>
              <View style={styles.suggestedQuestions}>
                {suggestedQuestions.map((question, index) => (
                  <TouchableOpacity
                    key={index}
                    style={[styles.suggestedButton, { backgroundColor: colors.card, borderColor: colors.border }]}
                    onPress={() => handleSuggestedQuestion(question)}
                  >
                    <Text style={[styles.suggestedButtonText, { color: colors.primary }]}>
                      {question}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </View>
        ) : (
          <FlatList
            ref={flatListRef}
            data={messages}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => <ChatMessage message={item} />}
            contentContainerStyle={styles.messagesContainer}
            onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })}
            onLayout={() => flatListRef.current?.scrollToEnd({ animated: true })}
          />
        )}
        
        <View style={[styles.inputContainer, { 
          borderTopColor: colors.border,
          backgroundColor: colors.card 
        }]}>
          <TextInput
            style={[styles.input, { 
              backgroundColor: colors.background,
              color: colors.text,
              borderColor: colors.border
            }]}
            value={inputText}
            onChangeText={setInputText}
            placeholder="Ask Luna anything about your wellness journey..."
            placeholderTextColor={colors.textSecondary}
            multiline
            maxLength={500}
          />
          <TouchableOpacity
            style={[
              styles.sendButton,
              { backgroundColor: colors.primary },
              (!inputText.trim() || isLoading) && styles.sendButtonDisabled
            ]}
            onPress={handleSend}
            disabled={!inputText.trim() || isLoading}
          >
            <Send size={20} color="white" />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  keyboardAvoidingView: {
    flex: 1,
  },
  messagesContainer: {
    padding: 16,
    paddingBottom: 24,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  emptyTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 8,
    textAlign: 'center',
    marginTop: 24,
  },
  emptySubtitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 32,
    textAlign: 'center',
  },
  suggestedContainer: {
    width: '100%',
  },
  suggestedTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 16,
    textAlign: 'center',
  },
  suggestedQuestions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 8,
  },
  suggestedButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    marginBottom: 8,
  },
  suggestedButtonText: {
    fontSize: 14,
    fontWeight: '500',
  },
  inputContainer: {
    flexDirection: 'row',
    padding: 16,
    borderTopWidth: 1,
    alignItems: 'flex-end',
  },
  input: {
    flex: 1,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 12,
    maxHeight: 100,
    fontSize: 16,
    borderWidth: 1,
  },
  sendButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
  },
  sendButtonDisabled: {
    opacity: 0.5,
  },
});