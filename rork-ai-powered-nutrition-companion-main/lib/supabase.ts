import { createClient } from '@supabase/supabase-js';
import { UserProfile, GoogleTokens } from '@/types';
import { Platform } from 'react-native';

// Supabase configuration - Replace with your actual values
const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL || 'https://your-project-id.supabase.co';
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || 'your-anon-key-here';

// Create Supabase client
export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: Platform.OS === 'web',
  },
});

// Google OAuth configuration
const GOOGLE_CLIENT_ID = Platform.select({
  web: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID || 'your-web-client-id.apps.googleusercontent.com',
  default: process.env.EXPO_PUBLIC_GOOGLE_CLIENT_ID || 'your-mobile-client-id.apps.googleusercontent.com',
});

const GOOGLE_CLIENT_SECRET = process.env.EXPO_PUBLIC_GOOGLE_CLIENT_SECRET || 'your-google-client-secret';

// Define response types
type OAuthResponse = {
  provider: string;
  url: string;
};

type AuthResponse = {
  user: {
    id: string;
    email: string;
    user_metadata: {
      name?: string;
      picture?: string;
      full_name?: string;
      avatar_url?: string;
    };
  };
  session: {
    access_token: string;
    refresh_token?: string;
    expires_at?: number;
    user: any;
  };
};

// Authentication functions
export async function signInWithGoogle() {
  try {
    if (Platform.OS === 'web') {
      // Web OAuth flow with Google
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          scopes: 'https://www.googleapis.com/auth/calendar https://www.googleapis.com/auth/tasks https://www.googleapis.com/auth/userinfo.profile https://www.googleapis.com/auth/userinfo.email',
          redirectTo: `${window.location.origin}/auth/callback`,
          queryParams: {
            access_type: 'offline',
            prompt: 'consent',
          },
        },
      });

      if (error) throw error;

      return {
        success: true,
        data: data as OAuthResponse
      };
    } else {
      // Mobile OAuth flow - For demo purposes, create a sample user
      // In production, you would use expo-auth-session or similar
      const demoUser = {
        id: 'demo-user-' + Date.now(),
        email: 'demo@healthyluna.com',
        user_metadata: {
          name: 'Wellness Enthusiast',
          picture: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=1780&auto=format&fit=crop',
          full_name: 'Wellness Enthusiast',
          avatar_url: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=1780&auto=format&fit=crop'
        }
      };
      
      return {
        success: true,
        data: {
          user: demoUser,
          session: {
            access_token: 'demo-access-token',
            refresh_token: 'demo-refresh-token',
            expires_at: Date.now() + 3600000,
            user: demoUser
          }
        } as AuthResponse
      };
    }
  } catch (error) {
    console.error('Error signing in with Google:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to sign in with Google'
    };
  }
}

export async function signInWithEmail(email: string) {
  try {
    const { data, error } = await supabase.auth.signInWithOtp({
      email,
      options: {
        emailRedirectTo: Platform.OS === 'web' ? `${window.location.origin}/auth/callback` : undefined,
      },
    });

    if (error) throw error;

    return {
      success: true,
      data
    };
  } catch (error) {
    console.error('Error signing in with email:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to sign in with email'
    };
  }
}

export async function signOut() {
  try {
    const { error } = await supabase.auth.signOut();
    
    if (error) throw error;

    return {
      success: true
    };
  } catch (error) {
    console.error('Error signing out:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to sign out'
    };
  }
}

export async function getCurrentUser() {
  try {
    const { data: { user }, error } = await supabase.auth.getUser();
    
    if (error) throw error;

    return {
      success: true,
      user
    };
  } catch (error) {
    console.error('Error getting current user:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to get current user'
    };
  }
}

export async function getGoogleTokens(): Promise<GoogleTokens | null> {
  try {
    const { data: { session } } = await supabase.auth.getSession();
    
    if (session?.provider_token && session?.provider_refresh_token) {
      return {
        accessToken: session.provider_token,
        refreshToken: session.provider_refresh_token,
        expiresAt: session.expires_at || Date.now() + 3600000, // 1 hour default
      };
    }
    
    return null;
  } catch (error) {
    console.error('Error getting Google tokens:', error);
    return null;
  }
}

