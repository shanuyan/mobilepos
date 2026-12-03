import React, { useState } from 'react';
import { Receipt, ShoppingBag, CheckCircle2, Clock, ShieldCheck, Eye, X, PackageCheck } from 'lucide-react';
import { usePrototype } from '../../context/PrototypeContext';

export function SalesOrdersView() {
  const { salesHistory, onlineOrders, voidCompletedSale, updateOrderStatus, pendingSyncCount } = usePrototype();
  const [selectedSale, setSelectedSale] = useState(null);

  return (
    <div className="space-y-6">
      {/* POS Sales Ledger & Manager Void Control */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="rounded-xl bg-slate-900 p-2 text-amber-400">
              <Receipt className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-display text-base font-extrabold text-slate-900">
                POS Sales Ledger &amp; Manager Void Approvals (FR-1 / RQ3)
              </h3>
              <p className="text-xs text-slate-500">
                Inspect counter bills, verify UUIDv4 idempotency keys, view receipts, or void sales ({pendingSyncCount} pending local SQLite)
              </p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-800">
            <ShieldCheck className="h-4 w-4" /> 50/50 Sync Cycles • 0 Duplicates
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-[10.5px] font-bold uppercase tracking-wider text-slate-500">
                <th className="px-3 py-2.5">Bill ID / Time</th>
                <th className="px-3 py-2.5">Idempotency Key (UNIQUE)</th>
                <th className="px-3 py-2.5">Cashier</th>
                <th className="px-3 py-2.5 text-right">Grade B Saved</th>
                <th className="px-3 py-2.5 text-right">Total</th>
                <th className="px-3 py-2.5 text-center">Sync Status</th>
                <th className="px-3 py-2.5 text-right">Manager Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {salesHistory.map((s) => (
                <tr key={s.id} className={s.isVoided ? 'bg-red-50/40 opacity-75' : 'hover:bg-slate-50/70'}>
                  <td className="px-3 py-2.5">
                    <div className="flex items-center gap-1.5">
                      <span className={`font-mono-num font-bold ${s.isVoided ? 'line-through text-slate-400' : 'text-slate-900'}`}>
                        {s.id}
                      </span>
                      {s.isVoided && (
                        <span className="rounded bg-red-100 px-1.5 py-0.5 text-[9px] font-bold text-red-800">VOID</span>
                      )}
                    </div>
                    <div className="text-[10px] text-slate-400">{s.timestamp} • {s.paymentMethod}</div>
                  </td>
                  <td className="px-3 py-2.5 font-mono-num text-[11px] text-slate-600">{s.idempotencyKey}</td>
                  <td className="px-3 py-2.5 font-medium text-slate-700">{s.cashier}</td>
                  <td className="px-3 py-2.5 text-right font-mono-num text-amber-700">
                    {s.markdownTotal > 0 ? `− Rs. ${s.markdownTotal}` : '—'}
                  </td>
                  <td className="px-3 py-2.5 text-right font-mono-num font-bold text-slate-900">
                    Rs. {s.total.toLocaleString()}
                  </td>
                  <td className="px-3 py-2.5 text-center">
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        s.syncStatus === 'Synced' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-900'
                      }`}
                    >
                      {s.syncStatus === 'Synced' ? <CheckCircle2 className="h-3 w-3" /> : <Clock className="h-3 w-3" />}
                      {s.syncStatus}
                    </span>
                  </td>
                  <td className="px-3 py-2.5 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        onClick={() => setSelectedSale(s)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2 py-1 text-[10.5px] font-bold text-slate-700 hover:bg-slate-100 cursor-pointer"
                      >
                        <Eye className="h-3 w-3" /> Receipt
                      </button>
                      <button
                        onClick={() => voidCompletedSale(s.id)}
                        className={`rounded-lg px-2.5 py-1 text-[10.5px] font-bold cursor-pointer ${
                          s.isVoided
                            ? 'bg-slate-200 text-slate-700'
                            : 'bg-red-50 text-red-700 ring-1 ring-red-200 hover:bg-red-100'
                        }`}
                      >
                        {s.isVoided ? 'Restore' : 'Void Sale'}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Customer Web Portal Online Orders Oversight (FR-5) */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
        <div className="mb-4 flex items-center gap-2.5">
          <div className="rounded-xl bg-emerald-100 p-2 text-emerald-800">
            <ShoppingBag className="h-5 w-5" />
          </div>
          <div>
            <h3 className="font-display text-base font-extrabold text-slate-900">
              Online Customer Orders Monitor (FR-5)
            </h3>
            <p className="text-xs text-slate-500">
              Track customer web orders flowing to counter cashiers — managers can intervene and approve directly
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-[10.5px] font-bold uppercase tracking-wider text-slate-500">
                <th className="px-3 py-2.5">Order ID</th>
                <th className="px-3 py-2.5">Customer &amp; Address</th>
                <th className="px-3 py-2.5">Items</th>
                <th className="px-3 py-2.5">Payment</th>
                <th className="px-3 py-2.5 text-right">Total</th>
                <th className="px-3 py-2.5 text-center">Status</th>
                <th className="px-3 py-2.5 text-right">Manager Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {onlineOrders.map((o) => (
                <tr key={o.id} className="hover:bg-slate-50/70">
                  <td className="px-3 py-2.5">
                    <div className="font-mono-num font-bold text-slate-900">{o.id}</div>
                    <div className="text-[10px] text-slate-400">{o.placedAt}</div>
                  </td>
                  <td className="px-3 py-2.5">
                    <div className="font-bold text-slate-900">{o.customerName}</div>
                    <div className="text-[10.5px] text-slate-500">{o.address}</div>
                  </td>
                  <td className="px-3 py-2.5 text-slate-600">{o.items.length} item(s)</td>
                  <td className="px-3 py-2.5 text-slate-600">{o.paymentMethod}</td>
                  <td className="px-3 py-2.5 text-right font-mono-num font-bold text-slate-900">
                    Rs. {o.total.toLocaleString()}
                  </td>
                  <td className="px-3 py-2.5 text-center">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                        o.status === 'placed'
                          ? 'bg-red-100 text-red-800'
                          : o.status === 'verified'
                            ? 'bg-amber-100 text-amber-800'
                            : o.status === 'ready_for_dispatch'
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-slate-200 text-slate-600'
                      }`}
                    >
                      {o.status.replaceAll('_', ' ').toUpperCase()}
                    </span>
                  </td>
                  <td className="px-3 py-2.5 text-right">
                    {o.status === 'placed' && (
                      <button
                        onClick={() => updateOrderStatus(o.id, 'verified')}
                        className="rounded-lg bg-emerald-700 px-2.5 py-1 text-[10.5px] font-bold text-white cursor-pointer"
                      >
                        Verify
                      </button>
                    )}
                    {o.status === 'verified' && (
                      <button
                        onClick={() => updateOrderStatus(o.id, 'ready_for_dispatch')}
                        className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-2.5 py-1 text-[10.5px] font-bold text-white cursor-pointer"
                      >
                        <PackageCheck className="h-3 w-3" /> Ready
                      </button>
                    )}
                    {(o.status === 'ready_for_dispatch' || o.status === 'rejected') && (
                      <span className="text-[10.5px] text-slate-400">Completed</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Receipt Inspection Modal */}
      {selectedSale && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-sm rounded-2xl bg-white p-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h4 className="font-display text-sm font-extrabold text-slate-900">
                Bill {selectedSale.id} Details
              </h4>
              <button onClick={() => setSelectedSale(null)} className="text-slate-400 cursor-pointer">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="my-3 rounded-lg bg-slate-50 p-2.5 font-mono-num text-[10.5px] space-y-1">
              <div>Idempotency Key: <strong>{selectedSale.idempotencyKey}</strong></div>
              <div>Cashier: {selectedSale.cashier} • {selectedSale.timestamp}</div>
            </div>
            <div className="space-y-1.5 border-y border-dashed border-slate-300 py-2.5 text-xs">
              {selectedSale.lines.map((l, i) => (
                <div key={i} className="flex justify-between">
                  <div>
                    <div className="font-semibold text-slate-800">{l.name}</div>
                    <div className="text-[10.5px] text-slate-500">{l.meta}</div>
                  </div>
                  <span className="font-mono-num font-bold">Rs. {l.finalPrice}</span>
                </div>
              ))}
            </div>
            <div className="mt-3 flex justify-between text-sm font-extrabold text-slate-900">
              <span>Grand Total</span>
              <span className="font-mono-num">Rs. {selectedSale.total.toLocaleString()}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
