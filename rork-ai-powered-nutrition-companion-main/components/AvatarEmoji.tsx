import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Animated, Platform } from 'react-native';
import { useTheme } from '@/contexts/ThemeContext';
import { AvatarMood } from '@/types';
import * as Speech from 'expo-speech';

interface AvatarEmojiProps {
  mood: AvatarMood;
  showMessage?: boolean;
  message?: string;
  size?: 'small' | 'medium' | 'large' | 'xlarge' | 'xxlarge';
  onPress?: () => void;
  interactive?: boolean;
  voiceEnabled?: boolean;
}

const AvatarEmoji: React.FC<AvatarEmojiProps> = ({
  mood,
  showMessage = false,
  message = '',
  size = 'large',
  onPress,
  interactive = false,
  voiceEnabled = false,
}) => {
  const { colors } = useTheme();
  const [currentEmoji, setCurrentEmoji] = useState('');
  const [isAnimating, setIsAnimating] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [pulseAnim] = useState(new Animated.Value(1));
  const [bounceAnim] = useState(new Animated.Value(0));
  const [glowAnim] = useState(new Animated.Value(0));
  const [sparkleAnim] = useState(new Animated.Value(0));
  const [floatAnim] = useState(new Animated.Value(0));
  
  const getEmoji = () => {
    switch (mood) {
      case 'happy':
        return '😊';
      case 'very_happy':
        return '😄';
      case 'excited':
        return '🤩';
      case 'loving':
        return '🥰';
      case 'caring':
        return '😌';
      case 'joyful':
        return '😁';
      case 'encouraging':
        return '💪';
      case 'proud':
        return '🌟';
      case 'supportive':
        return '🤗';
      case 'grateful':
        return '🙏';
      case 'peaceful':
        return '😇';
      case 'energetic':
        return '⚡';
      case 'motivated':
        return '🔥';
      case 'compassionate':
        return '💝';
      case 'wise':
        return '🦉';
      case 'playful':
        return '😸';
      case 'gentle':
        return '🌸';
      case 'polite':
        return '😊';
      case 'humble':
        return '🙂';
      case 'cheerful':
        return '😄';
      case 'optimistic':
        return '🌈';
      case 'radiant':
        return '✨';
      case 'blissful':
        return '😇';
      case 'concerned':
        return '😕';
      case 'worried':
        return '😟';
      case 'tired':
        return '😴';
      case 'confused':
        return '🤔';
      case 'surprised':
        return '😲';
      case 'neutral':
      default:
        return '🌙';
    }
  };
  
  const getAvatarSize = () => {
    switch (size) {
      case 'small':
        return { width: 60, height: 60, fontSize: 32 };
      case 'medium':
        return { width: 100, height: 100, fontSize: 55 };
      case 'large':
        return { width: 140, height: 140, fontSize: 80 };
      case 'xlarge':
        return { width: 180, height: 180, fontSize: 110 };
      case 'xxlarge':
        return { width: 240, height: 240, fontSize: 150 };
      default:
        return { width: 140, height: 140, fontSize: 80 };
    }
  };
  
  const getMotivationalMessage = () => {
    switch (mood) {
      case 'happy':
      case 'very_happy':
      case 'cheerful':
        return "You're doing fantastic! Your healthy choices are paying off! 🌟";
      case 'excited':
        return "I love your energy! Let's keep this momentum going! 🚀";
      case 'joyful':
        return "Your positive attitude is contagious! Keep shining! ✨";
      case 'loving':
        return "You're taking such good care of yourself. I'm proud of you! 💖";
      case 'caring':
        return "Remember, every small step counts. You're on the right path! 🌱";
      case 'encouraging':
        return "You've got this! Your dedication to health is inspiring! 💪";
      case 'proud':
        return "Look at all the progress you've made! You should be proud! 🏆";
      case 'supportive':
        return "I'm here to support you every step of the way! 🤝";
      case 'grateful':
        return "I'm grateful to be part of your wellness journey! Thank you for trusting me! 🙏";
      case 'peaceful':
        return "Take a moment to appreciate how far you've come. You're amazing! 😇";
      case 'energetic':
        return "Your energy is incredible! Let's channel it into healthy habits! ⚡";
      case 'motivated':
        return "Your motivation is on fire! Nothing can stop you now! 🔥";
      case 'compassionate':
        return "Be kind to yourself. Every step forward is a victory worth celebrating! 💝";
      case 'wise':
        return "Wisdom comes from experience. You're learning and growing every day! 🦉";
      case 'playful':
        return "Let's make wellness fun! Small joyful steps lead to big changes! 😸";
      case 'gentle':
        return "Gentle progress is still progress. You're blooming beautifully! 🌸";
      case 'polite':
        return "Thank you for letting me be part of your wellness journey! 😊";
      case 'humble':
        return "I'm honored to support your health goals. Together we can achieve anything! 🙂";
      case 'optimistic':
        return "Every day is a new opportunity for better health! The future is bright! 🌈";
      case 'radiant':
        return "You're glowing with health and positivity! Keep radiating that energy! ✨";
      case 'blissful':
        return "Finding joy in your wellness journey is the key to lasting success! 😇";
      case 'concerned':
        return "Let's work together to get you back on track. Small changes make a big difference! 💙";
      case 'worried':
        return "Don't worry, we'll figure this out together. Your health is worth it! 🌈";
      case 'tired':
        return "Rest is important too! Let's plan some energizing, nutritious meals! 😴";
      case 'confused':
        return "No worries! I'm here to guide you through your wellness journey! 🧭";
      case 'surprised':
        return "Wow! That's interesting! Let's explore this together! 🎉";
      case 'neutral':
      default:
        return "Hi! I'm Luna, your wellness companion. Ready to start your journey? ✨";
    }
  };
  
  const avatarSize = getAvatarSize();
  
  // Enhanced speak message function with better voice settings
  const speakMessage = async (text: string) => {
    if (!voiceEnabled || Platform.OS === 'web') return;
    
    try {
      setIsSpeaking(true);
      
      // Clean text for speech (remove emojis and special characters)
      const cleanText = text.replace(/[^\w\s.,!?'-]/g, '').trim();
      
      await Speech.speak(cleanText, {
        language: 'en-US',
        pitch: 1.3, // Higher pitch for friendlier voice
        rate: 0.8, // Slower for clarity and warmth
        voice: Platform.OS === 'ios' ? 'com.apple.ttsbundle.Samantha-compact' : undefined,
        onDone: () => setIsSpeaking(false),
        onError: () => setIsSpeaking(false),
      });
    } catch (error) {
      console.error('Speech error:', error);
      setIsSpeaking(false);
    }
  };
  
  // Enhanced animations with floating effect
  useEffect(() => {
    const newEmoji = getEmoji();
    if (newEmoji !== currentEmoji) {
      setIsAnimating(true);
      
      // Enhanced bounce animation for emoji change
      Animated.sequence([
        Animated.timing(bounceAnim, {
          toValue: -25,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.spring(bounceAnim, {
          toValue: 0,
          tension: 120,
          friction: 8,
          useNativeDriver: true,
        }),
      ]).start();
      
      setTimeout(() => {
        setCurrentEmoji(newEmoji);
        setIsAnimating(false);
      }, 300);
    }
  }, [mood, currentEmoji, bounceAnim]);
  
  // Enhanced pulse animation for interactive avatars
  useEffect(() => {
    if (interactive) {
      const pulse = Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.12,
            duration: 3000,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 3000,
            useNativeDriver: true,
          }),
        ])
      );
      pulse.start();
      
      return () => pulse.stop();
    }
  }, [interactive, pulseAnim]);
  
  // Floating animation for positive moods
  useEffect(() => {
    const positiveModds = ['excited', 'joyful', 'very_happy', 'radiant', 'blissful', 'energetic', 'loving'];
    if (positiveModds.includes(mood)) {
      const float = Animated.loop(
        Animated.sequence([
          Animated.timing(floatAnim, {
            toValue: -8,
            duration: 2000,
            useNativeDriver: true,
          }),
          Animated.timing(floatAnim, {
            toValue: 0,
            duration: 2000,
            useNativeDriver: true,
          }),
        ])
      );
      float.start();
      
      return () => float.stop();
    }
  }, [mood, floatAnim]);
  
  // Sparkle animation for positive moods
  useEffect(() => {
    const sparklyMoods = ['excited', 'joyful', 'very_happy', 'radiant', 'blissful', 'energetic'];
    if (sparklyMoods.includes(mood)) {
      const sparkle = Animated.loop(
        Animated.sequence([
          Animated.timing(sparkleAnim, {
            toValue: 1,
            duration: 1200,
            useNativeDriver: false,
          }),
          Animated.timing(sparkleAnim, {
            toValue: 0,
            duration: 1200,
            useNativeDriver: false,
          }),
        ])
      );
      sparkle.start();
      
      return () => sparkle.stop();
    }
  }, [mood, sparkleAnim]);
  
  // Enhanced glow animation for speaking
  useEffect(() => {
    if (isSpeaking) {
      const glow = Animated.loop(
        Animated.sequence([
          Animated.timing(glowAnim, {
            toValue: 1,
            duration: 500,
            useNativeDriver: false,
          }),
          Animated.timing(glowAnim, {
            toValue: 0.4,
            duration: 500,
            useNativeDriver: false,
          }),
        ])
      );
      glow.start();
      
      return () => glow.stop();
    } else {
      glowAnim.setValue(0);
    }
  }, [isSpeaking, glowAnim]);
  
  // Initialize emoji
  useEffect(() => {
    if (!currentEmoji) {
      setCurrentEmoji(getEmoji());
    }
  }, []);
  
  // Auto-speak message when it changes (with delay for better UX)
  useEffect(() => {
    if (showMessage && message && voiceEnabled && interactive) {
      const timer = setTimeout(() => {
        speakMessage(message);
      }, 1200);
      
      return () => clearTimeout(timer);
    }
  }, [showMessage, message, voiceEnabled, interactive]);
  
  const handlePress = () => {
    if (interactive && onPress) {
      // Enhanced tap animation with multiple effects
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 0.85,
          duration: 120,
          useNativeDriver: true,
        }),
        Animated.spring(pulseAnim, {
          toValue: 1.2,
          tension: 180,
          friction: 6,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 250,
          useNativeDriver: true,
        }),
      ]).start();
      
      onPress();
    }
    
    // Speak motivational message on tap
    if (voiceEnabled && !isSpeaking) {
      speakMessage(message || getMotivationalMessage());
    }
  };
  
  const Container = interactive ? TouchableOpacity : View;
  
  return (
    <View style={styles.container}>
      <Container 
        style={[
          styles.avatar, 
          { 
            width: avatarSize.width, 
            height: avatarSize.height,
            backgroundColor: colors.card,
            borderColor: interactive ? colors.primary + '50' : 'transparent',
            borderWidth: interactive ? 5 : 0,
          },
          interactive && styles.interactive
        ]}
        onPress={handlePress}
        activeOpacity={interactive ? 0.7 : 1}
      >
        <Animated.View
          style={{
            transform: [
              { scale: interactive ? pulseAnim : 1 },
              { translateY: Animated.add(bounceAnim, floatAnim) },
            ],
          }}
        >
          <Text style={[styles.emoji, { fontSize: avatarSize.fontSize }]}>
            {currentEmoji}
          </Text>
        </Animated.View>
        
        {/* Enhanced glow effect for interactive avatars */}
        {interactive && (
          <Animated.View style={[styles.glowEffect, { 
            width: avatarSize.width + 50, 
            height: avatarSize.height + 50,
            borderColor: colors.primary + '40',
            opacity: isSpeaking ? glowAnim.interpolate({
              inputRange: [0, 1],
              outputRange: [0.3, 1],
            }) : 0.2,
          }]} />
        )}
        
        {/* Enhanced sparkle effects for positive moods */}
        {['excited', 'joyful', 'very_happy', 'radiant', 'blissful', 'energetic'].includes(mood) && (
          <>
            <Animated.View style={[styles.sparkleEffect, {
              top: -20,
              right: -10,
              opacity: sparkleAnim,
              transform: [{
                rotate: sparkleAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: ['0deg', '360deg'],
                }),
              }],
            }]}>
              <Text style={styles.sparkleText}>✨</Text>
            </Animated.View>
            
            <Animated.View style={[styles.sparkleEffect, {
              bottom: -15,
              left: -15,
              opacity: sparkleAnim,
              transform: [{
                rotate: sparkleAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: ['360deg', '0deg'],
                }),
              }],
            }]}>
              <Text style={styles.sparkleText}>🌟</Text>
            </Animated.View>
          </>
        )}
        
        {/* Speaking indicator with enhanced design */}
        {isSpeaking && (
          <Animated.View style={[styles.speakingIndicator, {
            backgroundColor: colors.primary,
            opacity: glowAnim,
            transform: [{
              scale: glowAnim.interpolate({
                inputRange: [0, 1],
                outputRange: [0.8, 1.2],
              }),
            }],
          }]}>
            <Text style={styles.speakingIcon}>🔊</Text>
          </Animated.View>
        )}
      </Container>
      
      {showMessage && (
        <Animated.View 
          style={[
            styles.messageContainer, 
            { backgroundColor: colors.card, borderColor: colors.border }
          ]}
        >
          <View style={styles.messageBubble}>
            <Text style={[styles.message, { color: colors.text }]}>
              {message || getMotivationalMessage()}
            </Text>
            {voiceEnabled && Platform.OS !== 'web' && (
              <TouchableOpacity
                style={[styles.speakButton, { 
                  backgroundColor: isSpeaking ? colors.secondary : colors.primary,
                  opacity: isSpeaking ? 0.8 : 1,
                }]}
                onPress={() => speakMessage(message || getMotivationalMessage())}
                disabled={isSpeaking}
              >
                <Text style={styles.speakButtonText}>
                  {isSpeaking ? '🔊' : '🔉'}
                </Text>
              </TouchableOpacity>
            )}
          </View>
          <View style={[styles.messageArrow, { borderTopColor: colors.card }]} />
        </Animated.View>
      )}
      
      {interactive && (
        <View style={styles.interactionHints}>
          <Text style={[styles.tapHint, { color: colors.textSecondary }]}>
            💡 Tap Luna for wellness tips & voice support!
          </Text>
          <Animated.View 
            style={[
              styles.pulseIndicator, 
              { 
                backgroundColor: colors.primary,
                transform: [{ scale: pulseAnim }]
              }
            ]} 
          />
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    position: 'relative',
  },
  avatar: {
    borderRadius: 120,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 15 },
    shadowOpacity: 0.4,
    shadowRadius: 25,
    elevation: 25,
    position: 'relative',
  },
  interactive: {
    shadowOpacity: 0.5,
    shadowRadius: 30,
    elevation: 30,
  },
  glowEffect: {
    position: 'absolute',
    borderRadius: 150,
    borderWidth: 5,
  },
  sparkleEffect: {
    position: 'absolute',
  },
  sparkleText: {
    fontSize: 28,
  },
  speakingIndicator: {
    position: 'absolute',
    top: -12,
    right: -12,
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  speakingIcon: {
    fontSize: 16,
  },
  emoji: {
    textAlign: 'center',
  },
  messageContainer: {
    marginTop: 32,
    paddingHorizontal: 32,
    paddingVertical: 24,
    borderRadius: 32,
    maxWidth: '95%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 16,
    borderWidth: 1,
    position: 'relative',
  },
  messageBubble: {
    alignItems: 'center',
  },
  messageArrow: {
    position: 'absolute',
    top: -15,
    left: '50%',
    marginLeft: -15,
    width: 0,
    height: 0,
    borderLeftWidth: 15,
    borderRightWidth: 15,
    borderTopWidth: 15,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
  },
  message: {
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 24,
    fontWeight: '500',
    marginBottom: 16,
  },
  speakButton: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 25,
    marginTop: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  speakButtonText: {
    fontSize: 20,
  },
  interactionHints: {
    alignItems: 'center',
    marginTop: 24,
  },
  tapHint: {
    fontSize: 14,
    fontStyle: 'italic',
    marginBottom: 20,
    textAlign: 'center',
  },
  pulseIndicator: {
    width: 16,
    height: 16,
    borderRadius: 8,
    opacity: 0.8,
  },
});

export default AvatarEmoji;