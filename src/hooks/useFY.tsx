'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { DEFAULT_FY, getAvailableFYs } from '@/lib/constants';
import { db, initializeSettings } from '@/lib/db';
import type { Settings } from '@/types';

interface FYContextType {
  currentFY: string;
  setCurrentFY: (fy: string) => void;
  availableFYs: string[];
  settings: Settings | null;
  updateSettings: (updates: Partial<Settings>) => Promise<void>;
  isLoading: boolean;
}

const FYContext = createContext<FYContextType | undefined>(undefined);

export function FYProvider({ children }: { children: React.ReactNode }) {
  const [currentFY, setCurrentFYState] = useState<string>(DEFAULT_FY);
  const [settings, setSettings] = useState<Settings | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const availableFYs = getAvailableFYs();

  useEffect(() => {
    initializeSettings().then((s) => {
      setSettings(s);
      setCurrentFYState(s.currentFY);
      setIsLoading(false);
    });
  }, []);

  const setCurrentFY = useCallback(async (fy: string) => {
    setCurrentFYState(fy);
    await db.settings.update('settings', { currentFY: fy });
    setSettings(prev => prev ? { ...prev, currentFY: fy } : prev);
  }, []);

  const updateSettings = useCallback(async (updates: Partial<Settings>) => {
    await db.settings.update('settings', updates);
    setSettings(prev => prev ? { ...prev, ...updates } : prev);
  }, []);

  return (
    <FYContext.Provider value={{ currentFY, setCurrentFY, availableFYs, settings, updateSettings, isLoading }}>
      {children}
    </FYContext.Provider>
  );
}

export function useFY() {
  const context = useContext(FYContext);
  if (!context) throw new Error('useFY must be used within a FYProvider');
  return context;
}
