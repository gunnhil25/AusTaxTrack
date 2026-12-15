'use client';

import React from 'react';
import { useFY } from '@/hooks/useFY';
import { getFYLabel } from '@/lib/fy-utils';
import { Calendar } from 'lucide-react';

export function FYSelector() {
  const { currentFY, setCurrentFY, availableFYs } = useFY();

  return (
    <div className="flex items-center gap-2">
      <Calendar className="w-4 h-4 text-gray-500 dark:text-gray-400" />
      <select
        value={currentFY}
        onChange={(e) => setCurrentFY(e.target.value)}
        className="rounded-lg border border-gray-300 dark:border-gray-700 px-3 py-1.5 text-sm font-medium text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors"
      >
        {availableFYs.map((fy) => (
          <option key={fy} value={fy} className="bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100">
            {getFYLabel(fy)}
          </option>
        ))}
      </select>
    </div>
  );
}
