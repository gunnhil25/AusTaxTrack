'use client';

import React, { useState, useMemo, useRef } from 'react';
import { Header } from '@/components/layout/Header';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Modal } from '@/components/ui/Modal';
import { Badge } from '@/components/ui/Badge';
import { Toggle } from '@/components/ui/Toggle';
import { useFY } from '@/hooks/useFY';
import { useExpenses } from '@/hooks/useDB';
import { formatCurrency } from '@/lib/tax-engine';
import { getFYLabel } from '@/lib/fy-utils';
import { calculateLaundryDeduction } from '@/lib/laundry-calc';
import { calculateFixedRateHomeOffice, calculateActualCostHomeOffice } from '@/lib/home-office';
import { CATEGORY_LABELS, CATEGORY_TO_SUBCATEGORIES, SUBCATEGORY_LABELS } from '@/types';
import type { Expense, ExpenseCategory, ExpenseSubcategory, PaymentSource } from '@/types';
import {
  Plus,
  Trash2,
  AlertTriangle,
  Info,
  Paperclip,
  Eye,
  Search,
  CheckCircle2,
  FileText,
  X,
  Upload,
} from 'lucide-react';

const categoryOptions = Object.entries(CATEGORY_LABELS).map(([value, label]) => ({ value, label }));
const sourceOptions = [
  { value: 'card', label: 'Card' },
  { value: 'cash', label: 'Cash / Marketplace' },
  { value: 'transfer', label: 'Bank Transfer' },
];

