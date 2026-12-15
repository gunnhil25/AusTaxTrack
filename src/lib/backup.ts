import { db } from './db';
import type { Income, Expense, DepreciatingAsset, Settings } from '@/types';

export interface BackupData {
  version: number;
  exportDate: string;
  incomes: Income[];
  expenses: Omit<Expense, 'receipt'>[]; // Blob can't be JSON serialized easily
  assets: DepreciatingAsset[];
  settings: Settings | undefined;
}

/**
 * Export entire database as JSON backup
 */
export async function exportBackup(): Promise<BackupData> {
  const incomes = await db.incomes.toArray();
  const rawExpenses = await db.expenses.toArray();
  const assets = await db.assets.toArray();
  const settings = await db.settings.get('settings');
  
  // Strip receipt blobs from expenses for JSON serialization
  const expenses = rawExpenses.map(({ receipt, ...rest }) => rest);
  
  return {
    version: 1,
    exportDate: new Date().toISOString(),
    incomes,
    expenses,
    assets,
    settings,
  };
}

/**
 * Download backup as JSON file
 */
export async function downloadBackup(): Promise<void> {
  const data = await exportBackup();
  const json = JSON.stringify(data, null, 2);
  const blob = new Blob([json], { type: 'application/json' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = `austaxtrack-backup-${new Date().toISOString().split('T')[0]}.json`;
  link.click();
  URL.revokeObjectURL(link.href);
}

/**
 * Restore database from JSON backup.
 * WARNING: This will clear all existing data!
 */
export async function restoreBackup(file: File): Promise<{ success: boolean; message: string }> {
  try {
    const text = await file.text();
    const data: BackupData = JSON.parse(text);
    
    if (!data.version || !data.incomes || !data.expenses || !data.assets) {
      return { success: false, message: 'Invalid backup file format.' };
    }
    
    // Clear existing data
    await db.incomes.clear();
    await db.expenses.clear();
    await db.assets.clear();
    
    // Restore data
    if (data.incomes.length > 0) await db.incomes.bulkPut(data.incomes);
    if (data.expenses.length > 0) await db.expenses.bulkPut(data.expenses as Expense[]);
    if (data.assets.length > 0) await db.assets.bulkPut(data.assets);
    if (data.settings) await db.settings.put(data.settings);
    
    return { 
      success: true, 
      message: `Restored ${data.incomes.length} income records, ${data.expenses.length} expenses, and ${data.assets.length} assets from backup dated ${data.exportDate}.` 
    };
  } catch (error) {
    return { success: false, message: `Failed to restore backup: ${error instanceof Error ? error.message : 'Unknown error'}` };
  }
}
