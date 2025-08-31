import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useUserStore } from '@/store/userStore';
import { theme } from '@/constants/theme';
import { fetchGoogleCalendarEvents, fetchGoogleTaskLists, fetchGoogleTasks } from '@/utils/googleService';

export default function GoogleCallbackScreen() {
  const params = useLocalSearchParams();
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  
  const setGoogleTokens = useUserStore((state) => state.setGoogleTokens);
  const setGoogleCalendarEvents = useUserStore((state) => state.setGoogleCalendarEvents);
  const setGoogleTasks = useUserStore((state) => state.setGoogleTasks);
  const setGoogleTaskLists = useUserStore((state) => state.setGoogleTaskLists);
  
  useEffect(() => {
    async function handleGoogleCallback() {
      try {
        // Check if we have an access_token in the URL
        const accessToken = params.access_token as string;
        const refreshToken = params.refresh_token as string;
        const expiresIn = params.expires_in ? parseInt(params.expires_in as string) : 3600;
        
        if (accessToken) {
          // Store the tokens
          setGoogleTokens({
            accessToken,
            refreshToken,
            expiresAt: Date.now() + expiresIn * 1000
          });
          
          // Fetch Google Calendar events
          const events = await fetchGoogleCalendarEvents();
          setGoogleCalendarEvents(events);
          
          // Fetch Google Task Lists
          const taskLists = await fetchGoogleTaskLists();
          setGoogleTaskLists(taskLists);
          
          // Fetch Google Tasks for the first list
          if (taskLists.length > 0) {
            const tasks = await fetchGoogleTasks(taskLists[0].id);
            setGoogleTasks(tasks);
          }
          
          // Navigate to dashboard
          setTimeout(() => {
            router.replace('/(tabs)');
          }, 1000);
        } else {
          setError('No access token found in the callback URL');
        }
      } catch (err) {
        console.error('Error in Google callback:', err);
        setError('Google authentication failed. Please try again.');
      } finally {
        setIsLoading(false);
      }
    }
    
    handleGoogleCallback();
  }, [params]);
  
  return (
    <View style={styles.container}>
      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
          <Text style={styles.loadingText}>Connecting to Google services...</Text>
        </View>
      ) : error ? (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>{error}</Text>
          <Text style={styles.errorSubtext}>
            Please try connecting again or contact support if the problem persists.
          </Text>
        </View>
      ) : (
        <View style={styles.successContainer}>
          <Text style={styles.successText}>Google services connected!</Text>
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