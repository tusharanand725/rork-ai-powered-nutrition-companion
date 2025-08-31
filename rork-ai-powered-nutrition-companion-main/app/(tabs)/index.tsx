import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  TouchableOpacity, 
  RefreshControl,
  Alert
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '@/contexts/ThemeContext';
import { useUserStore } from '@/store/userStore';
import { useNutritionStore } from '@/store/nutritionStore';
import Card from '@/components/Card';
import Button from '@/components/Button';
import LogMealForm from '@/components/LogMealForm';
import MealCard from '@/components/MealCard';
import AvatarEmoji from '@/components/AvatarEmoji';
import { MealEntry } from '@/types';
import { getPersonalizedGreeting, getMotivationalMessage, generateDailyWisdom } from '@/utils/aiService';
import { Plus, TrendingUp, Calendar, Target, Utensils, MessageCircle } from 'lucide-react-native';

export default function HomeScreen() {
  const { colors } = useTheme();
  const profile = useUserStore((state) => state.profile);
  const calculateBMI = useUserStore((state) => state.calculateBMI);
  const { 
    mealEntries, 
    addMealEntry, 
    avatarMood, 
    setAvatarMood, 
    determineAvatarMood 
  } = useNutritionStore();
  
  const [showLogMeal, setShowLogMeal] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [greeting, setGreeting] = useState('');
  const [showAvatarMessage, setShowAvatarMessage] = useState(true);
  const [avatarMessage, setAvatarMessage] = useState('');
  const [dailyWisdom, setDailyWisdom] = useState('');
  const [interactionCount, setInteractionCount] = useState(0);
  
  // Get today's meals
  const today = new Date().toISOString().split('T')[0];
  const todayMeals = mealEntries.filter(meal => meal.date === today);
  
  // Calculate today's nutrition
  const todayCalories = todayMeals.reduce((sum, meal) => sum + meal.totalCalories, 0);
  const todayProtein = todayMeals.reduce((sum, meal) => sum + meal.totalProtein, 0);
  const todayCarbs = todayMeals.reduce((sum, meal) => sum + meal.totalCarbs, 0);
  const todayFat = todayMeals.reduce((sum, meal) => sum + meal.totalFat, 0);
  
  // Calculate recommended calories
  const getRecommendedCalories = () => {
    if (!profile) return 2000;
    
    let bmr = 0;
    if (profile.gender === 'male') {
      bmr = 88.362 + (13.397 * profile.weight) + (4.799 * profile.height) - (5.677 * profile.age);
    } else {
      bmr = 447.593 + (9.247 * profile.weight) + (3.098 * profile.height) - (4.330 * profile.age);
    }
    
    let activityMultiplier = 1.2;
    if (profile.exerciseDuration >= 60) {
      activityMultiplier = 1.725;
    } else if (profile.exerciseDuration >= 30) {
      activityMultiplier = 1.55;
    } else if (profile.exerciseDuration >= 15) {
      activityMultiplier = 1.375;
    }
    
    let tdee = bmr * activityMultiplier;
    
    if (profile.goal === 'weight_loss') {
      tdee -= 500;
    } else if (profile.goal === 'weight_gain') {
      tdee += 500;
    }
    
    return Math.round(tdee);
  };
  
  const recommendedCalories = getRecommendedCalories();
  const calorieProgress = (todayCalories / recommendedCalories) * 100;
  
  // Update avatar mood based on current state
  useEffect(() => {
    if (profile) {
      const bmi = calculateBMI();
      const newMood = determineAvatarMood(bmi, todayCalories, profile.goal);
      setAvatarMood(newMood);
    }
  }, [profile, todayCalories, calculateBMI, determineAvatarMood, setAvatarMood]);
  
  // Load personalized greeting and daily wisdom
  useEffect(() => {
    const loadContent = async () => {
      if (profile) {
        try {
          const [personalizedGreeting, wisdom] = await Promise.all([
            getPersonalizedGreeting(profile, avatarMood),
            generateDailyWisdom(profile)
          ]);
          
          setGreeting(personalizedGreeting);
          setAvatarMessage(personalizedGreeting);
          setDailyWisdom(wisdom);
        } catch (error) {
          console.error('Error loading content:', error);
          setGreeting(`Hello ${profile.name}! 😊 I'm Luna, ready to support your wellness journey today!`);
          setAvatarMessage(`Hello ${profile.name}! 😊 I'm Luna, ready to support your wellness journey today!`);
          setDailyWisdom(`🌱 Remember: Small consistent steps lead to big transformations. Every healthy choice matters! 💪✨`);
        }
      }
    };
    
    loadContent();
  }, [profile, avatarMood]);
  
  const handleLogMeal = (meal: MealEntry) => {
    addMealEntry(meal);
    setShowLogMeal(false);
    
    // Update avatar mood based on the meal logged
    if (profile) {
      const bmi = calculateBMI();
      const newTotalCalories = todayCalories + meal.totalCalories;
      const newMood = determineAvatarMood(bmi, newTotalCalories, profile.goal);
      setAvatarMood(newMood);
      
      // Show encouraging message
      setAvatarMessage(`Great job logging your ${meal.mealType}! 🎉 You're staying on track with your wellness goals! Keep it up! 💪`);
      setShowAvatarMessage(true);
    }
  };
  
  const handleAvatarPress = async () => {
    if (!profile) return;
    
    setInteractionCount(prev => prev + 1);
    
    try {
      const context = `User has consumed ${todayCalories} calories today out of ${recommendedCalories} recommended. They have logged ${todayMeals.length} meals. Interaction count: ${interactionCount + 1}`;
      const motivationalMessage = await getMotivationalMessage(profile, context);
      setAvatarMessage(motivationalMessage);
      setShowAvatarMessage(true);
      
      // Cycle through positive moods based on interaction count
      const positiveMoods = ['joyful', 'excited', 'loving', 'proud', 'energetic', 'grateful', 'playful'];
      const moodIndex = interactionCount % positiveMoods.length;
      setAvatarMood(positiveMoods[moodIndex] as any);
    } catch (error) {
      console.error('Error getting motivational message:', error);
      setAvatarMessage("You're doing amazing! Keep up the great work with your health journey! 🌟💪");
      setShowAvatarMessage(true);
      setAvatarMood('encouraging');
    }
  };
  
  const onRefresh = async () => {
    setRefreshing(true);
    
    // Reload content and update avatar mood
    if (profile) {
      try {
        const bmi = calculateBMI();
        const newMood = determineAvatarMood(bmi, todayCalories, profile.goal);
        setAvatarMood(newMood);
        
        const [personalizedGreeting, wisdom] = await Promise.all([
          getPersonalizedGreeting(profile, newMood),
          generateDailyWisdom(profile)
        ]);
        
        setGreeting(personalizedGreeting);
        setAvatarMessage(personalizedGreeting);
        setDailyWisdom(wisdom);
        setShowAvatarMessage(true);
      } catch (error) {
        console.error('Error refreshing:', error);
      }
    }
    
    setRefreshing(false);
  };
  
  if (!profile) {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['bottom']}>
        <View style={styles.emptyContainer}>
          <Text style={[styles.emptyText, { color: colors.text }]}>
            Welcome! Please complete your profile setup to get started.
          </Text>
        </View>
      </SafeAreaView>
    );
  }
  
  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={['bottom']}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.contentContainer}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Header with Enhanced Avatar */}
        <View style={styles.header}>
          <View style={styles.welcomeSection}>
            <Text style={[styles.welcomeText, { color: colors.textSecondary }]}>
              Welcome back,
            </Text>
            <Text style={[styles.userName, { color: colors.text }]}>
              {profile.name}! 👋
            </Text>
          </View>
          
          <AvatarEmoji
            mood={avatarMood}
            size="xxlarge"
            interactive={true}
            voiceEnabled={true}
            onPress={handleAvatarPress}
            showMessage={showAvatarMessage}
            message={avatarMessage}
          />
          
          <TouchableOpacity
            style={[styles.chatButton, { backgroundColor: colors.primary }]}
            onPress={() => Alert.alert('Chat', 'Navigate to chat screen')}
          >
            <MessageCircle size={20} color="white" />
            <Text style={styles.chatButtonText}>Chat with Luna</Text>
          </TouchableOpacity>
        </View>
        
        {/* Enhanced Quick Stats */}
        <Card style={styles.statsCard}>
          <View style={styles.statsHeader}>
            <TrendingUp size={20} color={colors.primary} />
            <Text style={[styles.statsTitle, { color: colors.text }]}>Today's Progress</Text>
          </View>
          
          <View style={styles.statsGrid}>
            <View style={styles.statItem}>
              <Text style={[styles.statValue, { color: colors.primary }]}>
                {todayCalories}
              </Text>
              <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
                Calories
              </Text>
              <Text style={[styles.statTarget, { color: colors.textSecondary }]}>
                / {recommendedCalories}
              </Text>
            </View>
            
            <View style={styles.statItem}>
              <Text style={[styles.statValue, { color: colors.secondary }]}>
                {Math.round(todayProtein)}g
              </Text>
              <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
                Protein
              </Text>
            </View>
            
            <View style={styles.statItem}>
              <Text style={[styles.statValue, { color: colors.success }]}>
                {todayMeals.length}
              </Text>
              <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
                Meals
              </Text>
            </View>
          </View>
          
          {/* Enhanced Progress Bar */}
          <View style={styles.progressContainer}>
            <View style={[styles.progressBar, { backgroundColor: colors.border }]}>
              <View 
                style={[
                  styles.progressFill, 
                  { 
                    width: `${Math.min(calorieProgress, 100)}%`,
                    backgroundColor: calorieProgress > 110 ? colors.warning : 
                                   calorieProgress > 90 ? colors.success : colors.primary
                  }
                ]} 
              />
            </View>
            <Text style={[styles.progressText, { color: colors.textSecondary }]}>
              {Math.round(calorieProgress)}% of daily goal
            </Text>
          </View>
          
          {/* Nutrition breakdown */}
          <View style={styles.nutritionBreakdown}>
            <View style={styles.nutritionItem}>
              <Text style={[styles.nutritionLabel, { color: colors.textSecondary }]}>Carbs</Text>
              <Text style={[styles.nutritionValue, { color: colors.warning }]}>{Math.round(todayCarbs)}g</Text>
            </View>
            <View style={styles.nutritionItem}>
              <Text style={[styles.nutritionLabel, { color: colors.textSecondary }]}>Fat</Text>
              <Text style={[styles.nutritionValue, { color: colors.error }]}>{Math.round(todayFat)}g</Text>
            </View>
          </View>
        </Card>
        
        {/* Enhanced Quick Actions */}
        <View style={styles.actionsContainer}>
          <TouchableOpacity
            style={[styles.actionButton, { backgroundColor: colors.primary }]}
            onPress={() => setShowLogMeal(true)}
          >
            <Plus size={20} color="white" />
            <Text style={styles.actionButtonText}>Log Meal</Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={[styles.actionButton, { backgroundColor: colors.secondary }]}
            onPress={() => Alert.alert('Coming Soon', 'Meal planning feature coming soon!')}
          >
            <Calendar size={20} color="white" />
            <Text style={styles.actionButtonText}>Plan Meals</Text>
          </TouchableOpacity>
        </View>
        
        {/* Recent Meals */}
        <Card style={styles.mealsCard}>
          <View style={styles.mealsHeader}>
            <Utensils size={20} color={colors.primary} />
            <Text style={[styles.mealsTitle, { color: colors.text }]}>Today's Meals</Text>
          </View>
          
          {todayMeals.length > 0 ? (
            <View style={styles.mealsList}>
              {todayMeals.slice(0, 3).map((meal) => (
                <MealCard key={meal.id} meal={meal} />
              ))}
              {todayMeals.length > 3 && (
                <Text style={[styles.moreText, { color: colors.textSecondary }]}>
                  +{todayMeals.length - 3} more meals
                </Text>
              )}
            </View>
          ) : (
            <View style={styles.emptyMeals}>
              <Text style={[styles.emptyMealsText, { color: colors.textSecondary }]}>
                No meals logged today. Start by logging your first meal!
              </Text>
              <Button
                title="Log Your First Meal"
                onPress={() => setShowLogMeal(true)}
                style={styles.firstMealButton}
              />
            </View>
          )}
        </Card>
        
        {/* Daily Wisdom from Luna */}
        <Card style={styles.wisdomCard}>
          <View style={styles.wisdomHeader}>
            <Text style={styles.lunaEmoji}>🌙</Text>
            <Text style={[styles.wisdomTitle, { color: colors.text }]}>Luna's Daily Wisdom</Text>
          </View>
          <Text style={[styles.wisdomText, { color: colors.textSecondary }]}>
            {dailyWisdom || "🌱 Remember: Small consistent steps lead to big transformations. Every healthy choice you make today is an investment in your future self! 💪✨"}
          </Text>
        </Card>
      </ScrollView>
      
      {/* Enhanced Log Meal Modal */}
      {showLogMeal && (
        <View style={[styles.modalOverlay, { backgroundColor: 'rgba(0,0,0,0.5)' }]}>
          <View style={[styles.modalContent, { backgroundColor: colors.background }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: colors.text }]}>Log New Meal</Text>
              <TouchableOpacity
                style={styles.closeButton}
                onPress={() => setShowLogMeal(false)}
              >
                <Text style={[styles.closeButtonText, { color: colors.textSecondary }]}>✕</Text>
              </TouchableOpacity>
            </View>
            <LogMealForm onSubmit={handleLogMeal} />
          </View>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  contentContainer: {
    padding: 20,
    paddingBottom: 40,
  },
  header: {
    alignItems: 'center',
    marginBottom: 24,
  },
  welcomeSection: {
    alignItems: 'center',
    marginBottom: 20,
  },
  welcomeText: {
    fontSize: 16,
    marginBottom: 4,
  },
  userName: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  chatButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 25,
    marginTop: 16,
  },
  chatButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  statsCard: {
    marginBottom: 20,
  },
  statsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  statsTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginLeft: 8,
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 16,
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 14,
  },
  statTarget: {
    fontSize: 12,
  },
  progressContainer: {
    marginTop: 8,
    marginBottom: 16,
  },
  progressBar: {
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 8,
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
  },
  progressText: {
    fontSize: 12,
    textAlign: 'center',
  },
  nutritionBreakdown: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#f0f0f0',
  },
  nutritionItem: {
    alignItems: 'center',
  },
  nutritionLabel: {
    fontSize: 12,
    marginBottom: 4,
  },
  nutritionValue: {
    fontSize: 16,
    fontWeight: '600',
  },
  actionsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 12,
    marginHorizontal: 4,
  },
  actionButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  mealsCard: {
    marginBottom: 20,
  },
  mealsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  mealsTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginLeft: 8,
  },
  mealsList: {
    gap: 12,
  },
  moreText: {
    fontSize: 14,
    textAlign: 'center',
    marginTop: 8,
  },
  emptyMeals: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  emptyMealsText: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 16,
  },
  firstMealButton: {
    paddingHorizontal: 24,
  },
  wisdomCard: {
    marginBottom: 20,
  },
  wisdomHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  lunaEmoji: {
    fontSize: 20,
    marginRight: 8,
  },
  wisdomTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  wisdomText: {
    fontSize: 16,
    lineHeight: 22,
  },
  modalOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  modalContent: {
    width: '90%',
    maxHeight: '80%',
    borderRadius: 16,
    padding: 20,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  closeButton: {
    padding: 8,
  },
  closeButtonText: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  emptyText: {
    fontSize: 16,
    textAlign: 'center',
  },
});