'use client';

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { onAuthChange, type User } from '@/lib/firebase/auth';
import { getUserProfile, createUserProfile } from '@/lib/firebase/firestore';
import type { UserProfile } from '@/types';

interface AuthContextType {
  user: User | null;
  profile: UserProfile | null;
  loading: boolean;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  profile: null,
  loading: true,
  refreshProfile: async () => {},
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshProfile = async () => {
    if (!user) return;
    try {
      const p = await getUserProfile(user.uid);
      setProfile(p);
    } catch (error) {
      console.error('Failed to refresh profile manually:', error);
    }
  };

  useEffect(() => {
    const unsubscribe = onAuthChange(async (firebaseUser) => {
      try {
        setUser(firebaseUser);

        if (firebaseUser) {
          // Try to fetch existing profile
          let existingProfile = await getUserProfile(firebaseUser.uid);

          // If no profile exists (first login), create one
          if (!existingProfile) {
            try {
              await createUserProfile(firebaseUser.uid, {
                displayName: firebaseUser.displayName || '',
                email: firebaseUser.email || '',
                photoURL: firebaseUser.photoURL || '',
              });
              existingProfile = await getUserProfile(firebaseUser.uid);
            } catch (createError) {
              console.error('Error creating user profile:', createError);
              // If we can't create, we'll just use a local mock or null
            }
          }

          setProfile(existingProfile);
        } else {
          setProfile(null);
        }
      } catch (error) {
        console.error('Auth check or profile fetch failed:', error);
        // On error, we still want to stop loading
      } finally {
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  return (
    <AuthContext.Provider value={{ user, profile, loading, refreshProfile }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
