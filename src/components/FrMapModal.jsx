import React from 'react';
import { X, CheckCircle2, Ban } from 'lucide-react';
import { usePrototype } from '../context/PrototypeContext';

const IN_SCOPE = [
  { id: 'FR-1', title: 'Offline-First POS Billing & Sync', surface: 'Mobile POS', desc: 'RBAC login, camera barcode scan, weight entry, ≤3-tap billing, local SQLite receipts with UUIDv4 idempotency keys.' },
  { id: 'FR-2', title: 'On-Device Produce Freshness Grading', surface: 'Mobile POS', desc: 'MobileNetV3-Small INT8 TFLite inference (<150 ms), calibrated P(stale) thresholds (Grade A/B/C), Manual Check fallback, Accept/Override.' },
  { id: 'FR-3', title: 'Rule-Based Dynamic Markdown & Audit Log', surface: 'POS + Dashboard', desc: 'Manager-configurable Grade B discount (default 20%) pushed live without app reinstall, Grade C discard block, immutable GradeEvent audit log.' },
  { id: 'FR-4', title: 'Weather & Festival Demand Forecasting', surface: 'Manager Dashboard', desc: '7-day forecasts across 5 perishable families, Open-Meteo rainfall/temp overlay, walk-forward ablation (MAE/RMSE/WAPE), Reorder Point formula.' },
  { id: 'FR-5', title: 'Customer Web Portal & Order-to-POS Flow', surface: 'Portal + POS', desc: 'Live stock catalogue, weight picker (250g–2.5kg), 5 one-click recipe bundles, COD & Simulated LankaQR, instant WebSocket alert to Cashier.' },
];

const DEFERRED = [
  'Rider dispatch, GPS tracking & rider app (order flow ends at Ready for Dispatch)',
  'Automated loyalty points & festival discount engine (calendar kept for forecasting)',
  'WhatsApp Business API refunds, Sinhala/Tamil NLP sentiment & voice search',
  'Vehicle routing optimisation (VRP) & cold-chain fleet dispatch',
  'Hardware Bluetooth scales, depth anti-theft fusion, thermal printers & live bank settlement',
];

export function FrMapModal() {
  const { frMapOpen, setFrMapOpen } = usePrototype();
  if (!frMapOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
      <div className="max-h-[88vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl thin-scroll">
        <div className="sticky top-0 flex items-center justify-between border-b border-slate-200 bg-white px-6 py-4">
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900">SRS Requirements & UI Scope Map</h2>
            <p className="text-xs text-slate-500">Pageerathan Shanuyan (JF/BSCSD/19/13) • Case Study Prototype</p>
          </div>
          <button
            onClick={() => setFrMapOpen(false)}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-6 p-6">
          <div>
            <h3 className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-700">
              <CheckCircle2 className="h-4 w-4" /> Included in UI Prototype (FR-1 to FR-5)
            </h3>
            <div className="space-y-2.5">
              {IN_SCOPE.map((item) => (
                <div key={item.id} className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="rounded bg-slate-900 px-2 py-0.5 font-mono-num text-[11px] font-bold text-white">
                        {item.id}
                      </span>
                      <span className="text-sm font-semibold text-slate-900">{item.title}</span>
                    </div>
                    <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800">
                      {item.surface}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h3 className="mb-2.5 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
              <Ban className="h-4 w-4" /> Intentionally Deferred (Out of Scope per SRS 1.2.1)
            </h3>
            <ul className="space-y-1.5 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4 text-xs text-slate-600">
              {DEFERRED.map((d) => (
                <li key={d} className="flex items-start gap-2">
                  <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-slate-400" />
                  <span>{d}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
