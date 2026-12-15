'use client';

import React from 'react';
import { FYProvider } from '@/hooks/useFY';
import { ThemeProvider } from '@/hooks/useTheme';
import { Sidebar } from './Sidebar';

export function ClientLayout({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider>
      <FYProvider>
        <div className="min-h-screen bg-slate-50 dark:bg-gray-950 text-slate-900 dark:text-slate-100 transition-colors duration-150">
          <Sidebar />
          <main className="ml-64 min-h-screen">
            {children}
          </main>
        </div>
      </FYProvider>
    </ThemeProvider>
  );
}
