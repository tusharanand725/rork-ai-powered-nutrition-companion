import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { supabase } from '@/lib/supabase';
import { useUserStore } from '@/store/userStore';
import { theme } from '@/constants/theme';

export default function AuthCallbackScreen() {
  const params = useLocalSearchParams();
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  
  const setAuthenticated = useUserStore((state) => state.setAuthenticated);
  const updateProfile = useUserStore((state) => state.updateProfile);
  
  useEffect(() => {
    async function handleAuthCallback() {
      try {
        // Check if we have an access_token and refresh_token in the URL
        const accessToken = params.access_token as string;
        const refreshToken = params.refresh_token as string;
        
        if (accessToken && refreshToken) {
          // Set the session manually
          const { error } = await supabase.auth.setSession({
            access_token: accessToken,
            refresh_token: refreshToken,
          });
          
          if (error) {
            throw error;
          }
        }
        
        // Get the user data
        const { data: { user }, error: userError } = await supabase.auth.getUser();
        
        if (userError) {
          throw userError;
        }
        
        if (user) {
          // Update user profile with Google data
          updateProfile({
            userId: user.id,
            email: user.email,
            name: user.user_metadata?.full_name || user.email?.split('@')[0] || 'User',
            photoUrl: user.user_metadata?.avatar_url,
            // Set default values for new users
            height: 170,
            weight: 70,
            age: 30,
            gender: 'other',
            goal: 'maintenance',
            exerciseDuration: 30,
            dietaryRestrictions: [],
            dietaryPreferences: [],
            diseases: [],
          });
          
          // Set authenticated state
          setAuthenticated(true);
          
          // Navigate to home screen
          router.replace('/(tabs)');
        } else {
          setError('No user data found');
        }
      } catch (err) {
        console.error('Error in auth callback:', err);
        setError('Authentication failed. Please try again.');
      } finally {
        setIsLoading(false);
      }
    }
    
    handleAuthCallback();
  }, [params]);
  
  return (
    <View style={styles.container}>
      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
          <Text style={styles.loadingText}>Completing authentication...</Text>
        </View>
      ) : error ? (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>{error}</Text>
          <Text style={styles.errorSubtext}>
            Please try signing in again or contact support if the problem persists.
          </Text>
        </View>
      ) : (
        <View style={styles.successContainer}>
          <Text style={styles.successText}>Authentication successful!</Text>
          <Text style={styles.successSubtext}>Redirecting to your dashboard...</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: theme.colors.background,
    padding: theme.spacing.xl,
  },
  loadingContainer: {
    alignItems: 'center',
  },
  loadingText: {
    marginTop: theme.spacing.md,
    fontSize: theme.typography.fontSizes.md,
    color: theme.colors.textSecondary,
  },
  errorContainer: {
    alignItems: 'center',
  },
  errorText: {
    fontSize: theme.typography.fontSizes.lg,
    fontWeight: '600',
    color: theme.colors.error,
    marginBottom: theme.spacing.md,
    textAlign: 'center',
  },
  errorSubtext: {
    fontSize: theme.typography.fontSizes.md,
    color: theme.colors.textSecondary,
    textAlign: 'center',
  },
  successContainer: {
    alignItems: 'center',
  },
  successText: {
    fontSize: theme.typography.fontSizes.lg,
    fontWeight: '600',
    color: theme.colors.success,
    marginBottom: theme.spacing.md,
    textAlign: 'center',
  },
  successSubtext: {
    fontSize: theme.typography.fontSizes.md,
    color: theme.colors.textSecondary,
    textAlign: 'center',
  },
});