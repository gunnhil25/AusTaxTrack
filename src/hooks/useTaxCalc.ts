'use client';

import { useMemo } from 'react';
import type { Income, Expense, Settings, TaxSummary } from '@/types';
import { calculateTaxSummary } from '@/lib/tax-engine';
import { CATEGORY_LABELS } from '@/types';
import type { ExpenseCategory } from '@/types';

export function useTaxCalc(
  incomes: Income[],
  expenses: Expense[],
  settings: Settings | null
): TaxSummary | null {
  return useMemo(() => {
    if (!settings) return null;
    return calculateTaxSummary(incomes, expenses, settings);
  }, [incomes, expenses, settings]);
}

export function useCategoryBreakdown(expenses: Expense[]) {
  return useMemo(() => {
    const categories: ExpenseCategory[] = ['D1', 'D2', 'D3', 'D4', 'D5', 'D9', 'D12'];
    return categories
      .map(cat => ({
        category: cat,
        label: CATEGORY_LABELS[cat],
        amount: expenses
          .filter(e => e.category === cat)
          .reduce((sum, e) => sum + e.claimableAmount, 0),
      }))
      .filter(c => c.amount > 0);
  }, [expenses]);
}