export default function ExpensesPage() {
  const { currentFY } = useFY();
  const { expenses, addExpense, deleteExpense, loading } = useExpenses(currentFY);
  const [showForm, setShowForm] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<ExpenseCategory>('D5');
  const [selectedSubcategory, setSelectedSubcategory] = useState<ExpenseSubcategory>('other-work');
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Active receipt viewer modal
  const [viewingReceipt, setViewingReceipt] = useState<{ name: string; url: string } | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const [form, setForm] = useState({
    date: '2025-06-01',
    totalAmount: '',
    workUsePercent: 100,
    merchant: '',
    description: '',
    source: 'card' as PaymentSource,
    notes: '',
    receiptDataUrl: '',
    receiptName: '',
    superNoticeSubmitted: false,
    // Laundry fields
    laundryLoads: '',
    laundryMixed: false,
    // Home office fields
    wfhHours: '',
    workPercent: 50,
  });

  const subcategoryOptions = useMemo(() => {
    return CATEGORY_TO_SUBCATEGORIES[selectedCategory]?.map((sc) => ({
      value: sc,
      label: SUBCATEGORY_LABELS[sc],
    })) || [];
  }, [selectedCategory]);

  // Auto-calc for laundry
  const laundryCalc = useMemo(() => {
    if (selectedSubcategory === 'laundry') {
      return calculateLaundryDeduction(parseInt(form.laundryLoads, 10) || 0, form.laundryMixed);
    }
    return null;
  }, [selectedSubcategory, form.laundryLoads, form.laundryMixed]);

  // Auto-calc for home office
  const homeOfficeCalc = useMemo(() => {
    if (selectedSubcategory === 'home-office-fixed') {
      return calculateFixedRateHomeOffice(parseFloat(form.wfhHours) || 0);
    }
    if (selectedSubcategory === 'home-office-actual') {
      return calculateActualCostHomeOffice(
        parseFloat(form.totalAmount) || 0,
        form.workPercent
      );
    }
    return null;
  }, [selectedSubcategory, form.wfhHours, form.totalAmount, form.workPercent]);

  // Effective calculated claimable preview
  const currentClaimable = useMemo(() => {
    if (selectedSubcategory === 'laundry' && laundryCalc) {
      return laundryCalc.totalCost;
    }
    if (selectedSubcategory === 'home-office-fixed' && homeOfficeCalc) {
      return homeOfficeCalc.totalAmount;
    }
    if (selectedSubcategory === 'home-office-actual' && homeOfficeCalc) {
      return homeOfficeCalc.totalAmount;
    }
    const amount = parseFloat(form.totalAmount) || 0;
    return Math.round(amount * (form.workUsePercent / 100) * 100) / 100;
  }, [selectedSubcategory, laundryCalc, homeOfficeCalc, form.totalAmount, form.workUsePercent]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      setForm((prev) => ({
        ...prev,
        receiptDataUrl: reader.result as string,
        receiptName: file.name,
      }));
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveReceipt = () => {
    setForm((prev) => ({
      ...prev,
      receiptDataUrl: '',
      receiptName: '',
    }));
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    let totalAmount = parseFloat(form.totalAmount) || 0;
    let workUsePercent = form.workUsePercent;

    if (selectedSubcategory === 'laundry' && laundryCalc) {
      totalAmount = laundryCalc.totalCost;
      workUsePercent = 100;
    }

    if (selectedSubcategory === 'home-office-fixed' && homeOfficeCalc) {
      totalAmount = homeOfficeCalc.totalAmount;
      workUsePercent = 100;
    }

    if (selectedSubcategory === 'home-office-actual' && homeOfficeCalc) {
      workUsePercent = form.workPercent;
    }

    await addExpense({
      date: form.date,
      category: selectedCategory,
      subcategory: selectedSubcategory,
      totalAmount,
      workUsePercent,
      merchant: form.merchant,
      description: form.description,
      source: form.source,
      notes: homeOfficeCalc?.details || form.notes,
      receiptDataUrl: form.receiptDataUrl || undefined,
      receiptName: form.receiptName || undefined,
      superNoticeSubmitted: selectedCategory === 'D12' ? form.superNoticeSubmitted : undefined,
      laundryLoads: parseInt(form.laundryLoads, 10) || undefined,
      laundryMixed: form.laundryMixed || undefined,
      wfhHours: parseFloat(form.wfhHours) || undefined,
      workPercent: form.workPercent,
    });

    setForm({
      date: '2025-06-01',
      totalAmount: '',
      workUsePercent: 100,
      merchant: '',
      description: '',
      source: 'card',
      notes: '',
      receiptDataUrl: '',
      receiptName: '',
      superNoticeSubmitted: false,
      laundryLoads: '',
      laundryMixed: false,
      wfhHours: '',
      workPercent: 50,
    });
    if (fileInputRef.current) fileInputRef.current.value = '';
    setShowForm(false);
  };

  const filteredExpenses = useMemo(() => {
    return expenses.filter((e) => {
      const matchesCat = filterCategory === 'all' || e.category === filterCategory;
      const matchesQuery =
        !searchQuery ||
        e.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        e.merchant.toLowerCase().includes(searchQuery.toLowerCase()) ||
        e.notes?.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCat && matchesQuery;
    });
  }, [expenses, filterCategory, searchQuery]);

  const totalClaimable = useMemo(
    () => filteredExpenses.reduce((s, e) => s + e.claimableAmount, 0),
    [filteredExpenses]
  );
  const totalRawSpend = useMemo(
    () => filteredExpenses.reduce((s, e) => s + e.totalAmount, 0),
    [filteredExpenses]
  );

  return (
    <div>
      <Header
        title="Expenses & Deductions"
        subtitle={`Log, categorize and apportion ATO deductions for ${getFYLabel(currentFY)}`}
      />
      <div className="p-8 space-y-6">
        {/* Metric Overview */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <CardContent className="py-4">
              <p className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider">Total Recorded Spend</p>
              <p className="text-2xl font-bold text-gray-800 dark:text-gray-100 mt-1">{formatCurrency(totalRawSpend)}</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="py-4">
              <p className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider">Total Deductions Claimable</p>
              <p className="text-2xl font-bold text-blue-600 dark:text-blue-400 mt-1">{formatCurrency(totalClaimable)}</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="py-4">
              <p className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider">Overall Apportionment</p>
              <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400 mt-1">
                {totalRawSpend > 0 ? `${Math.round((totalClaimable / totalRawSpend) * 100)}%` : '0%'}
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Expenses List Card */}
        <Card>
          <CardHeader className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3">
              <CardTitle>Deductions Log</CardTitle>
              <Select
                options={[{ value: 'all', label: 'All ATO Labels (D1–D12)' }, ...categoryOptions]}
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
                className="w-56 text-xs"
              />
              <div className="relative">
                <Search className="w-4 h-4 text-gray-400 dark:text-gray-500 absolute left-2.5 top-2.5" />
                <input
                  type="text"
                  placeholder="Search merchant, notes..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-8 pr-3 py-1.5 text-xs rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-blue-500 w-44 transition-colors"
                />
              </div>
            </div>
            <Button onClick={() => setShowForm(true)} size="sm" className="whitespace-nowrap">
              <Plus className="w-4 h-4" /> Add Expense
            </Button>
          </CardHeader>
          <CardContent className="p-0">
            {loading ? (
              <div className="p-12 text-center text-gray-400 dark:text-gray-500">Loading expenses...</div>
            ) : filteredExpenses.length === 0 ? (
              <div className="p-12 text-center text-gray-400 dark:text-gray-500 space-y-2">
                <p>No expenses found for this criteria.</p>
                <Button variant="secondary" size="sm" onClick={() => setShowForm(true)}>
                  <Plus className="w-4 h-4" /> Log an expense
                </Button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50 dark:bg-gray-800/80 text-gray-600 dark:text-gray-400">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-semibold uppercase">Date</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold uppercase">ATO Label</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold uppercase">Description & Details</th>
                      <th className="px-4 py-3 text-right text-xs font-semibold uppercase">Total Cost</th>
                      <th className="px-4 py-3 text-center text-xs font-semibold uppercase">Work %</th>
                      <th className="px-4 py-3 text-right text-xs font-semibold uppercase">Claimable</th>
                      <th className="px-4 py-3 text-center text-xs font-semibold uppercase">Receipt</th>
                      <th className="px-4 py-3 text-center text-xs font-semibold uppercase">Source</th>
                      <th className="px-4 py-3 text-center text-xs font-semibold uppercase">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                    {filteredExpenses.map((exp) => (
                      <tr key={exp.id} className="hover:bg-slate-50 dark:hover:bg-gray-800/50 transition-colors">
                        <td className="px-4 py-3 text-gray-600 dark:text-gray-400 whitespace-nowrap">
                          {new Date(exp.date).toLocaleDateString('en-AU')}
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <span className="font-semibold text-xs px-2 py-1 bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 rounded-md border border-blue-200 dark:border-blue-800/50">
                            {exp.category}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-gray-800 dark:text-gray-200">
                          <div className="font-medium text-gray-900 dark:text-gray-100">{exp.description || exp.merchant}</div>
                          <div className="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-2 mt-0.5">
                            <span>{SUBCATEGORY_LABELS[exp.subcategory]}</span>
                            {exp.merchant && <span>• {exp.merchant}</span>}
                            {exp.category === 'D12' && (
                              <span
                                className={`inline-flex items-center gap-0.5 px-1.5 py-0.2 rounded text-[10px] ${
                                  exp.superNoticeSubmitted
                                    ? 'bg-emerald-100 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-300'
                                    : 'bg-amber-100 dark:bg-amber-950/80 text-amber-800 dark:text-amber-300'
                                }`}
                              >
                                {exp.superNoticeSubmitted ? '✓ Notice Ack.' : '⚠️ No Notice'}
                              </span>
                            )}
                          </div>
                          {exp.notes && <div className="text-xs text-gray-400 dark:text-gray-500 italic mt-0.5">{exp.notes}</div>}
                        </td>
                        <td className="px-4 py-3 text-right text-gray-600 dark:text-gray-400 whitespace-nowrap">
                          {formatCurrency(exp.totalAmount)}
                        </td>
                        <td className="px-4 py-3 text-center whitespace-nowrap">
                          <span
                            className={`inline-block px-2 py-0.5 rounded text-xs font-medium ${
                              exp.workUsePercent === 100
                                ? 'bg-green-100 dark:bg-green-950/80 text-green-800 dark:text-green-300'
                                : 'bg-amber-100 dark:bg-amber-950/80 text-amber-800 dark:text-amber-300'
                            }`}
                          >
                            {exp.workUsePercent}%
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right font-bold text-gray-900 dark:text-gray-100 whitespace-nowrap">
                          {formatCurrency(exp.claimableAmount)}
                        </td>
                        <td className="px-4 py-3 text-center whitespace-nowrap">
                          {exp.receiptDataUrl ? (
                            <button
                              type="button"
                              onClick={() =>
                                setViewingReceipt({
                                  name: exp.receiptName || 'Receipt',
                                  url: exp.receiptDataUrl!,
                                })
                              }
                              className="inline-flex items-center gap-1 text-xs text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 hover:underline"
                            >
                              <Paperclip className="w-3.5 h-3.5" />
                              <Eye className="w-3.5 h-3.5" />
                            </button>
                          ) : (
                            <span className="text-gray-300 dark:text-gray-600 text-xs">—</span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-center whitespace-nowrap">
                          <Badge variant="default" className="text-[11px] capitalize">
                            {exp.source}
                          </Badge>
                        </td>
                        <td className="px-4 py-3 text-center whitespace-nowrap">
                          <Button variant="ghost" size="sm" onClick={() => deleteExpense(exp.id)}>
                            <Trash2 className="w-4 h-4 text-red-500 hover:text-red-700" />
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Add Expense Modal Form */}
        <Modal
          isOpen={showForm}
          onClose={() => setShowForm(false)}
          title="Add Expense & Tax Deduction"
          size="lg"
        >
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <Select
                label="ATO Category"
                options={categoryOptions}
                value={selectedCategory}
                onChange={(e) => {
                  const cat = e.target.value as ExpenseCategory;
                  setSelectedCategory(cat);
                  setSelectedSubcategory(CATEGORY_TO_SUBCATEGORIES[cat][0]);
                }}
              />
              <Select
                label="Subcategory / Expense Type"
                options={subcategoryOptions}
                value={selectedSubcategory}
                onChange={(e) => setSelectedSubcategory(e.target.value as ExpenseSubcategory)}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <Input
                label="Date of Transaction"
                type="date"
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
                required
              />
              <Input
                label="Merchant / Supplier"
                placeholder="e.g., Officeworks, Apple, Telstra, Qantas"
                value={form.merchant}
                onChange={(e) => setForm({ ...form, merchant: e.target.value })}
              />
            </div>

            {/* Subcategory-Specific Calculators */}
            {selectedSubcategory === 'laundry' && (
              <div className="p-4 bg-sky-50 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-800/50 rounded-lg space-y-3">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-semibold text-sky-900 dark:text-sky-200">🧺 ATO Laundry Special Calculation</p>
                  <span className="text-xs text-sky-700 dark:text-sky-300 bg-sky-100 dark:bg-sky-900/60 px-2 py-0.5 rounded">
                    $1.00 uniform / $0.50 mixed
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-4 items-center">
                  <Input
                    label="Number of Laundry Loads"
                    type="number"
                    min="1"
                    placeholder="e.g. 52"
                    value={form.laundryLoads}
                    onChange={(e) => setForm({ ...form, laundryLoads: e.target.value })}
                    required
                  />
                  <div className="pt-5">
                    <Toggle
                      label="Mixed Laundry Load?"
                      checked={form.laundryMixed}
                      onChange={(v) => setForm({ ...form, laundryMixed: v })}
                      description={form.laundryMixed ? '$0.50/load (mixed clothing)' : '$1.00/load (uniform only)'}
                    />
                  </div>
                </div>
                {laundryCalc && (
                  <div className="space-y-2 pt-1 border-t border-sky-200 dark:border-sky-800/50">
                    <div className="flex justify-between items-center text-sm font-medium text-sky-950 dark:text-sky-100">
                      <span>Total Laundry Claim:</span>
                      <span className="text-base text-blue-700 dark:text-blue-300 font-bold">{formatCurrency(laundryCalc.totalCost)}</span>
                    </div>
                    {laundryCalc.requiresRecords ? (
                      <div className="flex items-start gap-2 p-2.5 bg-amber-50 dark:bg-amber-950/60 border border-amber-200 dark:border-amber-800/50 rounded text-amber-800 dark:text-amber-200 text-xs">
                        <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" />
                        <div>
                          <strong>Warning: Laundry claim exceeds $150 threshold.</strong>
                          <p className="mt-0.5">
                            Under ATO rules, claims above $150 require diary records and evidence of washing frequency.
                          </p>
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-center gap-1.5 text-xs text-emerald-700 dark:text-emerald-400">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Under the $150 threshold — standard formula claim allowed without laundry receipts.</span>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {selectedSubcategory === 'home-office-fixed' && (
              <div className="p-4 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/50 rounded-lg space-y-3">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-semibold text-emerald-900 dark:text-emerald-200">🏠 Home Office — Fixed Rate Method</p>
                  <span className="text-xs text-emerald-700 dark:text-emerald-300 bg-emerald-100 dark:bg-emerald-900/60 px-2 py-0.5 rounded">
                    ATO rate: $0.67/hr
                  </span>
                </div>
                <Input
                  label="Total WFH Hours Worked"
                  type="number"
                  step="0.5"
                  min="1"
                  placeholder="e.g. 450"
                  value={form.wfhHours}
                  onChange={(e) => setForm({ ...form, wfhHours: e.target.value })}
                  helperText="Covers electricity, gas, phone, internet, stationery, and consumables."
                  required
                />
                {homeOfficeCalc && (
                  <div className="flex justify-between items-center text-sm font-medium text-emerald-950 dark:text-emerald-100 pt-1 border-t border-emerald-200 dark:border-emerald-800/50">
                    <span>Deduction:</span>
                    <span className="text-base text-emerald-700 dark:text-emerald-300 font-bold">
                      {formatCurrency(homeOfficeCalc.totalAmount)}
                    </span>
                  </div>
                )}
              </div>
            )}

            {selectedSubcategory === 'home-office-actual' && (
              <div className="p-4 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/50 rounded-lg space-y-3">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-semibold text-emerald-900 dark:text-emerald-200">🏠 Home Office — Actual Cost Method</p>
                  <span className="text-xs text-emerald-700 dark:text-emerald-300 bg-emerald-100 dark:bg-emerald-900/60 px-2 py-0.5 rounded">
                    Apportioned Bills
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <Input
                    label="Actual Bill / Expense ($)"
                    type="number"
                    step="0.01"
                    min="0"
                    placeholder="e.g. 120.00"
                    value={form.totalAmount}
                    onChange={(e) => setForm({ ...form, totalAmount: e.target.value })}
                    required
                  />
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Work Usage (%): {form.workPercent}%
                    </label>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={form.workPercent}
                      onChange={(e) => setForm({ ...form, workPercent: parseInt(e.target.value, 10) })}
                      className="w-full accent-blue-600 cursor-pointer"
                    />
                  </div>
                </div>
                {homeOfficeCalc && (
                  <div className="flex justify-between items-center text-sm font-medium text-emerald-950 dark:text-emerald-100 pt-1 border-t border-emerald-200 dark:border-emerald-800/50">
                    <span>Claimable portion:</span>
                    <span className="text-base text-emerald-700 dark:text-emerald-300 font-bold">
                      {formatCurrency(homeOfficeCalc.totalAmount)}
                    </span>
                  </div>
                )}
              </div>
            )}

            {selectedSubcategory === 'low-cost-asset' && (
              <div className="p-3 bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800/50 rounded-lg text-xs text-indigo-900 dark:text-indigo-200 flex items-start gap-2">
                <Info className="w-4 h-4 text-indigo-600 dark:text-indigo-400 flex-shrink-0 mt-0.5" />
                <div>
                  <strong>Low-Cost Assets (≤ $300):</strong> Items costing $300 or less qualify for an immediate
                  write-off in the year of purchase multiplied by your work-use percentage.
                </div>
              </div>
            )}

            {/* D12 Super Notice of Intent Checkbox */}
            {selectedCategory === 'D12' && (
              <div className="p-4 bg-purple-50 dark:bg-purple-950/40 border border-purple-200 dark:border-purple-800/50 rounded-lg space-y-2">
                <p className="text-sm font-semibold text-purple-900 dark:text-purple-200">
                  📋 D12 Personal Superannuation Contribution Compliance
                </p>
                <label className="flex items-start gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.superNoticeSubmitted}
                    onChange={(e) => setForm({ ...form, superNoticeSubmitted: e.target.checked })}
                    className="rounded border-gray-300 dark:border-gray-600 text-purple-600 focus:ring-purple-500 mt-0.5"
                  />
                  <span className="text-xs text-purple-950 dark:text-purple-200 font-medium">
                    I confirm that a valid <em>Notice of Intent</em> to claim a tax deduction has been lodged with
                    and acknowledged by my superannuation fund.
                  </span>
                </label>
                {!form.superNoticeSubmitted && (
                  <p className="text-[11px] text-amber-700 dark:text-amber-400 flex items-center gap-1">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    The ATO requires fund acknowledgment before you submit your tax return.
                  </p>
                )}
              </div>
            )}

            {/* Standard Cost and Apportionment Slider */}
            {!['laundry', 'home-office-fixed', 'home-office-actual'].includes(selectedSubcategory) && (
              <div className="space-y-3 p-4 bg-gray-50 dark:bg-gray-800/60 border border-gray-200 dark:border-gray-700 rounded-lg">
                <div className="grid grid-cols-2 gap-4">
                  <Input
                    label="Total Expense Amount ($ AUD)"
                    type="number"
                    step="0.01"
                    min="0"
                    placeholder="0.00"
                    value={form.totalAmount}
                    onChange={(e) => setForm({ ...form, totalAmount: e.target.value })}
                    required
                  />
                  <Select
                    label="Payment Method"
                    options={sourceOptions}
                    value={form.source}
                    onChange={(e) => setForm({ ...form, source: e.target.value as PaymentSource })}
                  />
                </div>

                {/* Work-Related Percentage Slider & Input */}
                <div className="space-y-1.5 pt-1">
                  <div className="flex justify-between items-center text-sm font-medium text-gray-700 dark:text-gray-300">
                    <label htmlFor="work-percent-range">Work-Related Apportionment Percentage</label>
                    <div className="flex items-center gap-1">
                      <input
                        type="number"
                        min="0"
                        max="100"
                        value={form.workUsePercent}
                        onChange={(e) =>
                          setForm({
                            ...form,
                            workUsePercent: Math.max(0, Math.min(100, parseInt(e.target.value, 10) || 0)),
                          })
                        }
                        className="w-16 px-2 py-0.5 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 rounded text-right text-sm font-semibold"
                      />
                      <span className="text-gray-500 dark:text-gray-400 font-semibold">%</span>
                    </div>
                  </div>
                  <input
                    id="work-percent-range"
                    type="range"
                    min="0"
                    max="100"
                    value={form.workUsePercent}
                    onChange={(e) =>
                      setForm({ ...form, workUsePercent: parseInt(e.target.value, 10) || 0 })
                    }
                    className="w-full accent-blue-600 cursor-pointer"
                  />
                  <div className="flex justify-between text-[11px] text-gray-500 dark:text-gray-400">
                    <span>0% (Private)</span>
                    <span>50% (Shared)</span>
                    <span>100% (100% Work Use)</span>
                  </div>
                </div>

                {/* Apportionment Visual Calculation */}
                <div className="flex items-center justify-between p-2.5 bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800/50 rounded text-xs">
                  <span className="text-blue-900 dark:text-blue-200 font-medium">
                    Claimable Calculation: {formatCurrency(parseFloat(form.totalAmount) || 0)} ×{' '}
                    {form.workUsePercent}%
                  </span>
                  <span className="text-sm font-bold text-blue-700 dark:text-blue-300">
                    = {formatCurrency(currentClaimable)}
                  </span>
                </div>
              </div>
            )}

            <Input
              label="Description / Purpose"
              placeholder="e.g. Work laptop bag, Client meeting transport, Industry subscription"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              required
            />

            <Input
              label="Additional Notes / Logbook Reference"
              placeholder="e.g. Logbook page 4, Course code INFO101, FHSS savings"
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
            />

            {/* Receipt Upload & Preview */}
            <div className="space-y-2 pt-1 border-t border-gray-200 dark:border-gray-700">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Receipt Attachment (Stored Locally)</label>
              <div className="flex items-center gap-3">
                <input
                  type="file"
                  ref={fileInputRef}
                  accept="image/*,.pdf"
                  onChange={handleFileUpload}
                  className="hidden"
                  id="receipt-file-input"
                />
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => fileInputRef.current?.click()}
                  className="flex items-center gap-1.5"
                >
                  <Upload className="w-4 h-4 text-gray-600 dark:text-gray-300" />
                  {form.receiptDataUrl ? 'Change Receipt' : 'Upload Receipt / Invoice'}
                </Button>
                {form.receiptName && (
                  <div className="flex items-center gap-2 px-3 py-1 bg-gray-100 dark:bg-gray-800 rounded text-xs text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-gray-700">
                    <FileText className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                    <span className="max-w-[180px] truncate">{form.receiptName}</span>
                    <button
                      type="button"
                      onClick={handleRemoveReceipt}
                      className="text-gray-400 hover:text-red-500 dark:hover:text-red-400"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>

              {/* Thumbnail preview */}
              {form.receiptDataUrl && form.receiptDataUrl.startsWith('data:image') && (
                <div className="relative inline-block mt-2">
                  <img
                    src={form.receiptDataUrl}
                    alt="Receipt thumbnail"
                    className="w-24 h-24 object-cover rounded-lg border border-gray-300 dark:border-gray-700 shadow-sm"
                  />
                  <span className="absolute bottom-1 right-1 bg-black/60 text-white text-[10px] px-1 rounded">
                    Preview
                  </span>
                </div>
              )}
            </div>

            <div className="flex justify-end gap-3 pt-3 border-t border-gray-200 dark:border-gray-700">
              <Button type="button" variant="secondary" onClick={() => setShowForm(false)}>
                Cancel
              </Button>
              <Button type="submit">Log Deduction</Button>
            </div>
          </form>
        </Modal>

        {/* Full Receipt Viewer Modal */}
        <Modal
          isOpen={!!viewingReceipt}
          onClose={() => setViewingReceipt(null)}
          title={viewingReceipt?.name || 'Receipt Document'}
          size="lg"
        >
          <div className="space-y-4">
            {viewingReceipt?.url.startsWith('data:image') ? (
              <div className="flex justify-center bg-gray-900 rounded-lg p-2 max-h-[70vh] overflow-auto">
                <img
                  src={viewingReceipt.url}
                  alt={viewingReceipt.name}
                  className="max-w-full h-auto object-contain rounded"
                />
              </div>
            ) : (
              <div className="p-8 text-center bg-gray-50 dark:bg-gray-800 rounded-lg space-y-3">
                <FileText className="w-12 h-12 text-blue-600 dark:text-blue-400 mx-auto" />
                <p className="font-semibold text-gray-800 dark:text-gray-200">{viewingReceipt?.name}</p>
                <p className="text-xs text-gray-500 dark:text-gray-400">Document attached (PDF or binary format).</p>
                <a
                  href={viewingReceipt?.url}
                  download={viewingReceipt?.name}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700"
                >
                  Download / Open Document
                </a>
              </div>
            )}
            <div className="flex justify-end">
              <Button variant="secondary" onClick={() => setViewingReceipt(null)}>
                Close
              </Button>
            </div>
          </div>
        </Modal>
      </div>
    </div>
  );
}
