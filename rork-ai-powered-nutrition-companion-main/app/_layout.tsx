import React, { useEffect } from 'react';
import { Stack } from 'expo-router';
import { ThemeProvider } from '@/contexts/ThemeContext';
import { useUserStore } from '@/store/userStore';
import { initializeAuthListener } from '@/lib/supabase';

export default function RootLayout() {
  const setAuthenticated = useUserStore((state) => state.setAuthenticated);
  const updateProfile = useUserStore((state) => state.updateProfile);
  
  useEffect(() => {
    // Initialize Supabase auth listener
    const subscription = initializeAuthListener((user) => {
      if (user) {
        setAuthenticated(true);
        updateProfile({
          userId: user.id,
          email: user.email,
          name: user.user_metadata?.full_name || user.email?.split('@')[0] || 'User',
          photoUrl: user.user_metadata?.avatar_url,
        });
      } else {
        setAuthenticated(false);
      }
    });
    
    return () => {
      subscription?.unsubscribe();
    };
  }, []);
  
  return (
    <ThemeProvider>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="auth" />
        <Stack.Screen name="auth/callback" />
        <Stack.Screen name="(tabs)" />
      </Stack>
    </ThemeProvider>
  );
}