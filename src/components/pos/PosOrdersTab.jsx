import React from 'react';
import { BellRing, CheckCircle2, PackageCheck, XCircle, QrCode, Banknote } from 'lucide-react';
import { usePrototype } from '../../context/PrototypeContext';
import { POS_LABELS } from '../../data/i18nLabels';

export function PosOrdersTab() {
  const { onlineOrders, updateOrderStatus, posLang } = usePrototype();
  const L = POS_LABELS[posLang];

  const statusMeta = {
    placed: { label: 'NEW ORDER (PLACED)', cls: 'bg-red-100 text-red-800 ring-1 ring-red-300' },
    verified: { label: 'VERIFIED BY CASHIER', cls: 'bg-amber-100 text-amber-800' },
    ready_for_dispatch: { label: 'READY FOR DISPATCH', cls: 'bg-emerald-100 text-emerald-800' },
    rejected: { label: 'REJECTED', cls: 'bg-slate-200 text-slate-600' },
  };

  return (
    <div className="flex h-full flex-col bg-[#FAF9F6]">
      <div className="flex items-center justify-between border-b border-slate-200 bg-white px-3.5 py-2.5">
        <div>
          <h3 className="font-display text-xs font-extrabold text-slate-900">Incoming Web Portal Orders</h3>
          <p className="text-[10px] text-slate-500">Live WebSocket queue • Stops at Ready for Dispatch</p>
        </div>
        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
          <BellRing className="h-3 w-3" /> WS Live
        </span>
      </div>

      <div className="flex-1 space-y-2.5 overflow-y-auto p-3 thin-scroll">
        {onlineOrders.map((order) => {
          const st = statusMeta[order.status] || statusMeta.placed;
          return (
            <div
              key={order.id}
              className={`rounded-2xl border bg-white p-3 shadow-2xs ${
                order.status === 'placed' ? 'border-red-300 ring-1 ring-red-100' : 'border-slate-200'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="font-mono-num text-xs font-extrabold text-slate-900">{order.id}</span>
                    <span className="text-[10px] text-slate-400">• {order.placedAt}</span>
                  </div>
                  <div className="text-xs font-bold text-slate-800">{order.customerName}</div>
                  <div className="text-[10px] text-slate-500">{order.address}</div>
                </div>
                <span className={`rounded-md px-2 py-0.5 text-[9px] font-bold ${st.cls}`}>{st.label}</span>
              </div>

              <div className="my-2 space-y-1 rounded-lg bg-slate-50 p-2 text-[10.5px]">
                {order.items.map((it, idx) => (
                  <div key={idx} className="flex justify-between gap-2">
                    <span className="truncate text-slate-700">
                      {it.name} <span className="text-slate-400">({it.qtyLabel})</span>
                    </span>
                    <span className="font-mono-num shrink-0 font-semibold">Rs. {it.price}</span>
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-between text-xs">
                <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-slate-600">
                  {order.paymentMethod.includes('LankaQR') ? (
                    <QrCode className="h-3 w-3 text-emerald-700" />
                  ) : (
                    <Banknote className="h-3 w-3 text-amber-700" />
                  )}
                  {order.paymentMethod}
                </span>
                <span className="font-mono-num font-extrabold text-slate-900">
                  Rs. {order.total.toLocaleString()}
                </span>
              </div>

              {order.status === 'placed' && (
                <div className="mt-2.5 grid grid-cols-3 gap-1.5">
                  <button
                    onClick={() => updateOrderStatus(order.id, 'verified')}
                    className="col-span-2 flex min-h-[40px] items-center justify-center gap-1 rounded-xl bg-emerald-700 py-2 text-[11px] font-bold text-white cursor-pointer"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" /> {L.verifyOrder}
                  </button>
                  <button
                    onClick={() => updateOrderStatus(order.id, 'rejected')}
                    className="flex min-h-[40px] items-center justify-center gap-1 rounded-xl border border-slate-200 bg-slate-50 py-2 text-[11px] font-bold text-slate-600 cursor-pointer"
                  >
                    <XCircle className="h-3.5 w-3.5" /> Reject
                  </button>
                </div>
              )}

              {order.status === 'verified' && (
                <button
                  onClick={() => updateOrderStatus(order.id, 'ready_for_dispatch')}
                  className="mt-2.5 flex min-h-[42px] w-full items-center justify-center gap-1.5 rounded-xl bg-slate-900 py-2 text-[11px] font-bold text-white cursor-pointer"
                >
                  <PackageCheck className="h-4 w-4 text-emerald-400" />
                  {L.readyDispatch}
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
