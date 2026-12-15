'use client';

import { useState, useEffect, useCallback } from 'react';
import { db } from '@/lib/db';
import { getFinancialYear } from '@/lib/fy-utils';
import type { Income, Expense, DepreciatingAsset } from '@/types';
import { v4 as uuidv4 } from 'uuid';

// ===== INCOME HOOKS =====
export function useIncomes(fy: string) {
  const [incomes, setIncomes] = useState<Income[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setLoading(true);
    const data = await db.incomes.where('financialYear').equals(fy).toArray();
    setIncomes(data.sort((a, b) => a.date.localeCompare(b.date)));
    setLoading(false);
  }, [fy]);

  useEffect(() => { refresh(); }, [refresh]);

  const addIncome = useCallback(async (income: Omit<Income, 'id' | 'financialYear'>) => {
    const newIncome: Income = {
      ...income,
      id: uuidv4(),
      financialYear: getFinancialYear(income.date),
    };
    await db.incomes.put(newIncome);
    await refresh();
    return newIncome;
  }, [refresh]);

  const updateIncome = useCallback(async (id: string, updates: Partial<Income>) => {
    await db.incomes.update(id, updates);
    await refresh();
  }, [refresh]);

  const deleteIncome = useCallback(async (id: string) => {
    await db.incomes.delete(id);
    await refresh();
  }, [refresh]);

  return { incomes, loading, addIncome, updateIncome, deleteIncome, refresh };
}

// ===== EXPENSE HOOKS =====
export function useExpenses(fy: string) {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setLoading(true);
    const data = await db.expenses.where('financialYear').equals(fy).toArray();
    setExpenses(data.sort((a, b) => a.date.localeCompare(b.date)));
    setLoading(false);
  }, [fy]);

  useEffect(() => { refresh(); }, [refresh]);

  const addExpense = useCallback(async (expense: Omit<Expense, 'id' | 'financialYear' | 'claimableAmount'> & { claimableAmount?: number }) => {
    const claimableAmount = expense.claimableAmount !== undefined
      ? expense.claimableAmount
      : Math.round(expense.totalAmount * (expense.workUsePercent / 100) * 100) / 100;
    const newExpense: Expense = {
      ...expense,
      id: uuidv4(),
      financialYear: getFinancialYear(expense.date),
      claimableAmount,
    };
    await db.expenses.put(newExpense);
    await refresh();
    return newExpense;
  }, [refresh]);

  const updateExpense = useCallback(async (id: string, updates: Partial<Expense>) => {
    if (updates.totalAmount !== undefined || updates.workUsePercent !== undefined) {
      const existing = await db.expenses.get(id);
      if (existing) {
        const totalAmount = updates.totalAmount ?? existing.totalAmount;
        const workUsePercent = updates.workUsePercent ?? existing.workUsePercent;
        updates.claimableAmount = Math.round(totalAmount * (workUsePercent / 100) * 100) / 100;
      }
    }
    await db.expenses.update(id, updates);
    await refresh();
  }, [refresh]);

  const deleteExpense = useCallback(async (id: string) => {
    await db.expenses.delete(id);
    await refresh();
  }, [refresh]);

  return { expenses, loading, addExpense, updateExpense, deleteExpense, refresh };
}

// ===== ASSET HOOKS =====
export function useAssets(fy: string) {
  const [assets, setAssets] = useState<DepreciatingAsset[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    setLoading(true);
    // Get all assets that were purchased in or before this FY
    const allAssets = await db.assets.toArray();
    const fyStartYear = parseInt(fy.split('-')[0]);
    const filtered = allAssets.filter(a => {
      const assetFYStart = parseInt(a.financialYear.split('-')[0]);
      return assetFYStart <= fyStartYear;
    });
    setAssets(filtered.sort((a, b) => a.purchaseDate.localeCompare(b.purchaseDate)));
    setLoading(false);
  }, [fy]);

  useEffect(() => { refresh(); }, [refresh]);

  const addAsset = useCallback(async (asset: Omit<DepreciatingAsset, 'id' | 'financialYear'>) => {
    const newAsset: DepreciatingAsset = {
      ...asset,
      id: uuidv4(),
      financialYear: getFinancialYear(asset.purchaseDate),
    };
    await db.assets.put(newAsset);
    await refresh();
    return newAsset;
  }, [refresh]);

  const updateAsset = useCallback(async (id: string, updates: Partial<DepreciatingAsset>) => {
    await db.assets.update(id, updates);
    await refresh();
  }, [refresh]);

  const deleteAsset = useCallback(async (id: string) => {
    await db.assets.delete(id);
    await refresh();
  }, [refresh]);

  return { assets, loading, addAsset, updateAsset, deleteAsset, refresh };
}
