import Dexie, { type Table } from 'dexie';
import type { Income, Expense, DepreciatingAsset, Settings } from '@/types';

export class AusTaxTrackDB extends Dexie {
  incomes!: Table<Income>;
  expenses!: Table<Expense>;
  assets!: Table<DepreciatingAsset>;
  settings!: Table<Settings>;

  constructor() {
    super('AusTaxTrackDB');
    this.version(1).stores({
      incomes: 'id, date, financialYear, type',
      expenses: 'id, date, financialYear, category, subcategory',
      assets: 'id, purchaseDate, financialYear, method',
      settings: 'id',
    });
  }
}

export const db = new AusTaxTrackDB();

// Initialize default settings if not exist
export async function initializeSettings(): Promise<Settings> {
  let settings = await db.settings.get('settings');
  if (!settings) {
    // Determine current FY based on today's date
    const now = new Date();
    const month = now.getMonth(); // 0-indexed
    const year = now.getFullYear();
    const fyStartYear = month >= 6 ? year : year - 1; // July(6) onwards = current year start
    const currentFY = `${fyStartYear}-${(fyStartYear + 1).toString().slice(-2)}`;
    
    settings = {
      id: 'settings',
      currentFY,
      medicareExempt: false,
      medicareDays: 365,
      homeOfficeMethod: 'fixedRate',
      totalWfhHours: 0,
      fitoAmount: 0,
      superNoticeSubmitted: false,
    };
    await db.settings.put(settings);
  }
  return settings;
}
