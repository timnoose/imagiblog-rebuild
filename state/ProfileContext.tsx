

import React, { createContext, useState, useEffect, useCallback, ReactNode, useContext } from 'react';
import { UserProfile } from '../types';
import { AuthContext } from '../contexts/AuthContext';
import { supabase } from '../contexts/AuthContext';

interface ProfileContextType {
  profile: UserProfile | null;
  saveProfile: (profile: Partial<UserProfile>) => void;
  isInitialized: boolean;
}

export const ProfileContext = createContext<ProfileContextType | null>(null);

export const ProfileProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isInitialized, setIsInitialized] = useState(false);
  const authContext = useContext(AuthContext);
  const userId = authContext?.currentUser?.id;

  useEffect(() => {
    // Clear profile on logout
    if (!userId) {
      setProfile(null);
      setIsInitialized(true);
      return;
    }
    
    const fetchProfile = async () => {
        try {
            const { data, error } = await supabase
                .from('profiles')
                .select('*')
                .eq('id', userId)
                .single();

            if (error && error.code !== 'PGRST116') { // PGRST116 = "exact one row not found"
                throw error;
            }
            
            if (data) {
                setProfile(data);
            } else {
                setProfile(null); // No profile exists yet for this user
            }
        } catch (error) {
            console.error("Failed to load profile from Supabase", error);
        } finally {
            setIsInitialized(true);
        }
    };

    fetchProfile();
  }, [userId]);

  const saveProfile = useCallback(async (newProfileData: Partial<UserProfile>) => {
    if (!userId) return;
    
    const currentProfile = profile || { isSetupComplete: false };
    const updatedProfile = { ...currentProfile, ...newProfileData, id: userId, updated_at: new Date().toISOString() };
      
    try {
        const { error } = await supabase.from('profiles').upsert(updatedProfile);

        if (error) throw error;
        
        // Update local state only after successful DB operation
        setProfile(updatedProfile as UserProfile);

    } catch (error) {
        console.error("Failed to save profile to Supabase", error);
    }
  }, [userId, profile]);

  const value = {
    profile,
    saveProfile,
    isInitialized,
  };

  return <ProfileContext.Provider value={value}>{children}</ProfileContext.Provider>;
};