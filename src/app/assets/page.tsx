'use client';

import React, { useState, useMemo } from 'react';
import { Header } from '@/components/layout/Header';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Modal } from '@/components/ui/Modal';
import { Badge } from '@/components/ui/Badge';
import { useFY } from '@/hooks/useFY';
import { useAssets } from '@/hooks/useDB';
import { formatCurrency } from '@/lib/tax-engine';
import { getFYLabel } from '@/lib/fy-utils';
import { calculateAssetDepreciation, calculateDepreciationSchedule, calculateLifetimeSchedule } from '@/lib/depreciation';
import type { DepreciationMethod, AssetDepreciationYear } from '@/types';
import { Plus, Trash2, ChevronDown, ChevronUp } from 'lucide-react';

export default function AssetsPage() {
  const { currentFY } = useFY();
  const { assets, addAsset, deleteAsset, loading } = useAssets(currentFY);
  const [showForm, setShowForm] = useState(false);
  const [expandedAsset, setExpandedAsset] = useState<string | null>(null);
  const [form, setForm] = useState({
    purchaseDate: '2025-06-01',
    cost: '',
    effectiveLifeYears: '',
    method: 'diminishing' as DepreciationMethod,
    workUsePercent: '100',
    description: '',
    notes: '',
  });

  // Calculate depreciation for each asset in current FY
  const depreciationData = useMemo(() => {
    const data: Map<string, AssetDepreciationYear> = new Map();
    assets.forEach(asset => {
      const schedule = calculateDepreciationSchedule(asset, currentFY);
      const currentYear = schedule.find(s => s.financialYear === currentFY);
      if (currentYear) data.set(asset.id, currentYear);
    });
    return data;
  }, [assets, currentFY]);

  const totalClaimable = Array.from(depreciationData.values()).reduce((s, d) => s + d.claimableAmount, 0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await addAsset({
      purchaseDate: form.purchaseDate,
      cost: parseFloat(form.cost) || 0,
      effectiveLifeYears: parseFloat(form.effectiveLifeYears) || 1,
      method: form.method,
      workUsePercent: parseFloat(form.workUsePercent) || 100,
      description: form.description,
      notes: form.notes,
    });
    setForm({ purchaseDate: '2025-06-01', cost: '', effectiveLifeYears: '', method: 'diminishing', workUsePercent: '100', description: '', notes: '' });
    setShowForm(false);
  };

  return (
    <div>
      <Header title="Asset Depreciation" subtitle={`Manage depreciating assets for ${getFYLabel(currentFY)}`} />
      <div className="p-8 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <CardContent className="py-4">
              <p className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider">Total Assets</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-gray-100 mt-1">{assets.length}</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="py-4">
              <p className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider">Total Original Cost</p>
              <p className="text-2xl font-bold text-blue-600 dark:text-blue-400 mt-1">{formatCurrency(assets.reduce((s, a) => s + a.cost, 0))}</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="py-4">
              <p className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider">Total Claimable This FY</p>
              <p className="text-2xl font-bold text-green-600 dark:text-green-400 mt-1">{formatCurrency(totalClaimable)}</p>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Depreciating Assets (&gt;$300)</CardTitle>
            <Button onClick={() => setShowForm(true)} size="sm">
              <Plus className="w-4 h-4" /> Add Asset
            </Button>
          </CardHeader>
          <CardContent className="p-0">
            {loading ? (
              <div className="p-8 text-center text-gray-400 dark:text-gray-500">Loading...</div>
            ) : assets.length === 0 ? (
              <div className="p-8 text-center text-gray-400 dark:text-gray-500">
                No depreciating assets. Add assets costing more than $300 to track their decline in value.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50 dark:bg-gray-800/80 text-gray-500 dark:text-gray-400">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-medium uppercase">Asset</th>
                      <th className="px-4 py-3 text-left text-xs font-medium uppercase">Purchase</th>
                      <th className="px-4 py-3 text-right text-xs font-medium uppercase">Cost</th>
                      <th className="px-4 py-3 text-center text-xs font-medium uppercase">Method</th>
                      <th className="px-4 py-3 text-right text-xs font-medium uppercase">Opening WDV</th>
                      <th className="px-4 py-3 text-center text-xs font-medium uppercase">Days Held</th>
                      <th className="px-4 py-3 text-right text-xs font-medium uppercase">Decline</th>
                      <th className="px-4 py-3 text-right text-xs font-medium uppercase">Closing WDV</th>
                      <th className="px-4 py-3 text-right text-xs font-medium uppercase">Claimable</th>
                      <th className="px-4 py-3 text-center text-xs font-medium uppercase">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                    {assets.map((asset) => {
                      const dep = depreciationData.get(asset.id);
                      return (
                        <React.Fragment key={asset.id}>
                          <tr className="hover:bg-gray-50 dark:hover:bg-gray-800/50 cursor-pointer transition-colors" onClick={() => setExpandedAsset(expandedAsset === asset.id ? null : asset.id)}>
                            <td className="px-4 py-3">
                              <div className="flex items-center gap-2">
                                {expandedAsset === asset.id ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
                                <span className="font-medium text-gray-900 dark:text-gray-100">{asset.description}</span>
                              </div>
                            </td>
                            <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{new Date(asset.purchaseDate).toLocaleDateString('en-AU')}</td>
                            <td className="px-4 py-3 text-right text-gray-600 dark:text-gray-400">{formatCurrency(asset.cost)}</td>
                            <td className="px-4 py-3 text-center">
                              <Badge variant={asset.method === 'diminishing' ? 'info' : 'default'}>
                                {asset.method === 'diminishing' ? 'DV' : 'PC'}
                              </Badge>
                            </td>
                            <td className="px-4 py-3 text-right text-gray-700 dark:text-gray-300">{dep ? formatCurrency(dep.openingWDV) : '-'}</td>
                            <td className="px-4 py-3 text-center text-gray-700 dark:text-gray-300">{dep?.daysHeld || 0}</td>
                            <td className="px-4 py-3 text-right text-amber-600 dark:text-amber-400">{dep ? formatCurrency(dep.declineInValue) : '-'}</td>
                            <td className="px-4 py-3 text-right text-gray-700 dark:text-gray-300">{dep ? formatCurrency(dep.closingWDV) : '-'}</td>
                            <td className="px-4 py-3 text-right font-medium text-green-700 dark:text-green-400">{dep ? formatCurrency(dep.claimableAmount) : '-'}</td>
                            <td className="px-4 py-3 text-center">
                              <Button variant="ghost" size="sm" onClick={(e) => { e.stopPropagation(); deleteAsset(asset.id); }}>
                                <Trash2 className="w-4 h-4 text-red-500 hover:text-red-700" />
                              </Button>
                            </td>
                          </tr>
                          {expandedAsset === asset.id && (
                            <tr>
                              <td colSpan={10} className="px-8 py-5 bg-slate-50 dark:bg-gray-950/70 border-y border-slate-200 dark:border-gray-800">
                                <div className="space-y-3">
                                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-gray-700 dark:text-gray-300">
                                    <div className="flex items-center gap-4">
                                      <span><strong>Effective Life:</strong> {asset.effectiveLifeYears} yrs</span>
                                      <span><strong>Work-Use:</strong> {asset.workUsePercent}%</span>
                                      <span>
                                        <strong>Formula:</strong>{' '}
                                        {asset.method === 'diminishing'
                                          ? `Base Value × (Days ÷ 365) × (200% ÷ ${asset.effectiveLifeYears} yrs)`
                                          : `Cost × (Days ÷ 365) × (100% ÷ ${asset.effectiveLifeYears} yrs)`}
                                      </span>
                                    </div>
                                    {asset.notes && <span className="text-gray-500 dark:text-gray-400 italic">"{asset.notes}"</span>}
                                  </div>

                                  <div className="rounded-lg border border-slate-200 dark:border-gray-700 bg-white dark:bg-gray-850 dark:bg-gray-900 overflow-hidden">
                                    <div className="px-4 py-2 bg-slate-100 dark:bg-gray-800 border-b border-slate-200 dark:border-gray-700 text-xs font-semibold text-slate-700 dark:text-slate-200">
                                      Multi-Year Depreciation Schedule & Forecast
                                    </div>
                                    <table className="w-full text-xs">
                                      <thead className="bg-slate-50 dark:bg-gray-800/80 text-slate-600 dark:text-slate-400 border-b border-slate-200 dark:border-gray-700">
                                        <tr>
                                          <th className="px-3 py-2 text-left">Financial Year</th>
                                          <th className="px-3 py-2 text-right">Opening WDV</th>
                                          <th className="px-3 py-2 text-center">Days Held</th>
                                          <th className="px-3 py-2 text-right">Decline in Value</th>
                                          <th className="px-3 py-2 text-right font-medium">Claimable ({asset.workUsePercent}%)</th>
                                          <th className="px-3 py-2 text-right">Closing WDV (Carried Forward)</th>
                                        </tr>
                                      </thead>
                                      <tbody className="divide-y divide-slate-100 dark:divide-gray-800">
                                        {calculateLifetimeSchedule(asset).map((sch) => {
                                          const isCurrent = sch.financialYear === currentFY;
                                          return (
                                            <tr
                                              key={sch.financialYear}
                                              className={isCurrent ? 'bg-blue-50/70 dark:bg-blue-950/50 font-semibold' : 'hover:bg-slate-50 dark:hover:bg-gray-800/50'}
                                            >
                                              <td className="px-3 py-2 flex items-center gap-1.5 text-gray-900 dark:text-gray-100">
                                                <span>{getFYLabel(sch.financialYear)}</span>
                                                {isCurrent && (
                                                  <span className="px-1.5 py-0.2 rounded text-[10px] bg-blue-600 text-white font-bold">
                                                    Current
                                                  </span>
                                                )}
                                              </td>
                                              <td className="px-3 py-2 text-right text-gray-700 dark:text-gray-300">{formatCurrency(sch.openingWDV)}</td>
                                              <td className="px-3 py-2 text-center text-gray-700 dark:text-gray-300">{sch.daysHeld}</td>
                                              <td className="px-3 py-2 text-right text-amber-700 dark:text-amber-400">{formatCurrency(sch.declineInValue)}</td>
                                              <td className="px-3 py-2 text-right text-emerald-700 dark:text-emerald-400 font-bold">{formatCurrency(sch.claimableAmount)}</td>
                                              <td className="px-3 py-2 text-right text-gray-700 dark:text-gray-300">{formatCurrency(sch.closingWDV)}</td>
                                            </tr>
                                          );
                                        })}
                                      </tbody>
                                    </table>
                                  </div>
                                </div>
                              </td>
                            </tr>
                          )}
                        </React.Fragment>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Add Asset Modal */}
        <Modal isOpen={showForm} onClose={() => setShowForm(false)} title="Add Depreciating Asset" size="lg">
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input label="Asset Description" placeholder='e.g., MacBook Pro 16"' value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} required />
            <div className="grid grid-cols-2 gap-4">
              <Input label="Purchase Date" type="date" value={form.purchaseDate} onChange={(e) => setForm({ ...form, purchaseDate: e.target.value })} required />
              <Input label="Cost ($)" type="number" step="0.01" min="300.01" placeholder="e.g., 2499.00" value={form.cost} onChange={(e) => setForm({ ...form, cost: e.target.value })} required helperText="Must be > $300" />
            </div>
            <div className="grid grid-cols-3 gap-4">
              <Input label="Effective Life (years)" type="number" step="0.5" min="0.5" placeholder="e.g., 4" value={form.effectiveLifeYears} onChange={(e) => setForm({ ...form, effectiveLifeYears: e.target.value })} required />
              <Select label="Method" options={[{ value: 'diminishing', label: 'Diminishing Value' }, { value: 'primeCost', label: 'Prime Cost' }]} value={form.method} onChange={(e) => setForm({ ...form, method: e.target.value as DepreciationMethod })} />
              <Input label="Work-Use %" type="number" min="0" max="100" value={form.workUsePercent} onChange={(e) => setForm({ ...form, workUsePercent: e.target.value })} />
            </div>
            <Input label="Notes" placeholder="Additional info..." value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
            <div className="flex justify-end gap-3 pt-2">
              <Button type="button" variant="secondary" onClick={() => setShowForm(false)}>Cancel</Button>
              <Button type="submit">Add Asset</Button>
            </div>
          </form>
        </Modal>
      </div>
    </div>
  );
}
