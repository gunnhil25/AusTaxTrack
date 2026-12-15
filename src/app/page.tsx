'use client';

import React from 'react';
import { Header } from '@/components/layout/Header';
import { SummaryCards } from '@/components/dashboard/SummaryCards';
import { CategoryChart } from '@/components/dashboard/CategoryChart';
import { TaxEstimate } from '@/components/dashboard/TaxEstimate';
import { useFY } from '@/hooks/useFY';
import { useIncomes, useExpenses } from '@/hooks/useDB';
import { useTaxCalc, useCategoryBreakdown } from '@/hooks/useTaxCalc';
import { getFYLabel } from '@/lib/fy-utils';

export default function DashboardPage() {
  const { currentFY, settings } = useFY();
  const { incomes } = useIncomes(currentFY);
  const { expenses } = useExpenses(currentFY);
  const summary = useTaxCalc(incomes, expenses, settings);
  const breakdown = useCategoryBreakdown(expenses);

  return (
    <div>
      <Header title="Dashboard" subtitle={`${getFYLabel(currentFY)} Overview \u2022 1 July \u2013 30 June`} />
      <div className="p-8 space-y-6">
        <SummaryCards summary={summary} />
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          <CategoryChart breakdown={breakdown} />
          <TaxEstimate summary={summary} />
        </div>
      </div>
    </div>
  );
}
