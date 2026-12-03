import React from 'react';
import { X, CheckCircle2, Clock, PackageCheck, Smartphone, XCircle } from 'lucide-react';
import { usePrototype } from '../../context/PrototypeContext';

export function OrderTrackerModal({ open, onClose }) {
  const { onlineOrders, setActiveApp, setPosTab } = usePrototype();
  if (!open) return null;

  const steps = [
    { key: 'placed', label: '1. Order Placed', icon: Clock },
    { key: 'verified', label: '2. Verified by Cashier', icon: CheckCircle2 },
    { key: 'ready_for_dispatch', label: '3. Ready for Dispatch', icon: PackageCheck },
  ];

  const getStepIndex = (status) => {
    if (status === 'placed') return 0;
    if (status === 'verified') return 1;
    if (status === 'ready_for_dispatch') return 2;
    return -1;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
      <div className="max-h-[85vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white shadow-2xl thin-scroll">
        <div className="sticky top-0 flex items-center justify-between border-b border-slate-200 bg-white px-5 py-4">
          <div>
            <h2 className="font-display text-base font-extrabold text-slate-900">Live Order Status Tracker</h2>
            <p className="text-xs text-slate-500">
              Updates immediately when the Cashier verifies your order on the Mobile POS
            </p>
          </div>
          <button onClick={onClose} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 cursor-pointer">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-4 p-5">
          {onlineOrders.map((order) => {
            const idx = getStepIndex(order.status);
            return (
              <div key={order.id} className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="font-mono-num text-sm font-extrabold text-slate-900">{order.id}</span>
                    <span className="ml-2 text-xs text-slate-500">Placed at {order.placedAt}</span>
                  </div>
                  <span className="font-mono-num text-sm font-extrabold text-[#C8102E]">
                    Rs. {order.total.toLocaleString()}
                  </span>
                </div>

                {order.status === 'rejected' ? (
                  <div className="mt-3 flex items-center gap-2 rounded-xl bg-red-50 px-3 py-2 text-xs font-bold text-red-700">
                    <XCircle className="h-4 w-4" /> Order Rejected by Store Cashier
                  </div>
                ) : (
                  <div className="mt-4 grid grid-cols-3 gap-2">
                    {steps.map((st, sIdx) => {
                      const done = idx >= sIdx;
                      const Icon = st.icon;
                      return (
                        <div
                          key={st.key}
                          className={`rounded-xl border p-2.5 text-center transition ${
                            done
                              ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
                              : 'border-slate-200 bg-white text-slate-400'
                          }`}
                        >
                          <Icon className={`mx-auto h-4 w-4 ${done ? 'text-emerald-700' : 'text-slate-300'}`} />
                          <div className="mt-1 text-[11px] font-bold">{st.label}</div>
                        </div>
                      );
                    })}
                  </div>
                )}

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-2.5 text-[11px] text-slate-500">
                  <span>{order.items.length} item(s) • {order.paymentMethod}</span>
                  {order.status !== 'ready_for_dispatch' && order.status !== 'rejected' && (
                    <button
                      onClick={() => {
                        onClose();
                        setActiveApp('pos');
                        setPosTab('orders');
                      }}
                      className="inline-flex items-center gap-1 font-bold text-[#C8102E] hover:underline cursor-pointer"
                    >
                      <Smartphone className="h-3.5 w-3.5" /> Open in Cashier POS to Verify →
                    </button>
                  )}
                </div>
              </div>
            );
          })}

          <p className="text-center text-[11px] italic text-slate-500">
            Scope note: Order workflow ends at &ldquo;Ready for Dispatch&rdquo; — rider assignment and GPS dispatch are deferred per SRS Section 1.2.1.
          </p>
        </div>
      </div>
    </div>
  );
}
