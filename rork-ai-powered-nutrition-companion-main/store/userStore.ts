import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { UserProfile, GoogleTokens } from '@/types';

interface UserState {
  isAuthenticated: boolean;
  profile: UserProfile | null;
  googleTokens: GoogleTokens | null;
  
  // Actions
  setAuthenticated: (authenticated: boolean) => void;
  updateProfile: (profile: Partial<UserProfile>) => void;
  setGoogleTokens: (tokens: GoogleTokens | null) => void;
  logout: () => void;
  checkAuth: () => boolean;
  calculateBMI: () => number | null;
  getHealthStatus: () => 'underweight' | 'normal' | 'overweight' | 'obese' | 'unknown';
}

export const useUserStore = create<UserState>()(
  persist(
    (set, get) => ({
      isAuthenticated: false,
      profile: null,
      googleTokens: null,
      
      setAuthenticated: (authenticated) => {
        set({ isAuthenticated: authenticated });
      },
      
      updateProfile: (profileUpdate) => {
        set((state) => ({
          profile: state.profile 
            ? { ...state.profile, ...profileUpdate }
            : profileUpdate as UserProfile
        }));
      },
      
      setGoogleTokens: (tokens) => {
        set({ googleTokens: tokens });
      },
      
      logout: () => {
        set({
          isAuthenticated: false,
          profile: null,
          googleTokens: null,
        });
      },
      
      checkAuth: () => {
        const state = get();
        return state.isAuthenticated && state.profile !== null;
      },
      
      calculateBMI: () => {
        const { profile } = get();
        if (!profile || !profile.height || !profile.weight) {
          return null;
        }
        
        const heightInMeters = profile.height / 100;
        const bmi = profile.weight / (heightInMeters * heightInMeters);
        return Math.round(bmi * 10) / 10;
      },
      
      getHealthStatus: () => {
        const bmi = get().calculateBMI();
        if (!bmi) return 'unknown';
        
        if (bmi < 18.5) return 'underweight';
        if (bmi < 25) return 'normal';
        if (bmi < 30) return 'overweight';
        return 'obese';
      },
    }),
    {
      name: 'user-storage',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        isAuthenticated: state.isAuthenticated,
        profile: state.profile,
        googleTokens: state.googleTokens,
      }),
    }
  )
);