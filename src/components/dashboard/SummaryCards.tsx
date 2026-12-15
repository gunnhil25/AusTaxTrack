'use client';

import React from 'react';
import { Card, CardContent } from '@/components/ui/Card';
import { formatCurrency } from '@/lib/tax-engine';
import type { TaxSummary } from '@/types';
import { TrendingUp, TrendingDown, DollarSign, Receipt, Wallet, Calculator } from 'lucide-react';

interface SummaryCardsProps {
  summary: TaxSummary | null;
}

export function SummaryCards({ summary }: SummaryCardsProps) {
  if (!summary) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
        {Array.from({ length: 5 }).map((_, i) => (
          <Card key={i} className="animate-pulse">
            <CardContent className="py-6">
              <div className="h-4 bg-gray-200 dark:bg-gray-800 rounded w-24 mb-3" />
              <div className="h-8 bg-gray-200 dark:bg-gray-800 rounded w-32" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  const cards = [
    {
      label: 'Gross Income',
      value: formatCurrency(summary.grossIncome),
      icon: DollarSign,
      color: 'text-blue-600 dark:text-blue-400',
      bg: 'bg-blue-50 dark:bg-blue-950/60',
    },
    {
      label: 'Total Deductions',
      value: formatCurrency(summary.totalDeductions),
      icon: Receipt,
      color: 'text-purple-600 dark:text-purple-400',
      bg: 'bg-purple-50 dark:bg-purple-950/60',
    },
    {
      label: 'Tax Withheld',
      value: formatCurrency(summary.taxWithheld),
      icon: Wallet,
      color: 'text-amber-600 dark:text-amber-400',
      bg: 'bg-amber-50 dark:bg-amber-950/60',
    },
    {
      label: 'Taxable Income',
      value: formatCurrency(summary.taxableIncome),
      icon: Calculator,
      color: 'text-gray-600 dark:text-gray-300',
      bg: 'bg-gray-50 dark:bg-gray-800/80',
    },
    {
      label: summary.estimatedRefund >= 0 ? 'Est. Refund' : 'Est. Tax Owing',
      value: formatCurrency(Math.abs(summary.estimatedRefund)),
      icon: summary.estimatedRefund >= 0 ? TrendingUp : TrendingDown,
      color: summary.estimatedRefund >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400',
      bg: summary.estimatedRefund >= 0 ? 'bg-green-50 dark:bg-green-950/60' : 'bg-red-50 dark:bg-red-950/60',
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
      {cards.map((card) => (
        <Card key={card.label}>
          <CardContent className="py-5">
            <div className="flex items-center gap-3">
              <div className={`p-2.5 rounded-lg ${card.bg}`}>
                <card.icon className={`w-5 h-5 ${card.color}`} />
              </div>
              <div>
                <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">{card.label}</p>
                <p className={`text-xl font-bold mt-0.5 ${card.color}`}>{card.value}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
