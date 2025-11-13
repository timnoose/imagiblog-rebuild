

import React, { createContext, useState, useEffect, useCallback, ReactNode, useContext } from 'react';
import { Draft, SEO } from '../types';
import { AuthContext } from '../contexts/AuthContext';
import { supabase } from '../contexts/AuthContext';

const PLAN_STORAGE_KEY_PREFIX = 'imagiblog_plan_';
// Usage is stored in state and re-calculated on user load, so no storage key needed.

const PLAN_LIMITS = {
    FREE: { posts: 5, images: 5, videos: 0 },
    PRO: { posts: 20, images: 20, videos: 0 },
    STUDIO: { posts: Number.MAX_SAFE_INTEGER, images: Number.MAX_SAFE_INTEGER, videos: 10 }
}

const defaultVoiceSample = `Writing, to me, is a way of thinking. It’s how I process the world, untangle complex ideas, and share what I’ve learned with others. I believe the best content comes from a place of authenticity and a genuine desire to help the reader. My goal is to write in a way that's clear, conversational, and insightful, avoiding jargon and focusing on practical takeaways. It’s not just about sharing information; it’s about creating a connection.`;

interface DraftContextType {
  draft: Draft | null;
  setDraft: (update: Partial<Draft>) => void;
  newDraft: () => Promise<string>;
  listDrafts: () => Draft[];
  loadDraft: (id: string) => void;
  deleteDraft: (id: string) => void;
  duplicateDraft: (id: string) => Promise<string>;
  currentDraftId: string | null;
  isInitialized: boolean;
  lastError: string | null;
  setLastError: (error: string | null) => void;
  // Plan and Quota Info
  plan: 'FREE' | 'PRO' | 'STUDIO';
  usage: {
      posts: { used: number, limit: number };
      images: { used: number, limit: number };
      videos: { used: number, limit: number };
  };
  incrementUsage: (type: 'posts' | 'images' | 'videos') => boolean;
  isUpgradeModalOpen: boolean;
  setIsUpgradeModalOpen: (isOpen: boolean) => void;
  upgradePlan: (plan: 'PRO' | 'STUDIO') => void;
}

export const DraftContext = createContext<DraftContextType | null>(null);

const generateId = () => `draft_${new Date().getTime()}_${Math.random().toString(36).substring(2, 7)}`;

const sanitizeDraft = (draftData: any): Draft => {
  const draft = (typeof draftData === 'object' && draftData !== null) ? { ...draftData } : {};
  const arrayProperties: (keyof Draft)[] = ['generatedIdeas', 'outline', 'assets'];
  arrayProperties.forEach(prop => { if (!Array.isArray(draft[prop])) draft[prop] = []; });
  if (typeof draft.seo !== 'object' || draft.seo === null) draft.seo = { index: true };
  else {
    const seo = draft.seo as SEO;
    if (!Array.isArray(seo.keywords)) seo.keywords = [];
    if (typeof seo.index !== 'boolean') seo.index = true;
  }
  if (typeof draft.cta !== 'object' || draft.cta === null) draft.cta = { enabled: false, label: '', url: '', subtext: '' };
  if (!draft.id) draft.id = generateId();
  if (!draft.createdAt) draft.createdAt = Date.now();
  if (!draft.updatedAt) draft.updatedAt = Date.now();
  if (typeof draft.title !== 'string') draft.title = 'Untitled Draft';
  return draft as Draft;
};


