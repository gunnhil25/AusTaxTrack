export type IncomeType = 'salary' | 'interest' | 'dividends' | 'other';
export type ExpenseCategory = 'D1' | 'D2' | 'D3' | 'D4' | 'D5' | 'D9' | 'D12';
export type ExpenseSubcategory = 
  | 'car' | 'travel' | 'uniform' | 'laundry' | 'self-education'
  | 'home-office-fixed' | 'home-office-actual' | 'low-cost-asset' | 'depreciating-asset'
  | 'other-work' | 'gifts-donations' | 'personal-super';
export type DepreciationMethod = 'diminishing' | 'primeCost';
export type PaymentSource = 'cash' | 'card' | 'transfer';
export type HomeOfficeMethod = 'fixedRate' | 'actualCost';

export interface Income {
  id: string;
  date: string; // ISO date string
  financialYear: string; // e.g. '2024-25'
  type: IncomeType;
  grossAmount: number;
  taxWithheld: number;
  frankingCredits: number; // imputation credits
  description: string;
  notes: string;
}

export interface Expense {
  id: string;
  date: string;
  financialYear: string;
  category: ExpenseCategory;
  subcategory: ExpenseSubcategory;
  totalAmount: number;
  workUsePercent: number; // 0-100
  claimableAmount: number;
  merchant: string;
  description: string;
  source: PaymentSource;
  notes: string;
  receipt?: Blob;
  receiptName?: string;
  receiptType?: string;
  receiptDataUrl?: string;
  superNoticeSubmitted?: boolean;
  // Laundry-specific fields
  laundryLoads?: number;
  laundryMixed?: boolean; // true = mixed load ($0.50), false = uniform-only ($1.00)
  // Home office fixed rate fields
  wfhHours?: number;
  // Home office actual cost fields
  workPercent?: number;
}

export interface DepreciatingAsset {
  id: string;
  purchaseDate: string;
  financialYear: string; // FY of purchase
  cost: number;
  effectiveLifeYears: number;
  method: DepreciationMethod;
  workUsePercent: number;
  description: string;
  notes: string;
}

export interface AssetDepreciationYear {
  assetId: string;
  financialYear: string;
  openingWDV: number;
  daysHeld: number;
  declineInValue: number;
  closingWDV: number;
  claimableAmount: number; // decline * workUsePercent
}

export interface Settings {
  id: string; // always 'settings'
  currentFY: string;
  medicareExempt: boolean;
  medicareDays: number; // 0-365, days NOT exempt
  homeOfficeMethod: HomeOfficeMethod;
  totalWfhHours: number;
  fitoAmount: number;
  superNoticeSubmitted: boolean;
}

export interface TaxSummary {
  financialYear: string;
  grossIncome: number;
  totalDeductions: number;
  taxableIncome: number;
  taxOnIncome: number;
  medicareLevy: number;
  frankingCredits: number;
  taxWithheld: number;
  fitoOffset: number;
  estimatedRefund: number; // positive = refund, negative = owing
}

export const CATEGORY_LABELS: Record<ExpenseCategory, string> = {
  D1: 'D1 - Work-Related Car Expenses',
  D2: 'D2 - Work-Related Travel Expenses',
  D3: 'D3 - Work-Related Clothing & Laundry',
  D4: 'D4 - Work-Related Self-Education',
  D5: 'D5 - Other Work-Related Expenses',
  D9: 'D9 - Gifts & Donations',
  D12: 'D12 - Personal Super Contributions',
};

export const SUBCATEGORY_LABELS: Record<ExpenseSubcategory, string> = {
  car: 'Car Expenses',
  travel: 'Travel Expenses',
  uniform: 'Uniform/Protective Clothing',
  laundry: 'Laundry (Uniform)',
  'self-education': 'Self-Education Expenses',
  'home-office-fixed': 'Home Office (Fixed Rate)',
  'home-office-actual': 'Home Office (Actual Cost)',
  'low-cost-asset': 'Low-Cost Asset (≤$300)',
  'depreciating-asset': 'Depreciating Asset (>$300)',
  'other-work': 'Other Work-Related',
  'gifts-donations': 'Gifts & Donations (DGR)',
  'personal-super': 'Personal Super Contributions',
};

export const CATEGORY_TO_SUBCATEGORIES: Record<ExpenseCategory, ExpenseSubcategory[]> = {
  D1: ['car'],
  D2: ['travel'],
  D3: ['uniform', 'laundry'],
  D4: ['self-education'],
  D5: ['home-office-fixed', 'home-office-actual', 'low-cost-asset', 'depreciating-asset', 'other-work'],
  D9: ['gifts-donations'],
  D12: ['personal-super'],
};
