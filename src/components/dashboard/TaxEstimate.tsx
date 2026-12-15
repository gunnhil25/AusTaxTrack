'use client';

import React, { useState, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Toggle } from '@/components/ui/Toggle';
import { formatCurrency, getTaxBracketDescription } from '@/lib/tax-engine';
import { useFY } from '@/hooks/useFY';
import type { TaxSummary } from '@/types';
import { Info, Settings2, ShieldCheck, Check } from 'lucide-react';

interface TaxEstimateProps {
  summary: TaxSummary | null;
}

export function TaxEstimate({ summary }: TaxEstimateProps) {
  const { settings, updateSettings } = useFY();
  const [showSettings, setShowSettings] = useState(false);
  const [fitoInput, setFitoInput] = useState('0');
  const [medicareDays, setMedicareDays] = useState('365');
  const [savedSuccess, setSavedSuccess] = useState(false);

  useEffect(() => {
    if (settings) {
      setFitoInput((settings.fitoAmount || 0).toString());
      setMedicareDays((settings.medicareDays ?? 365).toString());
    }
  }, [settings]);

  if (!summary) return null;

  const handleSaveLevies = async () => {
    await updateSettings({
      fitoAmount: parseFloat(fitoInput) || 0,
      medicareDays: parseInt(medicareDays, 10) || 365,
    });
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2000);
  };

  const rows = [
    { label: 'Gross Income', value: summary.grossIncome, type: 'normal' as const },
    { label: 'Franking Credits (Grossed Up)', value: summary.frankingCredits, type: 'add' as const },
    { label: 'Less: Total Deductions', value: summary.totalDeductions, type: 'subtract' as const },
    { label: 'Taxable Income', value: summary.taxableIncome, type: 'total' as const },
    { label: `Tax on Income (${getTaxBracketDescription(summary.taxableIncome)})`, value: summary.taxOnIncome, type: 'normal' as const },
    { 
      label: `Medicare Levy (${settings?.medicareExempt ? '0% Exempt' : settings?.medicareDays !== 365 ? `${settings?.medicareDays}/365 days` : '2% Standard'})`, 
      value: summary.medicareLevy, 
      type: 'add' as const 
    },
    { label: 'Less: PAYG Tax Withheld', value: summary.taxWithheld, type: 'subtract' as const },
    { label: 'Less: Franking Credits Offset', value: summary.frankingCredits, type: 'subtract' as const },
    { label: 'Less: FITO (Foreign Tax Offset)', value: summary.fitoOffset, type: 'subtract' as const },
  ];

  return (
    <Card className="flex flex-col justify-between">
      <div>
        <CardHeader className="flex flex-row items-center justify-between pb-3">
          <div className="flex items-center gap-2">
            <CardTitle>Tax Calculation Breakdown</CardTitle>
            <Info className="w-4 h-4 text-gray-400 dark:text-gray-500" />
          </div>
          <Button 
            variant="secondary" 
            size="sm" 
            onClick={() => setShowSettings(!showSettings)}
            className="flex items-center gap-1.5 text-xs"
          >
            <Settings2 className="w-3.5 h-3.5 text-gray-600 dark:text-gray-300" />
            {showSettings ? 'Hide Offsets / Levies' : 'Configure Offsets / Levies'}
          </Button>
        </CardHeader>
        <CardContent>
          {showSettings && (
            <div className="mb-4 p-4 bg-slate-50 dark:bg-gray-800/90 border border-slate-200 dark:border-gray-700 rounded-lg space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                  Medicare Levy & Offsets Configuration
                </span>
                {savedSuccess && (
                  <span className="text-xs text-green-600 dark:text-green-400 font-medium flex items-center gap-1">
                    <Check className="w-3.5 h-3.5" /> Updated
                  </span>
                )}
              </div>

              <div className="space-y-3 pt-1">
                <Toggle
                  label="Medicare Levy Full Exemption (0%)"
                  checked={settings?.medicareExempt || false}
                  onChange={async (val) => {
                    await updateSettings({ medicareExempt: val });
                  }}
                  description="Check if you qualify for a Medicare levy exemption (e.g., medical exemption, foreign resident, not entitled to Medicare benefits)."
                />

                {!settings?.medicareExempt && (
                  <div className="space-y-1.5 pt-1">
                    <div className="flex justify-between items-center text-xs">
                      <label htmlFor="medicare-days-range" className="text-gray-700 dark:text-gray-300 font-medium">Days Subject to Medicare Levy (Partial Exemption)</label>
                      <span className="font-semibold text-blue-700 dark:text-blue-400">{medicareDays} / 365 days</span>
                    </div>
                    <input
                      id="medicare-days-range"
                      type="range"
                      min="0"
                      max="365"
                      value={medicareDays}
                      onChange={(e) => setMedicareDays(e.target.value)}
                      onMouseUp={handleSaveLevies}
                      onTouchEnd={handleSaveLevies}
                      className="w-full accent-blue-600 cursor-pointer"
                    />
                    <p className="text-[11px] text-gray-500 dark:text-gray-400">
                      Standard is 365 days. Reduce if you held an exemption certificate for part of the year.
                    </p>
                  </div>
                )}

                <div className="pt-2 border-t border-slate-200 dark:border-gray-700 flex items-end gap-3">
                  <div className="flex-1">
                    <Input
                      label="Foreign Income Tax Offset (FITO) $"
                      type="number"
                      step="0.01"
                      min="0"
                      value={fitoInput}
                      onChange={(e) => setFitoInput(e.target.value)}
                      placeholder="0.00"
                      helperText="Dollar-for-dollar tax offset for foreign tax paid on foreign income."
                    />
                  </div>
                  <Button size="sm" onClick={handleSaveLevies} className="mb-1">
                    Apply
                  </Button>
                </div>
              </div>
            </div>
          )}

          <div className="space-y-1">
            {rows.map((row, i) => (
              <div
                key={i}
                className={`flex items-center justify-between py-2 ${
                  row.type === 'total'
                    ? 'border-t-2 border-b border-gray-900 dark:border-gray-300 font-bold'
                    : 'border-b border-gray-100 dark:border-gray-800'
                }`}
              >
                <span className={`text-sm ${row.type === 'total' ? 'text-gray-900 dark:text-gray-100' : 'text-gray-600 dark:text-gray-400'}`}>
                  {row.type === 'add' && '+ '}
                  {row.type === 'subtract' && '\u2212 '}
                  {row.label}
                </span>
                <span className={`text-sm font-medium ${row.type === 'total' ? 'text-gray-900 dark:text-gray-100' : 'text-gray-700 dark:text-gray-300'}`}>
                  {formatCurrency(row.value)}
                </span>
              </div>
            ))}
            {/* Final result */}
            <div className="flex items-center justify-between py-3 border-t-2 border-gray-900 dark:border-gray-300 font-bold">
              <span className={`text-base ${summary.estimatedRefund >= 0 ? 'text-green-700 dark:text-green-400' : 'text-red-700 dark:text-red-400'}`}>
                {summary.estimatedRefund >= 0 ? '✅ Estimated Refund' : '⚠️ Estimated Tax Owing'}
              </span>
              <span className={`text-lg ${summary.estimatedRefund >= 0 ? 'text-green-700 dark:text-green-400' : 'text-red-700 dark:text-red-400'}`}>
                {formatCurrency(Math.abs(summary.estimatedRefund))}
              </span>
            </div>
          </div>
        </CardContent>
      </div>
      <div className="px-6 pb-4">
        <p className="text-xs text-gray-400 dark:text-gray-500">
          ⚠️ This is an estimate only based on 2024–25 Australian resident individual tax brackets. Consult a registered tax agent or use ATO myTax for official lodgment.
        </p>
      </div>
    </Card>
  );
}