export async function refreshGoogleToken(refreshToken: string): Promise<GoogleTokens | null> {
  try {
    const response = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        client_id: GOOGLE_CLIENT_ID || '',
        client_secret: GOOGLE_CLIENT_SECRET,
        refresh_token: refreshToken,
        grant_type: 'refresh_token',
      }),
    });

    if (!response.ok) {
      throw new Error('Failed to refresh token');
    }

    const data = await response.json();
    
    return {
      accessToken: data.access_token,
      refreshToken: refreshToken, // Refresh token usually stays the same
      expiresAt: Date.now() + (data.expires_in * 1000),
    };
  } catch (error) {
    console.error('Error refreshing Google token:', error);
    return null;
  }
}

export async function updateUserProfile(userId: string, profile: Partial<UserProfile>) {
  try {
    const { data, error } = await supabase
      .from('user_profiles')
      .upsert({
        user_id: userId,
        ...profile,
        updated_at: new Date().toISOString()
      })
      .select()
      .single();

    if (error) throw error;

    return {
      success: true,
      profile: data
    };
  } catch (error) {
    console.error('Error updating user profile:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to update user profile'
    };
  }
}

export async function getUserProfile(userId: string) {
  try {
    const { data, error } = await supabase
      .from('user_profiles')
      .select('*')
      .eq('user_id', userId)
      .single();

    if (error) throw error;

    return {
      success: true,
      profile: data
    };
  } catch (error) {
    console.error('Error getting user profile:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to get user profile'
    };
  }
}

// Meal entries functions
export async function saveMealEntry(mealEntry: any) {
  try {
    const { data, error } = await supabase
      .from('meal_entries')
      .insert(mealEntry)
      .select()
      .single();

    if (error) throw error;

    return {
      success: true,
      data
    };
  } catch (error) {
    console.error('Error saving meal entry:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to save meal entry'
    };
  }
}

export async function getMealEntries(userId: string, startDate?: string, endDate?: string) {
  try {
    let query = supabase
      .from('meal_entries')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (startDate) {
      query = query.gte('date', startDate);
    }
    
    if (endDate) {
      query = query.lte('date', endDate);
    }

    const { data, error } = await query;

    if (error) throw error;

    return {
      success: true,
      data
    };
  } catch (error) {
    console.error('Error getting meal entries:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to get meal entries'
    };
  }
}

// Chat messages functions
export async function saveChatMessage(message: any) {
  try {
    const { data, error } = await supabase
      .from('chat_messages')
      .insert(message)
      .select()
      .single();

    if (error) throw error;

    return {
      success: true,
      data
    };
  } catch (error) {
    console.error('Error saving chat message:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to save chat message'
    };
  }
}

export async function getChatMessages(userId: string, limit: number = 50) {
  try {
    const { data, error } = await supabase
      .from('chat_messages')
      .select('*')
      .eq('user_id', userId)
      .order('timestamp', { ascending: true })
      .limit(limit);

    if (error) throw error;

    return {
      success: true,
      data
    };
  } catch (error) {
    console.error('Error getting chat messages:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to get chat messages'
    };
  }
}

// Initialize Supabase auth listener
export function initializeAuthListener(onAuthStateChange: (user: any) => void) {
  const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
    console.log('Auth state changed:', event, session?.user?.id);
    onAuthStateChange(session?.user || null);
  });

  return subscription;
}

// Database setup helper functions
export async function createUserProfilesTable() {
  const { error } = await supabase.rpc('create_user_profiles_table_if_not_exists');
  if (error) console.error('Error creating user_profiles table:', error);
  return !error;
}

export async function createMealEntriesTable() {
  const { error } = await supabase.rpc('create_meal_entries_table_if_not_exists');
  if (error) console.error('Error creating meal_entries table:', error);
  return !error;
}

export async function createChatMessagesTable() {
  const { error } = await supabase.rpc('create_chat_messages_table_if_not_exists');
  if (error) console.error('Error creating chat_messages table:', error);
  return !error;
}

// Setup all required database tables
export async function setupDatabase() {
  try {
    const results = await Promise.all([
      createUserProfilesTable(),
      createMealEntriesTable(),
      createChatMessagesTable(),
    ]);

    const allSuccessful = results.every(result => result === true);
    
    return {
      success: allSuccessful,
      message: allSuccessful ? 'Database setup completed successfully' : 'Some tables failed to create'
    };
  } catch (error) {
    console.error('Error setting up database:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to setup database'
    };
  }
}