export const DraftProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [drafts, setDrafts] = useState<Record<string, Draft>>({});
  const [currentDraftId, setCurrentDraftId] = useState<string | null>(null);
  const [isInitialized, setIsInitialized] = useState(false);
  const [lastError, setLastErrorState] = useState<string | null>(null);

  const authContext = useContext(AuthContext);
  const userId = authContext?.currentUser?.id;

  const [plan, setPlan] = useState<'FREE' | 'PRO' | 'STUDIO'>('FREE');
  const [usage, setUsage] = useState({
      posts: { used: 0, limit: PLAN_LIMITS['FREE'].posts },
      images: { used: 0, limit: PLAN_LIMITS['FREE'].images },
      videos: { used: 0, limit: PLAN_LIMITS['FREE'].videos },
  });
  const [isUpgradeModalOpen, setIsUpgradeModalOpen] = useState(false);


  useEffect(() => {
    if (!userId) {
        setDrafts({});
        setCurrentDraftId(null);
        setPlan('FREE');
        setIsInitialized(true);
        return;
    }
    
    // Load plan from localStorage (simple approach)
    const PLAN_STORAGE_KEY = `${PLAN_STORAGE_KEY_PREFIX}${userId}`;
    const storedPlan = localStorage.getItem(PLAN_STORAGE_KEY) as 'FREE' | 'PRO' | 'STUDIO' || 'FREE';
    setPlan(storedPlan);

    const fetchDrafts = async () => {
        try {
            const { data, error } = await supabase
                .from('drafts')
                .select('*')
                .eq('user_id', userId);

            if (error) throw error;
            
            const draftsMap: Record<string, Draft> = {};
            if (data) {
                data.forEach(draft => {
                    draftsMap[draft.id] = sanitizeDraft(draft);
                });
            }
            setDrafts(draftsMap);
            
            if (data && data.length > 0) {
                const sortedDrafts = [...data].sort((a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime());
                setCurrentDraftId(sortedDrafts[0].id);
            } else {
                setCurrentDraftId(null);
            }

        } catch (error) {
            console.error("Failed to load drafts from Supabase", error);
            setLastErrorState("Could not load your drafts.");
        } finally {
            setIsInitialized(true);
        }
    };
    
    fetchDrafts();
  }, [userId]);
  
  // Update usage limits when plan changes
  useEffect(() => {
    setUsage(prev => ({
        posts: { ...prev.posts, used: 0, limit: PLAN_LIMITS[plan].posts },
        images: { ...prev.images, used: 0, limit: PLAN_LIMITS[plan].images },
        videos: { ...prev.videos, used: 0, limit: PLAN_LIMITS[plan].videos },
    }));
  }, [plan, userId]); // Also depends on userId to reset for new user

  const newDraft = useCallback(async () => {
    if (!userId) return '';
    const id = generateId();
    const now = new Date();
    const newDraftData: Draft = { 
        id, 
        // @ts-ignore
        user_id: userId,
        createdAt: now.getTime(), 
        updatedAt: now.getTime(), 
        title: "Untitled Draft", 
        voiceSamples: defaultVoiceSample, 
        cta: { enabled: false, label: '', url: '', subtext: '' } 
    };
    
    setDrafts(prev => ({ ...prev, [id]: newDraftData }));
    setCurrentDraftId(id);
    
    const { error } = await supabase.from('drafts').insert({ ...newDraftData, createdAt: now.toISOString(), updatedAt: now.toISOString() });

    if (error) {
        console.error('Error creating new draft:', error);
        setLastErrorState('Failed to create a new draft.');
        // Revert optimistic update
        setDrafts(prev => {
            const nextState = { ...prev };
            delete nextState[id];
            return nextState;
        });
        setCurrentDraftId(null);
        return '';
    }

    return id;
  }, [userId]);

  const setDraft = useCallback((update: Partial<Draft>) => {
    if (!currentDraftId || !userId) return;

    // Optimistic UI update
    setDrafts(prevDrafts => {
        const current = prevDrafts[currentDraftId];
        if (!current) return prevDrafts;
        const updatedDraft = { ...current, ...update, updatedAt: Date.now() };
        return { ...prevDrafts, [currentDraftId]: updatedDraft };
    });

    // Debounced async persistence
    const timerId = setTimeout(async () => {
        const { error } = await supabase
            .from('drafts')
            .update({ ...update, updated_at: new Date().toISOString() })
            .eq('id', currentDraftId);

        if (error) {
            console.error('Error updating draft:', error);
            setLastErrorState('Failed to save changes.');
        }
    }, 500); // Debounce saves by 500ms

    return () => clearTimeout(timerId);
  }, [currentDraftId, userId]);

  const listDrafts = useCallback(() => Object.values(drafts).sort((a: Draft, b: Draft) => b.updatedAt - a.updatedAt), [drafts]);
  
  const loadDraft = useCallback((id: string) => {
      if (!userId) return;
      if (drafts[id]) { 
          setCurrentDraftId(id);
      }
  }, [userId, drafts]);

  const deleteDraft = useCallback(async (id: string) => {
    if (!userId) return;

    const originalDrafts = { ...drafts };
    
    // Optimistic delete
    setDrafts(prev => { 
        const newDrafts = { ...prev }; 
        delete newDrafts[id]; 
        return newDrafts; 
    });

    if (currentDraftId === id) {
        const remainingDrafts = Object.keys(drafts).filter(k => k !== id).sort((a, b) => drafts[b].updatedAt - drafts[a].updatedAt);
        const nextId = remainingDrafts.length > 0 ? remainingDrafts[0] : null;
        setCurrentDraftId(nextId);
    }
    
    const { error } = await supabase.from('drafts').delete().eq('id', id);

    if (error) {
        console.error('Error deleting draft:', error);
        setLastErrorState('Failed to delete draft.');
        setDrafts(originalDrafts); // Revert on error
    }
  }, [currentDraftId, userId, drafts]);

  const duplicateDraft = useCallback(async (id: string) => {
      if (!userId) return '';
      const original = drafts[id];
      if (!original) return '';
      
      const newId = await newDraft();
      if (!newId) return '';
      
      const now = Date.now();
      const duplicatedData = { ...original, id: newId, title: `${original.title || 'Untitled Draft'} (Copy)`, createdAt: now, updatedAt: now };
      
      setDraft(duplicatedData);
      loadDraft(newId);
      return newId;
  }, [userId, drafts, newDraft, setDraft, loadDraft]);

  const setLastError = useCallback((error: string | null) => setLastErrorState(error), []);
  
  const upgradePlan = useCallback((plan: 'PRO' | 'STUDIO') => {
    if (!userId) return;
    const PLAN_STORAGE_KEY = `${PLAN_STORAGE_KEY_PREFIX}${userId}`;
    setPlan(plan);
    localStorage.setItem(PLAN_STORAGE_KEY, plan);
    setIsUpgradeModalOpen(false); // Close modal on success
  }, [userId]);

  const incrementUsage = useCallback((type: 'posts' | 'images' | 'videos') => {
      if (usage[type].used >= usage[type].limit) {
          setIsUpgradeModalOpen(true);
          return false;
      }
      setUsage(prev => ({ ...prev, [type]: { ...prev[type], used: prev[type].used + 1 } }));
      return true;
  }, [usage]);

  const value = {
    draft: currentDraftId ? drafts[currentDraftId] : null,
    setDraft, newDraft, listDrafts, loadDraft, deleteDraft, duplicateDraft, currentDraftId,
    isInitialized, lastError, setLastError, plan, usage, incrementUsage, isUpgradeModalOpen, setIsUpgradeModalOpen, upgradePlan
  };

  return <DraftContext.Provider value={value}>{children}</DraftContext.Provider>;
};