import React, { useState } from 'react';
import { Calculator, AlertCircle, CheckCircle2, FileDown, Package, PlusCircle } from 'lucide-react';
import { PERISHABLE_CATEGORIES, FORECAST_SERIES_BY_CATEGORY } from '../../data/forecastData';
import { usePrototype } from '../../context/PrototypeContext';

export function ReorderView() {
  const { showToast, products, updateProduct } = usePrototype();
  const [subTab, setSubTab] = useState('rop'); // 'rop' | 'catalogue'
  const [leadTimes, setLeadTimes] = useState({
    PRODUCE: 1,
    DAIRY: 2,
    MEATS: 1,
    POULTRY: 2,
    'BREAD/BAKERY': 1,
  });

  const rows = PERISHABLE_CATEGORIES.map((cat) => {
    const series = FORECAST_SERIES_BY_CATEGORY[cat.id];
    const avgDailyForecast = Math.round(series.reduce((a, b) => a + b.weatherLgb, 0) / series.length);
    const avgStd = Math.round(series.reduce((a, b) => a + b.errorStd, 0) / series.length);
    const leadDays = leadTimes[cat.id] || cat.leadTimeDays;
    const safetyStock = Math.round(cat.safetyFactor * avgStd * Math.sqrt(leadDays));
    const reorderPoint = avgDailyForecast * leadDays + safetyStock;
    const suggestedQty = Math.max(0, reorderPoint - cat.currentStock);
    const status = suggestedQty > 50 ? 'Order Needed' : suggestedQty > 0 ? 'Monitor' : 'Healthy';
    return { ...cat, avgDailyForecast, leadDays, safetyStock, reorderPoint, suggestedQty, status };
  });

  return (
    <div className="space-y-6">
      {/* Sub-tab Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 shadow-2xs">
          <button
            onClick={() => setSubTab('rop')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-bold cursor-pointer ${
              subTab === 'rop' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Calculator className="h-3.5 w-3.5" /> Reorder Point Calculator (FR-4.3)
          </button>
          <button
            onClick={() => setSubTab('catalogue')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-bold cursor-pointer ${
              subTab === 'catalogue' ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Package className="h-3.5 w-3.5" /> Live Catalogue & Stock ({products.length} SKUs)
          </button>
        </div>
      </div>

      {subTab === 'rop' ? (
        <>
          <div className="rounded-2xl border border-slate-200 bg-slate-900 p-5 text-white shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-300">
                  <Calculator className="h-4 w-4" /> Transparent Reorder Point Formula (FR-4.3)
                </div>
                <div className="font-mono-num text-sm font-bold text-white sm:text-base">
                  Reorder Point = (Forecast Daily Demand × Supplier Lead Time) + Safety Stock
                </div>
                <p className="text-xs text-slate-300">
                  Safety stock derives from validation forecast error standard deviation. Adjust supplier lead time below to recalculate live.
                </p>
              </div>
              <button
                onClick={() =>
                  showToast('Exported on-screen PO suggestion preview (auto-ordering to suppliers is out of scope)', 'neutral')
                }
                className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-xs font-bold text-slate-900 hover:bg-slate-100 cursor-pointer"
              >
                <FileDown className="h-4 w-4" /> Preview Suggestion Sheet
              </button>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
            <div className="mb-4">
              <h3 className="font-display text-base font-extrabold text-slate-900">
                Perishable Reorder Suggestions (5 Categories)
              </h3>
              <p className="text-xs text-slate-500">
                On-screen decision support only — automated transmission to external suppliers is excluded per SRS 1.2.1
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-[10.5px] font-bold uppercase tracking-wider text-slate-500">
                    <th className="px-3 py-3">Perishable Category</th>
                    <th className="px-3 py-3 text-right">Forecast / Day</th>
                    <th className="px-3 py-3 text-center">Lead Time (Days)</th>
                    <th className="px-3 py-3 text-right">Safety Stock</th>
                    <th className="px-3 py-3 text-right">Reorder Point</th>
                    <th className="px-3 py-3 text-right">Current Stock</th>
                    <th className="px-3 py-3 text-right">Suggested Order</th>
                    <th className="px-3 py-3 text-center">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {rows.map((r) => (
                    <tr key={r.id} className="hover:bg-slate-50/70">
                      <td className="px-3 py-3">
                        <div className="font-bold text-slate-900">{r.label}</div>
                        <div className="font-mono-num text-[10px] text-slate-400">{r.id}</div>
                      </td>
                      <td className="px-3 py-3 text-right font-mono-num font-semibold">
                        {r.avgDailyForecast} {r.unit}
                      </td>
                      <td className="px-3 py-3 text-center">
                        <div className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-1.5 py-0.5">
                          <button
                            onClick={() => setLeadTimes((prev) => ({ ...prev, [r.id]: Math.max(1, prev[r.id] - 1) }))}
                            className="px-1.5 font-bold text-slate-600 hover:text-slate-900 cursor-pointer"
                          >
                            −
                          </button>
                          <span className="w-6 text-center font-mono-num font-bold">{r.leadDays}d</span>
                          <button
                            onClick={() => setLeadTimes((prev) => ({ ...prev, [r.id]: Math.min(5, prev[r.id] + 1) }))}
                            className="px-1.5 font-bold text-slate-600 hover:text-slate-900 cursor-pointer"
                          >
                            +
                          </button>
                        </div>
                      </td>
                      <td className="px-3 py-3 text-right font-mono-num text-slate-600">
                        +{r.safetyStock} {r.unit}
                      </td>
                      <td className="px-3 py-3 text-right font-mono-num font-bold text-slate-900">
                        {r.reorderPoint} {r.unit}
                      </td>
                      <td className="px-3 py-3 text-right font-mono-num text-slate-700">
                        {r.currentStock} {r.unit}
                      </td>
                      <td className="px-3 py-3 text-right font-mono-num text-sm font-extrabold text-[#C8102E]">
                        {r.suggestedQty > 0 ? `+${r.suggestedQty} ${r.unit}` : '0'}
                      </td>
                      <td className="px-3 py-3 text-center">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10.5px] font-bold ${
                            r.status === 'Order Needed'
                              ? 'bg-red-100 text-red-800'
                              : r.status === 'Monitor'
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-emerald-100 text-emerald-800'
                          }`}
                        >
                          {r.status === 'Healthy' ? <CheckCircle2 className="h-3 w-3" /> : <AlertCircle className="h-3 w-3" />}
                          {r.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      ) : (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
          <div className="mb-4">
            <h3 className="font-display text-base font-extrabold text-slate-900">
              Master Catalogue & Live Stock Management
            </h3>
            <p className="text-xs text-slate-500">
              Restocking or editing unit prices here updates the Customer Web Portal & POS live (e.g. restock Jaffna Red Shallots!).
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-[10.5px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="px-3 py-2.5">Product</th>
                  <th className="px-3 py-2.5">Category</th>
                  <th className="px-3 py-2.5 text-right">Unit Price (Rs.)</th>
                  <th className="px-3 py-2.5 text-right">Stock On Hand</th>
                  <th className="px-3 py-2.5 text-center">Portal Status</th>
                  <th className="px-3 py-2.5 text-right">Quick Manager Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {products.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50/70">
                    <td className="px-3 py-2.5">
                      <div className="font-bold text-slate-900">{p.name}</div>
                      <div className="font-mono-num text-[10px] text-slate-400">
                        {p.barcode ? `EAN ${p.barcode}` : `PLU ${p.plu} • Loose`}
                      </div>
                    </td>
                    <td className="px-3 py-2.5 text-slate-600">{p.category}</td>
                    <td className="px-3 py-2.5 text-right font-mono-num font-bold text-slate-900">
                      Rs. {p.pricePerUnit} <span className="font-normal text-slate-400">/ {p.unitLabel}</span>
                    </td>
                    <td className="px-3 py-2.5 text-right font-mono-num font-bold">
                      {p.stockQty} {p.isLoose ? 'kg' : 'pcs'}
                    </td>
                    <td className="px-3 py-2.5 text-center">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                          p.stockStatus === 'in_stock'
                            ? 'bg-emerald-100 text-emerald-800'
                            : p.stockStatus === 'low_stock'
                              ? 'bg-amber-100 text-amber-900'
                              : 'bg-red-100 text-red-800'
                        }`}
                      >
                        {p.stockStatus === 'in_stock' ? 'In Stock' : p.stockStatus === 'low_stock' ? 'Low Stock' : 'Out of Stock'}
                      </span>
                    </td>
                    <td className="px-3 py-2.5 text-right">
                      <button
                        onClick={() => updateProduct(p.id, { stockQty: p.stockQty + 15 })}
                        className="inline-flex items-center gap-1 rounded-lg bg-emerald-700 px-2.5 py-1.5 text-[10.5px] font-bold text-white hover:bg-emerald-800 cursor-pointer"
                      >
                        <PlusCircle className="h-3 w-3" /> Restock +15
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
