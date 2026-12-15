'use client';

import React, { useState, useRef } from 'react';
import { Header } from '@/components/layout/Header';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { useFY } from '@/hooks/useFY';
import { useIncomes, useExpenses, useAssets } from '@/hooks/useDB';
import { useTaxCalc, useCategoryBreakdown } from '@/hooks/useTaxCalc';
import { formatCurrency } from '@/lib/tax-engine';
import { getFYLabel } from '@/lib/fy-utils';
import { exportExpensesCSV, exportIncomeCSV, exportAssetsCSV, downloadCSV } from '@/lib/export-csv';
import { calculateDepreciationSchedule } from '@/lib/depreciation';
import { downloadBackup, restoreBackup } from '@/lib/backup';
import { generatePrintableSummary } from '@/lib/export-pdf';
import { Download, Upload, FileText, FileSpreadsheet, Database, AlertTriangle, CheckCircle } from 'lucide-react';

export default function ExportPage() {
  const { currentFY, settings } = useFY();
  const { incomes } = useIncomes(currentFY);
  const { expenses } = useExpenses(currentFY);
  const { assets } = useAssets(currentFY);
  const summary = useTaxCalc(incomes, expenses, settings);
  const breakdown = useCategoryBreakdown(expenses);
  const [restoreMsg, setRestoreMsg] = useState<{ success: boolean; message: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleExportExpenseCSV = () => {
    const csv = exportExpensesCSV(expenses, currentFY);
    downloadCSV(csv, `austaxtrack-expenses-${currentFY}.csv`);
  };

  const handleExportIncomeCSV = () => {
    const csv = exportIncomeCSV(incomes, currentFY);
    downloadCSV(csv, `austaxtrack-income-${currentFY}.csv`);
  };

  const handlePrintSummary = () => {
    if (summary) {
      generatePrintableSummary(summary, breakdown);
    }
  };

  const handleBackup = async () => {
    await downloadBackup();
  };

  const handleRestore = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const result = await restoreBackup(file);
    setRestoreMsg(result);
    if (result.success) {
      window.location.reload();
    }
  };

  const handleExportAssetCSV = () => {
    const schedules = assets.flatMap(a => calculateDepreciationSchedule(a, currentFY));
    const csv = exportAssetsCSV(assets, schedules);
    downloadCSV(csv, `austaxtrack-depreciation-${currentFY}.csv`);
  };

  return (
    <div>
      <Header title="Export & Backup" subtitle={`Export data for ${getFYLabel(currentFY)}`} />
      <div className="p-8 space-y-6">
        {restoreMsg && (
          <div className={`flex items-center gap-3 p-4 rounded-lg ${restoreMsg.success ? 'bg-green-50 dark:bg-green-950/50 text-green-800 dark:text-green-200 border border-green-200 dark:border-green-800' : 'bg-red-50 dark:bg-red-950/50 text-red-800 dark:text-red-200 border border-red-200 dark:border-red-800'}`}>
            {restoreMsg.success ? <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400" /> : <AlertTriangle className="w-5 h-5 text-red-600 dark:text-red-400" />}
            <span className="text-sm">{restoreMsg.message}</span>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* CSV Export */}
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <FileSpreadsheet className="w-5 h-5 text-green-600 dark:text-green-400" />
                <CardTitle>CSV Export</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-sm text-gray-500 dark:text-gray-400">Export data as CSV files formatted for ATO tax lodgment, grouped by category labels.</p>
              <div className="space-y-2">
                <Button onClick={handleExportExpenseCSV} variant="secondary" className="w-full justify-start">
                  <Download className="w-4 h-4" /> Export Expenses / Deductions CSV
                  <Badge className="ml-auto">{expenses.length} records</Badge>
                </Button>
                <Button onClick={handleExportIncomeCSV} variant="secondary" className="w-full justify-start">
                  <Download className="w-4 h-4" /> Export Income CSV
                  <Badge className="ml-auto">{incomes.length} records</Badge>
                </Button>
                <Button onClick={handleExportAssetCSV} variant="secondary" className="w-full justify-start">
                  <Download className="w-4 h-4" /> Export Asset Depreciation Schedule CSV
                  <Badge className="ml-auto">{assets.length} assets</Badge>
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* PDF / Print Summary */}
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                <CardTitle>Print Summary</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-sm text-gray-500 dark:text-gray-400">Generate a one-page tax pack breakdown ready to reference when filling in myGov / myTax.</p>
              <Button onClick={handlePrintSummary} variant="secondary" className="w-full justify-start" disabled={!summary}>
                <FileText className="w-4 h-4" /> Open Printable Tax Summary
              </Button>
              {summary && (
                <div className="p-3 bg-gray-50 dark:bg-gray-800 rounded-lg text-sm border border-gray-200 dark:border-gray-700 space-y-1">
                  <div className="flex justify-between text-gray-700 dark:text-gray-300"><span>Gross Income:</span><span className="font-medium text-gray-900 dark:text-gray-100">{formatCurrency(summary.grossIncome)}</span></div>
                  <div className="flex justify-between text-gray-700 dark:text-gray-300"><span>Total Deductions:</span><span className="font-medium text-gray-900 dark:text-gray-100">{formatCurrency(summary.totalDeductions)}</span></div>
                  <div className="flex justify-between text-gray-700 dark:text-gray-300"><span>Taxable Income:</span><span className="font-medium text-gray-900 dark:text-gray-100">{formatCurrency(summary.taxableIncome)}</span></div>
                  <div className={`flex justify-between font-bold pt-1 border-t border-gray-200 dark:border-gray-700 ${summary.estimatedRefund >= 0 ? 'text-green-700 dark:text-green-400' : 'text-red-700 dark:text-red-400'}`}>
                    <span>{summary.estimatedRefund >= 0 ? 'Est. Refund:' : 'Est. Owing:'}</span>
                    <span>{formatCurrency(Math.abs(summary.estimatedRefund))}</span>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* JSON Backup */}
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <Database className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                <CardTitle>JSON Backup</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-sm text-gray-500 dark:text-gray-400">Export a complete backup of all your data. Save it locally for safekeeping.</p>
              <Button onClick={handleBackup} variant="secondary" className="w-full justify-start">
                <Download className="w-4 h-4" /> Download Full Backup (JSON)
              </Button>
            </CardContent>
          </Card>

          {/* Restore */}
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <Upload className="w-5 h-5 text-amber-600 dark:text-amber-400" />
                <CardTitle>Restore from Backup</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-sm text-gray-500 dark:text-gray-400">Restore your data from a previously exported JSON backup file.</p>
              <div className="p-3 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/50 rounded-lg flex items-start gap-2 text-amber-800 dark:text-amber-200">
                <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 mt-0.5 flex-shrink-0" />
                <span className="text-xs">Warning: Restoring will replace ALL existing data.</span>
              </div>
              <input type="file" accept=".json" ref={fileInputRef} onChange={handleRestore} className="hidden" />
              <Button onClick={() => fileInputRef.current?.click()} variant="secondary" className="w-full justify-start">
                <Upload className="w-4 h-4" /> Select Backup File to Restore
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
