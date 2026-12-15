import type { Expense, Income, DepreciatingAsset, AssetDepreciationYear } from '@/types';
import { CATEGORY_LABELS } from '@/types';
import { formatCurrency } from './tax-engine';

/**
 * Export expenses as CSV formatted for ATO tax lodgment.
 * Grouped by ATO label (D1, D3, D5, D9, D12, etc.)
 */
export function exportExpensesCSV(expenses: Expense[], fy: string): string {
  const headers = ['ATO Label', 'Category', 'Date', 'Merchant', 'Description', 'Total Amount', 'Work Use %', 'Claimable Amount', 'Source', 'Notes'];
  
  // Sort by category then date
  const sorted = [...expenses].sort((a, b) => {
    if (a.category !== b.category) return a.category.localeCompare(b.category);
    return a.date.localeCompare(b.date);
  });
  
  const rows = sorted.map(exp => [
    exp.category,
    CATEGORY_LABELS[exp.category] || exp.category,
    exp.date,
    exp.merchant,
    exp.description,
    exp.totalAmount.toFixed(2),
    exp.workUsePercent.toString(),
    exp.claimableAmount.toFixed(2),
    exp.source,
    exp.notes,
  ]);
  
  // Add category subtotals
  const categories = [...new Set(sorted.map(e => e.category))];
  const summaryRows = categories.map(cat => {
    const catExpenses = sorted.filter(e => e.category === cat);
    const total = catExpenses.reduce((sum, e) => sum + e.claimableAmount, 0);
    return ['', `SUBTOTAL: ${CATEGORY_LABELS[cat]}`, '', '', '', '', '', total.toFixed(2), '', ''];
  });
  
  const grandTotal = sorted.reduce((sum, e) => sum + e.claimableAmount, 0);
  summaryRows.push(['', 'GRAND TOTAL', '', '', '', '', '', grandTotal.toFixed(2), '', '']);
  
  const allRows = [headers, ...rows, [''], ...summaryRows];
  return allRows.map(row => row.map(cell => `"${(cell || '').toString().replace(/"/g, '""')}"`).join(',')).join('\n');
}

/**
 * Export income as CSV
 */
export function exportIncomeCSV(incomes: Income[], fy: string): string {
  const headers = ['Type', 'Date', 'Description', 'Gross Amount', 'Tax Withheld', 'Franking Credits', 'Notes'];
  
  const sorted = [...incomes].sort((a, b) => a.date.localeCompare(b.date));
  
  const rows = sorted.map(inc => [
    inc.type,
    inc.date,
    inc.description,
    inc.grossAmount.toFixed(2),
    inc.taxWithheld.toFixed(2),
    inc.frankingCredits.toFixed(2),
    inc.notes,
  ]);
  
  const totals = [
    'TOTAL', '', '',
    sorted.reduce((s, i) => s + i.grossAmount, 0).toFixed(2),
    sorted.reduce((s, i) => s + i.taxWithheld, 0).toFixed(2),
    sorted.reduce((s, i) => s + i.frankingCredits, 0).toFixed(2),
    '',
  ];
  
  const allRows = [headers, ...rows, [''], totals];
  return allRows.map(row => row.map(cell => `"${(cell || '').toString().replace(/"/g, '""')}"`).join(',')).join('\n');
}

/**
 * Export depreciation schedule as CSV
 */
export function exportAssetsCSV(assets: DepreciatingAsset[], schedules: AssetDepreciationYear[]): string {
  const headers = ['Asset', 'Purchase Date', 'Cost', 'Effective Life (yrs)', 'Method', 'Work Use %', 'FY', 'Opening WDV', 'Days Held', 'Decline in Value', 'Closing WDV', 'Claimable'];
  
  const rows = schedules.map(s => {
    const asset = assets.find(a => a.id === s.assetId);
    return [
      asset?.description || '',
      asset?.purchaseDate || '',
      asset?.cost.toFixed(2) || '',
      asset?.effectiveLifeYears.toString() || '',
      asset?.method || '',
      asset?.workUsePercent.toString() || '',
      s.financialYear,
      s.openingWDV.toFixed(2),
      s.daysHeld.toString(),
      s.declineInValue.toFixed(2),
      s.closingWDV.toFixed(2),
      s.claimableAmount.toFixed(2),
    ];
  });
  
  const allRows = [headers, ...rows];
  return allRows.map(row => row.map(cell => `"${(cell || '').toString().replace(/"/g, '""')}"`).join(',')).join('\n');
}

/**
 * Trigger CSV file download in the browser
 */
export function downloadCSV(content: string, filename: string): void {
  const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  link.click();
  URL.revokeObjectURL(link.href);
}
