import React from 'react';
import { PrototypeProvider, usePrototype } from './context/PrototypeContext';
import { CustomerPortal } from './components/portal/CustomerPortal';

function StorefrontShell() {
  const { toast } = usePrototype();

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900">
      <CustomerPortal />

      {toast && (
        <div className="fixed bottom-5 right-5 z-50 max-w-sm">
          <div
            className={`rounded-xl px-4 py-3 text-xs font-bold shadow-xl ring-1 ${
              toast.tone === 'success'
                ? 'bg-emerald-900 text-white ring-emerald-700'
                : toast.tone === 'warning'
                  ? 'bg-amber-500 text-slate-950 ring-amber-400'
                  : 'bg-slate-900 text-white ring-slate-700'
            }`}
          >
            {toast.message}
          </div>
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <PrototypeProvider>
      <StorefrontShell />
    </PrototypeProvider>
  );
}
