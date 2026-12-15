'use client';

import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { CATEGORY_COLORS } from '@/lib/constants';
import { formatCurrency } from '@/lib/tax-engine';
import { useTheme } from '@/hooks/useTheme';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

interface CategoryChartProps {
  breakdown: { category: string; label: string; amount: number }[];
}

export function CategoryChart({ breakdown }: CategoryChartProps) {
  const { isDark } = useTheme();

  if (breakdown.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Deductions by Category</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center h-48 text-gray-400 dark:text-gray-500">
            <p>No deductions recorded yet. Add expenses to see your breakdown.</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Deductions by ATO Category</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Bar Chart */}
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={breakdown} layout="vertical">
                <XAxis type="number" tickFormatter={(v) => `$${v}`} stroke={isDark ? '#6b7280' : '#9ca3af'} />
                <YAxis type="category" dataKey="category" width={40} stroke={isDark ? '#6b7280' : '#9ca3af'} />
                <Tooltip
                  formatter={(value: any) => [formatCurrency(Number(value) || 0), 'Claimable']}
                  labelFormatter={(label) => breakdown.find(b => b.category === label)?.label || label}
                  contentStyle={{
                    backgroundColor: isDark ? '#111827' : '#ffffff',
                    borderColor: isDark ? '#374151' : '#e5e7eb',
                    borderRadius: '0.5rem',
                    color: isDark ? '#f3f4f6' : '#111827',
                  }}
                />
                <Bar dataKey="amount" radius={[0, 4, 4, 0]}>
                  {breakdown.map((entry) => (
                    <Cell key={entry.category} fill={CATEGORY_COLORS[entry.category] || '#6b7280'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Legend / Table */}
          <div className="space-y-2">
            {breakdown.map((item) => (
              <div key={item.category} className="flex items-center justify-between py-2 border-b border-gray-100 dark:border-gray-800">
                <div className="flex items-center gap-3">
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: CATEGORY_COLORS[item.category] || '#6b7280' }}
                  />
                  <div>
                    <p className="text-sm font-medium text-gray-900 dark:text-gray-100">{item.category}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">{item.label.replace(`${item.category} - `, '')}</p>
                  </div>
                </div>
                <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">{formatCurrency(item.amount)}</p>
              </div>
            ))}
            <div className="flex items-center justify-between pt-2 font-bold text-gray-900 dark:text-gray-100 border-t border-gray-200 dark:border-gray-700">
              <span className="text-sm">Total Deductions</span>
              <span className="text-sm">{formatCurrency(breakdown.reduce((s, b) => s + b.amount, 0))}</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
