'use client';

import React, { useState } from 'react';
import { Header } from '@/components/layout/Header';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Modal } from '@/components/ui/Modal';
import { Badge } from '@/components/ui/Badge';
import { useFY } from '@/hooks/useFY';
import { useIncomes } from '@/hooks/useDB';
import { formatCurrency } from '@/lib/tax-engine';
import { getFYLabel } from '@/lib/fy-utils';
import { Plus, Trash2 } from 'lucide-react';
import type { IncomeType } from '@/types';

const incomeTypes = [
  { value: 'salary', label: 'Salary / Wages' },
  { value: 'interest', label: 'Bank Interest' },
  { value: 'dividends', label: 'Dividends / Managed Funds' },
  { value: 'other', label: 'Other Income' },
];

export default function IncomePage() {
  const { currentFY } = useFY();
  const { incomes, addIncome, deleteIncome, loading } = useIncomes(currentFY);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    date: '2025-06-01',
    type: 'salary' as IncomeType,
    grossAmount: '',
    taxWithheld: '',
    frankingCredits: '',
    description: '',
    notes: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await addIncome({
      date: form.date,
      type: form.type,
      grossAmount: parseFloat(form.grossAmount) || 0,
      taxWithheld: parseFloat(form.taxWithheld) || 0,
      frankingCredits: parseFloat(form.frankingCredits) || 0,
      description: form.description,
      notes: form.notes,
    });
    setForm({ date: '2025-06-01', type: 'salary', grossAmount: '', taxWithheld: '', frankingCredits: '', description: '', notes: '' });
    setShowForm(false);
  };

  const totalGross = incomes.reduce((s, i) => s + i.grossAmount, 0);
  const totalWithheld = incomes.reduce((s, i) => s + i.taxWithheld, 0);
  const totalFranking = incomes.reduce((s, i) => s + i.frankingCredits, 0);

  return (
    <div>
      <Header title="Income" subtitle={`Track your income for ${getFYLabel(currentFY)}`} />
      <div className="p-8 space-y-6">
        {/* Summary Row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <CardContent className="py-4">
              <p className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider">Total Gross Income</p>
              <p className="text-2xl font-bold text-blue-600 dark:text-blue-400 mt-1">{formatCurrency(totalGross)}</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="py-4">
              <p className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider">Tax Withheld</p>
              <p className="text-2xl font-bold text-amber-600 dark:text-amber-400 mt-1">{formatCurrency(totalWithheld)}</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="py-4">
              <p className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider">Franking Credits</p>
              <p className="text-2xl font-bold text-purple-600 dark:text-purple-400 mt-1">{formatCurrency(totalFranking)}</p>
            </CardContent>
          </Card>
        </div>

        {/* Income Table */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Income Records</CardTitle>
            <Button onClick={() => setShowForm(true)} size="sm">
              <Plus className="w-4 h-4" /> Add Income
            </Button>
          </CardHeader>
          <CardContent className="p-0">
            {loading ? (
              <div className="p-8 text-center text-gray-400 dark:text-gray-500">Loading...</div>
            ) : incomes.length === 0 ? (
              <div className="p-8 text-center text-gray-400 dark:text-gray-500">
                No income records yet. Click "Add Income" to get started.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50 dark:bg-gray-800/80 text-gray-500 dark:text-gray-400">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-medium uppercase">Date</th>
                      <th className="px-4 py-3 text-left text-xs font-medium uppercase">Type</th>
                      <th className="px-4 py-3 text-left text-xs font-medium uppercase">Description</th>
                      <th className="px-4 py-3 text-right text-xs font-medium uppercase">Gross</th>
                      <th className="px-4 py-3 text-right text-xs font-medium uppercase">Tax Withheld</th>
                      <th className="px-4 py-3 text-right text-xs font-medium uppercase">Franking</th>
                      <th className="px-4 py-3 text-center text-xs font-medium uppercase">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                    {incomes.map((income) => (
                      <tr key={income.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                        <td className="px-4 py-3 text-gray-700 dark:text-gray-300">{new Date(income.date).toLocaleDateString('en-AU')}</td>
                        <td className="px-4 py-3">
                          <Badge variant={income.type === 'salary' ? 'info' : income.type === 'dividends' ? 'success' : 'default'}>
                            {incomeTypes.find(t => t.value === income.type)?.label || income.type}
                          </Badge>
                        </td>
                        <td className="px-4 py-3 text-gray-700 dark:text-gray-300">{income.description}</td>
                        <td className="px-4 py-3 text-right font-medium text-gray-900 dark:text-gray-100">{formatCurrency(income.grossAmount)}</td>
                        <td className="px-4 py-3 text-right text-gray-600 dark:text-gray-400">{formatCurrency(income.taxWithheld)}</td>
                        <td className="px-4 py-3 text-right text-gray-600 dark:text-gray-400">{formatCurrency(income.frankingCredits)}</td>
                        <td className="px-4 py-3 text-center">
                          <Button variant="ghost" size="sm" onClick={() => deleteIncome(income.id)}>
                            <Trash2 className="w-4 h-4 text-red-500" />
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot className="bg-gray-50 dark:bg-gray-800/90 font-semibold border-t border-gray-200 dark:border-gray-700 text-gray-900 dark:text-gray-100">
                    <tr>
                      <td className="px-4 py-3" colSpan={3}>Totals</td>
                      <td className="px-4 py-3 text-right">{formatCurrency(totalGross)}</td>
                      <td className="px-4 py-3 text-right">{formatCurrency(totalWithheld)}</td>
                      <td className="px-4 py-3 text-right">{formatCurrency(totalFranking)}</td>
                      <td className="px-4 py-3"></td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Add Income Modal */}
        <Modal isOpen={showForm} onClose={() => setShowForm(false)} title="Add Income" size="lg">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <Input
                label="Date"
                type="date"
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
                required
              />
              <Select
                label="Income Type"
                options={incomeTypes}
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value as IncomeType })}
              />
            </div>
            <Input
              label="Description"
              placeholder="e.g., Employer Pty Ltd - Annual Salary"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              required
            />
            <div className="grid grid-cols-3 gap-4">
              <Input
                label="Gross Amount ($)"
                type="number"
                step="0.01"
                min="0"
                placeholder="0.00"
                value={form.grossAmount}
                onChange={(e) => setForm({ ...form, grossAmount: e.target.value })}
                required
              />
              <Input
                label="Tax Withheld ($)"
                type="number"
                step="0.01"
                min="0"
                placeholder="0.00"
                value={form.taxWithheld}
                onChange={(e) => setForm({ ...form, taxWithheld: e.target.value })}
              />
              <Input
                label="Franking Credits ($)"
                type="number"
                step="0.01"
                min="0"
                placeholder="0.00"
                value={form.frankingCredits}
                onChange={(e) => setForm({ ...form, frankingCredits: e.target.value })}
                helperText="Imputation credits from dividends"
              />
            </div>
            <Input
              label="Notes"
              placeholder="Additional notes..."
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
            />
            <div className="flex justify-end gap-3 pt-2">
              <Button type="button" variant="secondary" onClick={() => setShowForm(false)}>Cancel</Button>
              <Button type="submit">Add Income</Button>
            </div>
          </form>
        </Modal>
      </div>
    </div>
  );
}
