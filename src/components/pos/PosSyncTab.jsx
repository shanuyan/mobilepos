import React, { useState } from 'react';
import { Database, RefreshCw, CheckCircle2, Clock, ShieldCheck, Eye, X } from 'lucide-react';
import { usePrototype } from '../../context/PrototypeContext';

export function PosSyncTab() {
  const { salesHistory, pendingSyncCount, isOffline, syncOfflineQueue } = usePrototype();
  const [viewSale, setViewSale] = useState(null);

  const shiftCash = salesHistory
    .filter((s) => !s.isVoided && s.paymentMethod === 'Cash')
    .reduce((a, b) => a + b.total, 0);
  const shiftQr = salesHistory
    .filter((s) => !s.isVoided && s.paymentMethod !== 'Cash')
    .reduce((a, b) => a + b.total, 0);

  return (
    <div className="relative flex h-full flex-col bg-[#FAF9F6]">
      <div className="border-b border-slate-200 bg-white p-3.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Database className="h-4 w-4 text-slate-700" />
            <h3 className="font-display text-xs font-extrabold text-slate-900">
              Offline SQLite Queue &amp; Shift History
            </h3>
          </div>
          <span className="font-mono-num text-[10px] font-bold text-slate-500">
            {salesHistory.length} / 5,000 cap
          </span>
        </div>

        {/* Mini Shift Summary */}
        <div className="mt-2.5 grid grid-cols-2 gap-1.5 rounded-xl bg-slate-50 p-2 text-[10.5px]">
          <div>
            <span className="block text-slate-400">Cash Collected</span>
            <span className="font-mono-num font-bold text-slate-900">Rs. {shiftCash.toLocaleString()}</span>
          </div>
          <div>
            <span className="block text-slate-400">Sim. LankaQR</span>
            <span className="font-mono-num font-bold text-emerald-700">Rs. {shiftQr.toLocaleString()}</span>
          </div>
        </div>

        <div className="mt-2.5 flex items-center justify-between gap-2">
          <div className="text-[11px]">
            <span className="font-bold text-slate-800">{pendingSyncCount} pending</span>
            <span className="text-slate-500"> • 0 duplicates</span>
          </div>
          <button
            onClick={syncOfflineQueue}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[11px] font-bold transition cursor-pointer ${
              isOffline ? 'bg-amber-100 text-amber-800' : 'bg-slate-900 text-white hover:bg-slate-800'
            }`}
          >
            <RefreshCw className="h-3 w-3" />
            Sync Now
          </button>
        </div>
      </div>

      <div className="mx-3 mt-2.5 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50/70 px-3 py-2 text-[10px] text-emerald-900">
        <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-700" />
        <span>
          UUIDv4 <code className="font-mono-num font-bold">idempotency_key</code> prevents duplicate sync inserts. Tap any bill to re-view receipt.
        </span>
      </div>

      <div className="flex-1 space-y-2 overflow-y-auto p-3 thin-scroll">
        {salesHistory.map((sale) => {
          const isSynced = sale.syncStatus === 'Synced';
          return (
            <button
              key={sale.id}
              onClick={() => setViewSale(sale)}
              className="w-full rounded-xl border border-slate-200 bg-white p-2.5 text-left transition hover:border-slate-400 cursor-pointer"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <span className={`font-mono-num text-xs font-extrabold ${sale.isVoided ? 'line-through text-slate-400' : 'text-slate-900'}`}>
                    {sale.id}
                  </span>
                  <span className="text-[10px] text-slate-400">• {sale.timestamp}</span>
                </div>
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[9.5px] font-bold ${
                    isSynced ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                  }`}
                >
                  {isSynced ? <CheckCircle2 className="h-2.5 w-2.5" /> : <Clock className="h-2.5 w-2.5" />}
                  {sale.syncStatus}
                </span>
              </div>
              <div className="mt-1 flex items-center justify-between text-[10px] text-slate-500">
                <span className="font-mono-num">{sale.idempotencyKey}</span>
                <span className="font-mono-num font-bold text-slate-900">Rs. {sale.total.toLocaleString()}</span>
              </div>
              <div className="mt-1 flex items-center justify-between text-[10px] text-slate-400">
                <span>{sale.cashier} • {sale.lines.length} item(s)</span>
                <span className="inline-flex items-center gap-0.5 font-semibold text-slate-600">
                  <Eye className="h-2.5 w-2.5" /> View Receipt
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {viewSale && (
        <div className="absolute inset-0 z-30 flex items-center justify-center bg-slate-950/70 p-3">
          <div className="max-h-[90%] w-full overflow-y-auto rounded-2xl bg-white p-4 shadow-2xl thin-scroll">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <span className="font-display text-xs font-extrabold text-slate-900">Receipt Copy • {viewSale.id}</span>
              <button onClick={() => setViewSale(null)} className="text-slate-400 cursor-pointer">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="my-2 rounded-lg bg-slate-50 p-2 font-mono-num text-[10px]">
              <div>Key: {viewSale.idempotencyKey}</div>
              <div>Status: {viewSale.syncStatus} • {viewSale.paymentMethod}</div>
            </div>
            <div className="space-y-1.5 border-y border-dashed border-slate-300 py-2 text-[11px]">
              {viewSale.lines.map((l, i) => (
                <div key={i} className="flex justify-between">
                  <div>
                    <div className="font-semibold text-slate-800">{l.name}</div>
                    <div className="text-[10px] text-slate-500">{l.meta}</div>
                  </div>
                  <span className="font-mono-num font-bold">Rs. {l.finalPrice}</span>
                </div>
              ))}
            </div>
            <div className="mt-2 flex justify-between text-xs font-extrabold text-slate-900">
              <span>Total Paid</span>
              <span className="font-mono-num">Rs. {viewSale.total.toLocaleString()}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
