import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, ScrollView, TouchableOpacity, Alert, Platform } from 'react-native';
import { router } from 'expo-router';
import { useUserStore } from '@/store/userStore';
import { useTheme } from '@/contexts/ThemeContext';
import Card from '@/components/Card';
import Button from '@/components/Button';
import AvatarEmoji from '@/components/AvatarEmoji';
import { Sparkles, Heart, Shield, Users, LogIn } from 'lucide-react-native';

export default function IndexScreen() {
  const { colors } = useTheme();
  const isAuthenticated = useUserStore((state) => state.isAuthenticated);
  const checkAuth = useUserStore((state) => state.checkAuth);
  
  const [loading, setLoading] = useState(true);
  const [avatarMood, setAvatarMood] = useState<'excited' | 'joyful' | 'loving'>('excited');
  
  useEffect(() => {
    // Check authentication status with proper timing
    const initializeApp = async () => {
      try {
        // Give time for stores to initialize
        await new Promise(resolve => setTimeout(resolve, 300));
        
        const isUserAuthenticated = checkAuth();
        
        if (isUserAuthenticated) {
          // Navigate to the main app if authenticated
          router.replace('/(tabs)');
        } else {
          // Show the welcome screen
          setLoading(false);
        }
      } catch (error) {
        console.error('Error initializing app:', error);
        setLoading(false);
      }
    };
    
    initializeApp();
  }, [checkAuth]);
  
  // Cycle through positive moods for the avatar
  useEffect(() => {
    const moods: Array<'excited' | 'joyful' | 'loving'> = ['excited', 'joyful', 'loving'];
    let currentIndex = 0;
    
    const interval = setInterval(() => {
      currentIndex = (currentIndex + 1) % moods.length;
      setAvatarMood(moods[currentIndex]);
    }, 4000);
    
    return () => clearInterval(interval);
  }, []);
  
  const handleGetStarted = () => {
    router.push('/auth');
  };
  
  if (loading) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={styles.loadingContainer}>
          <AvatarEmoji
            mood="excited"
            size="xlarge"
            interactive={false}
            showMessage={false}
          />
          <Text style={[styles.title, { color: colors.text }]}>🌟 Healthy Lifestyle</Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
            Your personal AI nutrition companion
          </Text>
          <ActivityIndicator 
            size="large" 
            color={colors.primary} 
            style={styles.loader} 
          />
        </View>
      </View>
    );
  }
  
  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.content}>
        {/* Hero Section with Enhanced Avatar */}
        <View style={styles.heroSection}>
          <AvatarEmoji
            mood={avatarMood}
            size="xxlarge"
            interactive={true}
            showMessage={true}
            voiceEnabled={Platform.OS !== 'web'}
            message="Hi there! I'm Luna 🌙 Your AI wellness companion ready to transform your health journey! Let's create amazing healthy habits together! ✨💪"
            onPress={() => {
              const messages = [
                "Welcome to your wellness transformation! 🌟",
                "I'm so excited to be your health companion! 💖",
                "Together we'll achieve incredible results! 🚀",
                "Your journey to better health starts now! ✨"
              ];
              Alert.alert("Luna says:", messages[Math.floor(Math.random() * messages.length)]);
            }}
          />
          
          <Text style={[styles.heroTitle, { color: colors.text }]}>
            Meet Luna
          </Text>
          <Text style={[styles.heroSubtitle, { color: colors.primary }]}>
            Your AI Wellness Companion
          </Text>
          <Text style={[styles.heroDescription, { color: colors.textSecondary }]}>
            Experience personalized nutrition guidance, intelligent meal tracking, and motivational support powered by advanced AI technology. Luna learns your preferences and adapts to your lifestyle.
          </Text>
        </View>
        
        {/* Enhanced Features Section */}
        <View style={styles.featuresSection}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Why Choose Luna? ✨
          </Text>
          
          <Card style={styles.featureCard}>
            <Heart size={32} color={colors.primary} style={styles.featureIcon} />
            <Text style={[styles.featureTitle, { color: colors.text }]}>
              💖 Personalized Care
            </Text>
            <Text style={[styles.featureDescription, { color: colors.textSecondary }]}>
              Luna learns your unique preferences, health goals, and dietary needs to provide tailored recommendations that evolve with your journey.
            </Text>
          </Card>
          
          <Card style={styles.featureCard}>
            <Sparkles size={32} color={colors.secondary} style={styles.featureIcon} />
            <Text style={[styles.featureTitle, { color: colors.text }]}>
              🤖 AI-Powered Intelligence
            </Text>
            <Text style={[styles.featureDescription, { color: colors.textSecondary }]}>
              Advanced AI analyzes your nutrition data, provides intelligent meal suggestions, and offers real-time health insights with voice interaction.
            </Text>
          </Card>
          
          <Card style={styles.featureCard}>
            <Shield size={32} color={colors.success} style={styles.featureIcon} />
            <Text style={[styles.featureTitle, { color: colors.text }]}>
              🔒 Privacy & Security
            </Text>
            <Text style={[styles.featureDescription, { color: colors.textSecondary }]}>
              Your health data is encrypted and secure with Supabase. We prioritize your privacy while delivering exceptional personalized care.
            </Text>
          </Card>
          
          <Card style={styles.featureCard}>
            <Users size={32} color={colors.warning} style={styles.featureIcon} />
            <Text style={[styles.featureTitle, { color: colors.text }]}>
              🌟 24/7 Companion
            </Text>
            <Text style={[styles.featureDescription, { color: colors.textSecondary }]}>
              Luna is always available with voice support, motivation, and guidance. Your personal wellness companion never sleeps!
            </Text>
          </Card>
        </View>
        
        {/* Enhanced Benefits Section */}
        <Card style={styles.benefitsCard}>
          <Text style={[styles.benefitsTitle, { color: colors.text }]}>
            🚀 Transform Your Health Journey
          </Text>
          
          <View style={styles.benefitsList}>
            <View style={styles.benefitItem}>
              <Text style={styles.benefitEmoji}>🎯</Text>
              <Text style={[styles.benefitText, { color: colors.textSecondary }]}>
                Set and achieve personalized health goals with AI guidance
              </Text>
            </View>
            
            <View style={styles.benefitItem}>
              <Text style={styles.benefitEmoji}>📊</Text>
              <Text style={[styles.benefitText, { color: colors.textSecondary }]}>
                Track nutrition with intelligent food analysis and insights
              </Text>
            </View>
            
            <View style={styles.benefitItem}>
              <Text style={styles.benefitEmoji}>💪</Text>
              <Text style={[styles.benefitText, { color: colors.textSecondary }]}>
                Get motivated with daily encouragement and voice support
              </Text>
            </View>
            
            <View style={styles.benefitItem}>
              <Text style={styles.benefitEmoji}>🍎</Text>
              <Text style={[styles.benefitText, { color: colors.textSecondary }]}>
                Discover healthy meal recommendations tailored to you
              </Text>
            </View>
            
            <View style={styles.benefitItem}>
              <Text style={styles.benefitEmoji}>📱</Text>
              <Text style={[styles.benefitText, { color: colors.textSecondary }]}>
                Sync with Google Calendar, Tasks, and health apps
              </Text>
            </View>
            
            <View style={styles.benefitItem}>
              <Text style={styles.benefitEmoji}>🗣️</Text>
              <Text style={[styles.benefitText, { color: colors.textSecondary }]}>
                Voice interaction for hands-free wellness coaching
              </Text>
            </View>
            
            <View style={styles.benefitItem}>
              <Text style={styles.benefitEmoji}>🔒</Text>
              <Text style={[styles.benefitText, { color: colors.textSecondary }]}>
                Secure data storage with enterprise-grade encryption
              </Text>
            </View>
          </View>
        </Card>
        
        {/* Enhanced CTA Section */}
        <View style={styles.ctaSection}>
          <Text style={[styles.ctaTitle, { color: colors.text }]}>
            Ready to Start Your Transformation? 🌟
          </Text>
          <Text style={[styles.ctaDescription, { color: colors.textSecondary }]}>
            Join thousands of users who have transformed their health with Luna's personalized AI guidance and support.
          </Text>
          
          <Button
            title="Sign in with Google 🚀"
            onPress={handleGetStarted}
            style={styles.ctaButton}
            leftIcon={<LogIn size={20} color="white" />}
          />
          
          <TouchableOpacity onPress={handleGetStarted}>
            <Text style={[styles.alternativeText, { color: colors.primary }]}>
              Or continue with email →
            </Text>
          </TouchableOpacity>
        </View>
        
        {/* Footer */}
        <View style={styles.footer}>
          <Text style={[styles.footerText, { color: colors.textSecondary }]}>
            By continuing, you agree to our Terms of Service and Privacy Policy. Your data is secure and encrypted.
          </Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: 24,
    paddingBottom: 40,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 8,
    textAlign: 'center',
    marginTop: 20,
  },
  subtitle: {
    fontSize: 16,
    marginBottom: 24,
    textAlign: 'center',
    lineHeight: 22,
  },
  loader: {
    marginTop: 24,
  },
  heroSection: {
    alignItems: 'center',
    marginBottom: 40,
    paddingTop: 20,
  },
  heroTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    marginBottom: 8,
    textAlign: 'center',
    marginTop: 24,
  },
  heroSubtitle: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 16,
    textAlign: 'center',
  },
  heroDescription: {
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 24,
    paddingHorizontal: 20,
  },
  featuresSection: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 24,
    textAlign: 'center',
  },
  featureCard: {
    alignItems: 'center',
    padding: 24,
    marginBottom: 16,
  },
  featureIcon: {
    marginBottom: 16,
  },
  featureTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
    textAlign: 'center',
  },
  featureDescription: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
  },
  benefitsCard: {
    padding: 24,
    marginBottom: 32,
  },
  benefitsTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
  },
  benefitsList: {
    gap: 16,
  },
  benefitItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  benefitEmoji: {
    fontSize: 20,
    marginRight: 12,
  },
  benefitText: {
    fontSize: 16,
    flex: 1,
    lineHeight: 22,
  },
  ctaSection: {
    alignItems: 'center',
    marginBottom: 32,
  },
  ctaTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 12,
    textAlign: 'center',
  },
  ctaDescription: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 22,
  },
  ctaButton: {
    width: '100%',
    marginBottom: 16,
  },
  alternativeText: {
    fontSize: 16,
    fontWeight: '500',
  },
  footer: {
    alignItems: 'center',
    paddingTop: 20,
  },
  footerText: {
    fontSize: 12,
    textAlign: 'center',
    lineHeight: 18,
  },
});