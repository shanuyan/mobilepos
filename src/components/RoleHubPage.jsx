import React from 'react';
import {
  Smartphone,
  ShoppingBag,
  BarChart3,
  ArrowRight,
  CheckCircle2,
  ShieldCheck,
  WifiOff,
  Cpu,
  CloudRain,
  Layers,
} from 'lucide-react';
import { usePrototype } from '../context/PrototypeContext';

const USER_ROLES = [
  {
    id: 'cashier',
    badge: 'User Role 1 • Mobile App (Flutter / Android)',
    title: 'Cashier',
    persona: 'Nimali Perera • Counter #2',
    accent: 'border-red-200 hover:border-[#C8102E]',
    headerBg: 'bg-gradient-to-br from-[#C8102E] to-[#991B1B]',
    icon: Smartphone,
    summary:
      'Operates fast counter billing even during internet outages, grades loose produce on-device with TensorFlow Lite, and approves incoming online orders.',
    pages: [
      { name: '1. Staff Login & Shift Lock', desc: 'RBAC login (Argon2id + cached JWT for offline shifts)' },
      { name: '2. Offline Counter Billing & Receipts', desc: 'Barcode scan, loose weights, Grade B discount, Cash/QR change, digital receipt (≤ 2s)' },
      { name: '3. On-Device AI Freshness Grader', desc: 'MobileNetV3 INT8 (≤ 150ms), Grade A/B/C & Manual Check, Accept or logged Override' },
      { name: '4. Incoming Online Orders Queue', desc: 'Real-time WebSocket alert + chime, Verify → Ready for Dispatch or Reject' },
      { name: '5. Offline SQLite Sync & Shift History', desc: 'UUIDv4 idempotency queue, Sync Now (0 duplicates), re-view past receipts, EN/සිං/த' },
    ],
    restrictions: 'Blocked by RBAC from voiding bills, manual price overrides, or editing markdown rules.',
  },
  {
    id: 'customer',
    badge: 'User Role 2 • Responsive Web Portal (React)',
    title: 'Customer (Online Shopper)',
    persona: 'Dinesh Fernando • Colombo 07',
    accent: 'border-emerald-200 hover:border-emerald-700',
    headerBg: 'bg-gradient-to-br from-emerald-800 to-emerald-950',
    icon: ShoppingBag,
    summary:
      'Browses shared in-store stock online, picks exact loose produce weights, adds one-click Sri Lankan recipe kits, pays via COD or simulated LankaQR, and tracks orders live.',
    pages: [
      { name: '1. Storefront & 5 Recipe Bundles', desc: 'Curated 1-click meal packs (Fish Curry, Kiribath, Dhal & Pol Sambol, Biryani, Fruit Box)' },
      { name: '2. Live Catalogue & Product Details', desc: 'Real-time stock badges, Grade B Save-Waste deals, inline weight picker (250g–2.5kg)' },
      { name: '3. Shopping Cart & Checkout', desc: 'Delivery or Counter Pickup, Cash on Delivery or Simulated LankaQR confirmation' },
      { name: '4. My Orders & Live Status Tracker', desc: 'Live 3-step progress synced with Cashier POS (Placed → Verified → Ready for Dispatch)' },
      { name: '5. Shopper Profile & Addresses', desc: 'Saved contact details, Colombo 07 branch selection, guest/signed-in toggle' },
    ],
    restrictions: 'Order flow stops cleanly at Ready for Dispatch (rider GPS tracking deferred per SRS).',
  },
  {
    id: 'manager',
    badge: 'User Role 3 • Web Dashboard + Manager POS',
    title: 'Store Manager',
    persona: 'Kasun Silva • Branch Supervisor',
    accent: 'border-slate-300 hover:border-slate-900',
    headerBg: 'bg-gradient-to-br from-slate-900 to-slate-800',
    icon: BarChart3,
    summary:
      'Controls store operations, perishable demand forecasting with weather & festivals, live catalogue restocking, dynamic markdown policy, cashier override audits, and bill voids.',
    pages: [
      { name: '1. Executive Store Overview', desc: 'Combined POS + Online revenue KPIs, waste saved, low-stock & override alerts' },
      { name: '2. 7-Day Weather Demand Forecasts', desc: '5 perishable families, Open-Meteo rainfall/temp overlay, Walk-Forward Ablation table' },
      { name: '3. Reorder Point Suggestions (ROP)', desc: 'Interactive ROP = (Forecast × Lead Time) + Safety Stock calculator & PO preview' },
      { name: '4. Catalogue & Live Stock Manager', desc: 'Add new products, edit unit prices, restock SKUs (live-updates Portal & POS)' },
      { name: '5. Markdown Policy & GradeEvent Audit', desc: 'Live Grade B % & threshold sliders (no APK reinstall) + searchable override log' },
      { name: '6. Sales Ledger, Orders & Void Control', desc: 'Inspect all POS bills (UUIDv4 keys), Void/Restore bills, monitor web orders' },
      { name: '7. Staff RBAC & ML Evaluation', desc: 'Manage cashier accounts, RBAC matrix, RQ1 Vision & RQ3 50-cycle Sync benchmarks' },
    ],
    restrictions: 'Also unlocks Manager Mode on Mobile POS for floor supervision, voiding, and price overrides.',
  },
];

