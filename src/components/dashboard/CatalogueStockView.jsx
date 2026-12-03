import React, { useState } from 'react';
import { Package, Plus, Search, PlusCircle, Edit3, Check, X } from 'lucide-react';
import { usePrototype } from '../../context/PrototypeContext';

const CATS = ['All', 'Fresh Produce', 'Dairy & Eggs', 'Meat & Seafood', 'Bakery', 'Pantry'];

export function CatalogueStockView() {
  const { products, updateProduct, addNewProduct } = usePrototype();
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('All');
  const [editingPriceId, setEditingPriceId] = useState(null);
  const [priceDraft, setPriceDraft] = useState('');
  const [addOpen, setAddOpen] = useState(false);

  const [form, setForm] = useState({
    name: '',
    category: 'Fresh Produce',
    forecastFamily: 'PRODUCE',
    isLoose: true,
    unitLabel: 'per kg',
    pricePerUnit: 450,
    stockQty: 20,
    barcode: '',
    origin: 'Dambulla Farm',
  });

  const filtered = products.filter((p) => {
    const mSearch =
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      (p.barcode || '').includes(search) ||
      (p.plu || '').includes(search);
    if (!mSearch) return false;
    return catFilter === 'All' || p.category === catFilter;
  });

  const handleCreate = (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    addNewProduct(form);
    setAddOpen(false);
    setForm({
      name: '',
      category: 'Fresh Produce',
      forecastFamily: 'PRODUCE',
      isLoose: true,
      unitLabel: 'per kg',
      pricePerUnit: 450,
      stockQty: 20,
      barcode: '',
      origin: 'Dambulla Farm',
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-slate-900 p-2.5 text-amber-400">
            <Package className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-display text-lg font-extrabold text-slate-900">
              Product Catalogue &amp; Live Stock Management
            </h2>
            <p className="text-xs text-slate-500">
              Add new SKUs, edit unit prices, or restock shelves — updates reflect live in Cashier POS &amp; Customer Web Portal.
            </p>
          </div>
        </div>
        <button
          onClick={() => setAddOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#C8102E] px-4 py-2.5 text-xs font-bold text-white shadow-xs hover:bg-[#A60D26] cursor-pointer"
        >
          <Plus className="h-4 w-4" /> Add New Product
        </button>
      </div>

      {/* Filters & Table */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="relative w-full sm:w-72">
            <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name, EAN barcode, PLU..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-xs outline-none focus:border-slate-400 focus:bg-white"
            />
          </div>
          <div className="flex flex-wrap gap-1">
            {CATS.map((c) => (
              <button
                key={c}
                onClick={() => setCatFilter(c)}
                className={`rounded-lg px-2.5 py-1.5 text-[11px] font-bold cursor-pointer ${
                  catFilter === c ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-[10.5px] font-bold uppercase tracking-wider text-slate-500">
                <th className="px-3 py-2.5">Product / Code</th>
                <th className="px-3 py-2.5">Category</th>
                <th className="px-3 py-2.5 text-right">Unit Price (Rs.)</th>
                <th className="px-3 py-2.5 text-right">Stock On Hand</th>
                <th className="px-3 py-2.5 text-center">Status</th>
                <th className="px-3 py-2.5 text-right">Manager Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((p) => (
                <tr key={p.id} className="hover:bg-slate-50/70">
                  <td className="px-3 py-2.5">
                    <div className="font-bold text-slate-900">{p.name}</div>
                    <div className="font-mono-num text-[10px] text-slate-400">
                      {p.id} • {p.barcode ? `EAN ${p.barcode}` : `PLU ${p.plu} (Loose)`}
                    </div>
                  </td>
                  <td className="px-3 py-2.5 text-slate-600">
                    <div>{p.category}</div>
                    <div className="font-mono-num text-[10px] text-slate-400">{p.forecastFamily}</div>
                  </td>
                  <td className="px-3 py-2.5 text-right">
                    {editingPriceId === p.id ? (
                      <div className="inline-flex items-center gap-1">
                        <input
                          type="number"
                          value={priceDraft}
                          onChange={(e) => setPriceDraft(e.target.value)}
                          className="w-20 rounded border border-slate-300 px-1.5 py-1 font-mono-num text-xs font-bold"
                        />
                        <button
                          onClick={() => {
                            updateProduct(p.id, { pricePerUnit: Math.max(10, Number(priceDraft) || p.pricePerUnit) });
                            setEditingPriceId(null);
                          }}
                          className="rounded bg-emerald-700 p-1 text-white cursor-pointer"
                        >
                          <Check className="h-3 w-3" />
                        </button>
                        <button
                          onClick={() => setEditingPriceId(null)}
                          className="rounded bg-slate-200 p-1 text-slate-600 cursor-pointer"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </div>
                    ) : (
                      <div className="font-mono-num font-bold text-slate-900">
                        Rs. {p.pricePerUnit} <span className="font-normal text-slate-400">/ {p.unitLabel}</span>
                      </div>
                    )}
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
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        onClick={() => {
                          setEditingPriceId(p.id);
                          setPriceDraft(String(p.pricePerUnit));
                        }}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2 py-1 text-[10.5px] font-bold text-slate-700 hover:bg-slate-100 cursor-pointer"
                      >
                        <Edit3 className="h-3 w-3" /> Price
                      </button>
                      <button
                        onClick={() => updateProduct(p.id, { stockQty: p.stockQty + 15 })}
                        className="inline-flex items-center gap-1 rounded-lg bg-emerald-700 px-2.5 py-1 text-[10.5px] font-bold text-white hover:bg-emerald-800 cursor-pointer"
                      >
                        <PlusCircle className="h-3 w-3" /> +15 Stock
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add New Product Modal */}
      {addOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
          <form onSubmit={handleCreate} className="w-full max-w-md rounded-2xl bg-white p-5 shadow-2xl space-y-3.5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-display text-base font-extrabold text-slate-900">Add Product to Catalogue</h3>
              <button type="button" onClick={() => setAddOpen(false)} className="text-slate-400 cursor-pointer">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div>
              <label className="text-xs font-bold text-slate-700">Product Name</label>
              <input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g., Red Lady Papaya"
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-bold text-slate-700">Category</label>
                <select
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-2.5 py-2 text-xs"
                >
                  {CATS.filter((c) => c !== 'All').map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs font-bold text-slate-700">Forecast Family</label>
                <select
                  value={form.forecastFamily}
                  onChange={(e) => setForm({ ...form, forecastFamily: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-2.5 py-2 text-xs"
                >
                  {['PRODUCE', 'DAIRY', 'MEATS', 'POULTRY', 'BREAD/BAKERY'].map((f) => (
                    <option key={f} value={f}>{f}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-bold text-slate-700">Unit Price (Rs.)</label>
                <input
                  type="number"
                  required
                  value={form.pricePerUnit}
                  onChange={(e) => setForm({ ...form, pricePerUnit: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 font-mono-num text-xs"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-700">Opening Stock</label>
                <input
                  type="number"
                  required
                  value={form.stockQty}
                  onChange={(e) => setForm({ ...form, stockQty: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 font-mono-num text-xs"
                />
              </div>
            </div>
            <label className="flex items-center gap-2 text-xs font-semibold text-slate-700">
              <input
                type="checkbox"
                checked={form.isLoose}
                onChange={(e) => setForm({ ...form, isLoose: e.target.checked, unitLabel: e.target.checked ? 'per kg' : '1 pack' })}
                className="accent-slate-900"
              />
              Loose weighable produce (supports on-device AI freshness grading)
            </label>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setAddOpen(false)} className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-bold text-slate-700 cursor-pointer">
                Cancel
              </button>
              <button type="submit" className="rounded-xl bg-[#C8102E] px-4 py-2 text-xs font-bold text-white cursor-pointer">
                Save Product Live
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
