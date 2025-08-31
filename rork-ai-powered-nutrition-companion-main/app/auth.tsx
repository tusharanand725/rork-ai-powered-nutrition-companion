import React, { useState } from 'react';
import { View, Text, StyleSheet, Alert, TouchableOpacity, TextInput, Platform, Linking } from 'react-native';
import { router } from 'expo-router';
import { useTheme } from '@/contexts/ThemeContext';
import Button from '@/components/Button';
import Card from '@/components/Card';
import AvatarEmoji from '@/components/AvatarEmoji';
import { useUserStore } from '@/store/userStore';
import { LogIn, Mail, ArrowLeft } from 'lucide-react-native';
import { signInWithGoogle, signInWithEmail } from '@/lib/supabase';

export default function AuthScreen() {
  const { colors } = useTheme();
  const [isLoading, setIsLoading] = useState(false);
  const [email, setEmail] = useState('');
  const [showEmailForm, setShowEmailForm] = useState(false);
  const setAuthenticated = useUserStore((state) => state.setAuthenticated);
  const updateProfile = useUserStore((state) => state.updateProfile);
  const setGoogleTokens = useUserStore((state) => state.setGoogleTokens);
  
  const handleGoogleSignIn = async () => {
    try {
      setIsLoading(true);
      
      const { success, data, error } = await signInWithGoogle();
      
      if (success && data) {
        // Check if this is a web OAuth redirect response
        if ('provider' in data && 'url' in data) {
          // Web flow - user will be redirected to Google OAuth
          Alert.alert(
            "Redirecting to Google 🚀",
            "You'll be redirected to Google to complete sign-in. After authorization, you'll return to Luna!",
            [
              {
                text: "Continue",
                onPress: () => {
                  setIsLoading(false);
                }
              }
            ]
          );
        } else if ('user' in data && 'session' in data) {
          // Mobile demo flow or successful auth - create user profile
          const user = data.user;
          
          updateProfile({
            userId: user.id,
            email: user.email || 'demo@healthyluna.com',
            name: user.user_metadata?.name || user.user_metadata?.full_name || 'Wellness Enthusiast',
            photoUrl: user.user_metadata?.picture || user.user_metadata?.avatar_url || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=1780&auto=format&fit=crop',
            height: 170,
            weight: 70,
            age: 30,
            gender: 'other',
            goal: 'healthy_lifestyle',
            exerciseDuration: 30,
            dietaryRestrictions: [],
            dietaryPreferences: ['balanced', 'nutritious'],
            diseases: [],
            isSmoker: false
          });
          
          // Set Google tokens if available
          if (data.session?.access_token) {
            setGoogleTokens({
              accessToken: data.session.access_token,
              refreshToken: data.session.refresh_token || '',
              expiresAt: data.session.expires_at || Date.now() + 3600000,
            });
          }
          
          setAuthenticated(true);
          
          Alert.alert(
            "Welcome to Luna! 🎉",
            `Hello ${user.user_metadata?.name || 'Wellness Enthusiast'}! Your personalized wellness journey starts now. Luna is excited to help you achieve your health goals!`,
            [
              {
                text: "Let's Start! 🚀",
                onPress: () => {
                  router.replace('/(tabs)');
                  setIsLoading(false);
                }
              }
            ]
          );
        }
      } else {
        throw new Error(error || 'Google sign-in failed');
      }
    } catch (error) {
      console.error("Google sign-in error:", error);
      Alert.alert(
        "Sign In Error", 
        "Failed to sign in with Google. Please try again or use email sign-in.",
        [
          { text: "OK" }
        ]
      );
      setIsLoading(false);
    }
  };
  
  const handleEmailSignIn = async () => {
    if (!email || !email.includes('@')) {
      Alert.alert("Invalid Email", "Please enter a valid email address");
      return;
    }
    
    try {
      setIsLoading(true);
      
      const { success, data, error } = await signInWithEmail(email);
      
      if (success) {
        Alert.alert(
          "Check Your Email! 📧",
          "We've sent you a secure magic link! Click the link in your email to sign in and start your wellness journey with Luna.",
          [
            {
              text: "OK",
              onPress: () => {
                setShowEmailForm(false);
                setEmail('');
                setIsLoading(false);
              }
            }
          ]
        );
      } else {
        throw new Error(error || 'Email sign-in failed');
      }
    } catch (error) {
      console.error("Email sign-in error:", error);
      Alert.alert("Sign In Error", "Failed to send magic link. Please try again.");
      setIsLoading(false);
    }
  };
  
  if (showEmailForm) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={styles.content}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => setShowEmailForm(false)}
          >
            <ArrowLeft size={24} color={colors.text} />
          </TouchableOpacity>
          
          <AvatarEmoji
            mood="caring"
            size="xlarge"
            showMessage={true}
            voiceEnabled={Platform.OS !== 'web'}
            message="Enter your email and I'll send you a secure magic link to access your personalized wellness journey! ✨📧"
          />
          
          <Text style={[styles.title, { color: colors.text }]}>
            Sign in with Email
          </Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
            We'll send you a secure magic link to access your personalized wellness account with Luna.
          </Text>
          
          <View style={styles.inputContainer}>
            <TextInput
              style={[styles.emailInput, { 
                borderColor: colors.border, 
                backgroundColor: colors.card,
                color: colors.text 
              }]}
              placeholder="Enter your email address"
              placeholderTextColor={colors.textSecondary}
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
            />
          </View>
          
          <Button
            title="Send Magic Link ✨"
            onPress={handleEmailSignIn}
            isLoading={isLoading}
            leftIcon={<Mail size={20} color="white" />}
            style={styles.signInButton}
          />
          
          <Text style={[styles.privacyText, { color: colors.textSecondary }]}>
            By continuing, you agree to our Terms of Service and Privacy Policy. Your data is secure and encrypted.
          </Text>
        </View>
      </View>
    );
  }
  
  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.content}>
        <AvatarEmoji
          mood="excited"
          size="xxlarge"
          showMessage={true}
          interactive={true}
          voiceEnabled={Platform.OS !== 'web'}
          message="Welcome! I'm Luna, your AI wellness companion! Let's start your amazing health transformation journey together! 🌟💪"
        />
        
        <Text style={[styles.title, { color: colors.text }]}>
          Welcome to Luna 🌙
        </Text>
        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
          Your AI-powered wellness companion is ready to help you achieve your health goals with personalized guidance, voice support, and intelligent insights.
        </Text>
        
        <Card style={styles.featuresCard}>
          <Text style={[styles.featuresTitle, { color: colors.text }]}>
            What Luna offers you:
          </Text>
          
          <View style={styles.featuresList}>
            <View style={styles.featureItem}>
              <Text style={styles.featureEmoji}>🎯</Text>
              <Text style={[styles.featureText, { color: colors.textSecondary }]}>
                Personalized nutrition tracking & AI analysis
              </Text>
            </View>
            
            <View style={styles.featureItem}>
              <Text style={styles.featureEmoji}>🤖</Text>
              <Text style={[styles.featureText, { color: colors.textSecondary }]}>
                Intelligent meal recommendations & insights
              </Text>
            </View>
            
            <View style={styles.featureItem}>
              <Text style={styles.featureEmoji}>🗣️</Text>
              <Text style={[styles.featureText, { color: colors.textSecondary }]}>
                Voice interaction & motivational support
              </Text>
            </View>
            
            <View style={styles.featureItem}>
              <Text style={styles.featureEmoji}>📊</Text>
              <Text style={[styles.featureText, { color: colors.textSecondary }]}>
                Comprehensive health stats & progress tracking
              </Text>
            </View>
            
            <View style={styles.featureItem}>
              <Text style={styles.featureEmoji}>🔗</Text>
              <Text style={[styles.featureText, { color: colors.textSecondary }]}>
                Google Calendar & Tasks integration
              </Text>
            </View>
            
            <View style={styles.featureItem}>
              <Text style={styles.featureEmoji}>🔒</Text>
              <Text style={[styles.featureText, { color: colors.textSecondary }]}>
                Secure data storage with Supabase
              </Text>
            </View>
          </View>
        </Card>
        
        <Button
          title="Sign in with Google 🚀"
          onPress={handleGoogleSignIn}
          isLoading={isLoading}
          leftIcon={<LogIn size={20} color="white" />}
          style={styles.signInButton}
        />
        
        <Button
          title="Continue with Email 📧"
          onPress={() => setShowEmailForm(true)}
          isLoading={isLoading}
          variant="outline"
          leftIcon={<Mail size={20} color={colors.primary} />}
          style={styles.emailButton}
        />
        
        <Text style={[styles.privacyText, { color: colors.textSecondary }]}>
          By signing in, you agree to our Terms of Service and Privacy Policy. Your data is secure and encrypted with enterprise-grade security.
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
  },
  content: {
    padding: 24,
    alignItems: 'center',
  },
  backButton: {
    position: 'absolute',
    top: 20,
    left: 24,
    padding: 8,
    zIndex: 1,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 12,
    marginTop: 20,
  },
  subtitle: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 32,
    lineHeight: 22,
    paddingHorizontal: 20,
  },
  featuresCard: {
    width: '100%',
    marginBottom: 32,
    padding: 20,
  },
  featuresTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
    textAlign: 'center',
  },
  featuresList: {
    gap: 12,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  featureEmoji: {
    fontSize: 20,
    marginRight: 12,
  },
  featureText: {
    fontSize: 16,
    flex: 1,
  },
  inputContainer: {
    width: '100%',
    marginBottom: 24,
  },
  emailInput: {
    width: '100%',
    height: 50,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 16,
    fontSize: 16,
  },
  signInButton: {
    width: '100%',
    marginBottom: 16,
  },
  emailButton: {
    width: '100%',
    marginBottom: 24,
  },
  privacyText: {
    fontSize: 12,
    textAlign: 'center',
    lineHeight: 16,
  },
});