export function RoleHubPage() {
  const { setActiveApp, setStaffRole, setPosLocked, setPosTab, setFrMapOpen } = usePrototype();

  const launchRole = (roleId, mode = 'default') => {
    if (roleId === 'cashier') {
      setStaffRole('cashier');
      setPosLocked(false);
      setPosTab('bill');
      setActiveApp('pos');
    } else if (roleId === 'customer') {
      setActiveApp('portal');
    } else if (roleId === 'manager' && mode === 'mobile') {
      setStaffRole('manager');
      setPosLocked(false);
      setPosTab('mgr-home');
      setActiveApp('pos');
    } else {
      setActiveApp('dashboard');
    }
  };

  return (
    <div className="mx-auto max-w-[1380px] space-y-8 px-4 py-8 sm:px-6">
      {/* Intro Hero */}
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-red-50 px-3 py-1 text-[11px] font-bold text-[#C8102E]">
              Complete Role-Based UI Architecture • Food City Case Study
            </span>
            <h1 className="mt-2 font-display text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              Offline-First Mobile Billing, Freshness Grading &amp; Weather-Aware Supermarket Platform
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Select any of the <strong>3 end-user roles</strong> below to inspect every page and workflow designed for that user. All three interfaces share live prototype state — actions in one role immediately update the others.
            </p>
          </div>
          <button
            onClick={() => setFrMapOpen(true)}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-slate-50 px-4 py-2.5 text-xs font-bold text-slate-800 hover:bg-slate-100 cursor-pointer"
          >
            <Layers className="h-4 w-4 text-[#C8102E]" />
            View FR-1 to FR-5 Traceability
          </button>
        </div>

        {/* Core Project Pillars Strip */}
        <div className="mt-6 grid gap-3 sm:grid-cols-3">
          <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50/80 p-3.5">
            <div className="rounded-xl bg-amber-100 p-2 text-amber-800">
              <WifiOff className="h-4 w-4" />
            </div>
            <div>
              <div className="text-xs font-extrabold text-slate-900">FR-1 • Offline-First SQLite Sync</div>
              <div className="text-[11px] text-slate-500">UUIDv4 idempotency keys • 0 lost/duplicate sales</div>
            </div>
          </div>
          <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50/80 p-3.5">
            <div className="rounded-xl bg-emerald-100 p-2 text-emerald-800">
              <Cpu className="h-4 w-4" />
            </div>
            <div>
              <div className="text-xs font-extrabold text-slate-900">FR-2 &amp; FR-3 • On-Device Grading</div>
              <div className="text-[11px] text-slate-500">MobileNetV3 INT8 (≤150 ms) + Dynamic Markdown</div>
            </div>
          </div>
          <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50/80 p-3.5">
            <div className="rounded-xl bg-sky-100 p-2 text-sky-800">
              <CloudRain className="h-4 w-4" />
            </div>
            <div>
              <div className="text-xs font-extrabold text-slate-900">FR-4 &amp; FR-5 • Weather Forecast + Web</div>
              <div className="text-[11px] text-slate-500">LightGBM + Open-Meteo ROP + Live Order Alerts</div>
            </div>
          </div>
        </div>
      </div>

      {/* 3 User Role Blueprint Cards */}
      <div className="grid gap-6 lg:grid-cols-3">
        {USER_ROLES.map((role) => {
          const Icon = role.icon;
          return (
            <div
              key={role.id}
              className={`flex flex-col overflow-hidden rounded-3xl border-2 bg-white shadow-sm transition hover:shadow-lg ${role.accent}`}
            >
              <div className={`${role.headerBg} p-5 text-white`}>
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-[10px] font-bold tracking-wide">
                    {role.badge}
                  </span>
                  <Icon className="h-5 w-5 text-white/90" />
                </div>
                <h2 className="mt-3 font-display text-xl font-extrabold">{role.title}</h2>
                <p className="text-xs font-medium text-white/80">{role.persona}</p>
                <p className="mt-2.5 text-xs leading-relaxed text-white/90">{role.summary}</p>
              </div>

              <div className="flex flex-1 flex-col p-5">
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Pages &amp; Actions ({role.pages.length} Screens)
                  </span>
                </div>

                <div className="flex-1 space-y-2.5">
                  {role.pages.map((pg) => (
                    <div key={pg.name} className="flex items-start gap-2 rounded-xl bg-slate-50 p-2.5">
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                      <div>
                        <div className="text-xs font-bold text-slate-900">{pg.name}</div>
                        <div className="text-[11px] leading-snug text-slate-600">{pg.desc}</div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-4 flex items-start gap-1.5 rounded-xl border border-dashed border-slate-200 bg-slate-50/60 p-2.5 text-[10.5px] text-slate-600">
                  <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-500" />
                  <span>{role.restrictions}</span>
                </div>

                <div className="mt-4 space-y-2">
                  <button
                    onClick={() => launchRole(role.id)}
                    className={`flex w-full items-center justify-center gap-2 rounded-xl py-3 text-xs font-extrabold text-white shadow-xs transition cursor-pointer ${
                      role.id === 'cashier'
                        ? 'bg-[#C8102E] hover:bg-[#A60D26]'
                        : role.id === 'customer'
                          ? 'bg-emerald-700 hover:bg-emerald-800'
                          : 'bg-slate-900 hover:bg-slate-800'
                    }`}
                  >
                    <span>
                      Open {role.title === 'Store Manager' ? 'Manager Dashboard (7 Pages)' : `${role.title} UI`}
                    </span>
                    <ArrowRight className="h-4 w-4" />
                  </button>

                  {role.id === 'manager' && (
                    <button
                      onClick={() => launchRole('manager', 'mobile')}
                      className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white py-2 text-[11px] font-bold text-slate-800 hover:bg-slate-50 cursor-pointer"
                    >
                      <Smartphone className="h-3.5 w-3.5" />
                      Also Open Manager Mobile POS Mode
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
