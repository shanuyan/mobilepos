import React from 'react';
import {
  TrendingUp,
  AlertTriangle,
  Leaf,
  ShoppingBag,
  Users,
  ArrowRight,
  Sliders,
  CheckCircle2,
  Package,
  CloudRain,
} from 'lucide-react';
import { usePrototype } from '../../context/PrototypeContext';
import { PERISHABLE_CATEGORIES, FORECAST_SERIES_BY_CATEGORY } from '../../data/forecastData';

export function ManagerOverview({ onNavigate }) {
  const {
    salesHistory,
    onlineOrders,
    gradeEvents,
    products,
    markdownPolicy,
    updateMarkdownPolicy,
    pendingSyncCount,
  } = usePrototype();

  const posTotal = salesHistory.filter((s) => !s.isVoided).reduce((a, b) => a + b.total, 0);
  const onlineTotal = onlineOrders.filter((o) => o.status !== 'rejected').reduce((a, b) => a + b.total, 0);
  const wasteSaved = 42400 + salesHistory.reduce((a, b) => a + (b.markdownTotal || 0), 0);
  const lowStock = products.filter((p) => p.stockStatus !== 'in_stock');
  const overrides = gradeEvents.filter((g) => Boolean(g.overrideReason));
  const pendingWebOrders = onlineOrders.filter((o) => o.status === 'placed');

  const categoryDemandSummary = PERISHABLE_CATEGORIES.map((c) => {
    const series = FORECAST_SERIES_BY_CATEGORY[c.id];
    const weekTotal = series.reduce((a, b) => a + b.weatherLgb, 0);
    return { ...c, weekTotal };
  });

  return (
    <div className="space-y-6">
      {/* Executive Header Banner */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 p-6 text-white shadow-md">
        <div>
          <span className="rounded-md bg-amber-400/20 px-2.5 py-0.5 text-[10.5px] font-bold uppercase tracking-wider text-amber-300">
            Store Manager Executive Overview
          </span>
          <h1 className="mt-1.5 font-display text-2xl font-extrabold">
            Food City Colombo 07 — Operations Control Center
          </h1>
          <p className="mt-1 text-xs text-slate-300">
            Unified view of in-store POS billing, perishable demand forecasts, Grade B markdown savings, live stock alerts, and staff RBAC compliance.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => onNavigate('forecast')}
            className="rounded-xl bg-amber-400 px-4 py-2.5 text-xs font-extrabold text-slate-950 hover:bg-amber-300 cursor-pointer"
          >
            Inspect 7-Day Forecast →
          </button>
          <button
            onClick={() => onNavigate('reorder')}
            className="rounded-xl border border-slate-600 bg-slate-800 px-4 py-2.5 text-xs font-bold text-white hover:bg-slate-700 cursor-pointer"
          >
            Manage Stock & Reorders
          </button>
        </div>
      </div>

      {/* 4 Core Management KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Today&rsquo;s Combined Revenue</span>
            <TrendingUp className="h-4 w-4 text-emerald-600" />
          </div>
          <div className="mt-2 font-mono-num text-2xl font-extrabold text-slate-900">
            Rs. {(138000 + posTotal + onlineTotal).toLocaleString()}
          </div>
          <div className="mt-1.5 flex items-center gap-2 text-[11px] text-slate-500">
            <span>POS + {onlineOrders.length} Online Orders</span>
            <span className="rounded bg-emerald-100 px-1.5 py-0.5 text-[10px] font-bold text-emerald-800">
              {pendingSyncCount === 0 ? 'All Synced' : `${pendingSyncCount} Pending`}
            </span>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Perishable Waste Prevented</span>
            <Leaf className="h-4 w-4 text-amber-600" />
          </div>
          <div className="mt-2 font-mono-num text-2xl font-extrabold text-amber-700">
            Rs. {wasteSaved.toLocaleString()}
          </div>
          <div className="mt-1.5 text-[11px] text-slate-500">
            Active Grade B discount: <strong className="text-slate-900">−{markdownPolicy.gradeBDiscountPct}%</strong> (v{markdownPolicy.policyVersion})
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Stock & Reorder Alerts</span>
            <AlertTriangle className="h-4 w-4 text-[#C8102E]" />
          </div>
          <div className="mt-2 font-mono-num text-2xl font-extrabold text-[#C8102E]">
            {lowStock.length} <span className="text-sm font-semibold text-slate-500">SKUs</span>
          </div>
          <div className="mt-1.5 text-[11px] text-slate-500">
            1 Out of Stock • {lowStock.length - 1} Low Stock • 3 ROP triggers
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Online Orders & Counter Flow</span>
            <ShoppingBag className="h-4 w-4 text-sky-600" />
          </div>
          <div className="mt-2 font-mono-num text-2xl font-extrabold text-slate-900">
            {pendingWebOrders.length} <span className="text-sm font-semibold text-slate-500">awaiting verify</span>
          </div>
          <div className="mt-1.5 text-[11px] text-slate-500">
            WebSocket latency &lt; 1.2s • {overrides.length} grade override(s) logged
          </div>
        </div>
      </div>

      {/* Main 2-Column Management Workspace */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Left 2 cols: Action Required (Low Stock + Demand Snapshot) */}
        <div className="space-y-6 lg:col-span-2">
          {/* Action Required: Low Stock & Reorder Queue */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
            <div className="mb-3 flex items-center justify-between">
              <div>
                <h3 className="flex items-center gap-2 font-display text-sm font-extrabold text-slate-900">
                  <Package className="h-4 w-4 text-[#C8102E]" />
                  Immediate Stock Alerts (Shared with Customer Portal)
                </h3>
                <p className="text-[11px] text-slate-500">Items nearing or at zero stock across store & online catalogue</p>
              </div>
              <button
                onClick={() => onNavigate('catalogue')}
                className="inline-flex items-center gap-1 text-xs font-bold text-[#C8102E] hover:underline cursor-pointer"
              >
                Restock &amp; Catalogue <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="grid gap-2.5 sm:grid-cols-2">
              {lowStock.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50/70 p-3"
                >
                  <div className="min-w-0">
                    <div className="truncate text-xs font-bold text-slate-900">{item.name}</div>
                    <div className="text-[10.5px] text-slate-500">
                      {item.category} • Rs. {item.pricePerUnit} ({item.unitLabel})
                    </div>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2.5 py-0.5 font-mono-num text-[10px] font-bold ${
                      item.stockQty === 0
                        ? 'bg-red-100 text-red-800'
                        : 'bg-amber-100 text-amber-900'
                    }`}
                  >
                    {item.stockQty === 0 ? 'OUT OF STOCK' : `${item.stockQty} left`}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* 7-Day Perishable Demand Snapshot across 5 Categories */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
            <div className="mb-3 flex items-center justify-between">
              <div>
                <h3 className="flex items-center gap-2 font-display text-sm font-extrabold text-slate-900">
                  <CloudRain className="h-4 w-4 text-sky-600" />
                  7-Day Perishable Forecast Snapshot (Weather + Festival LightGBM)
                </h3>
                <p className="text-[11px] text-slate-500">
                  Projected weekly volume factoring 34 mm mid-week rainfall & Unduvap Poya (06 Dec)
                </p>
              </div>
              <button
                onClick={() => onNavigate('forecast')}
                className="inline-flex items-center gap-1 text-xs font-bold text-[#C8102E] hover:underline cursor-pointer"
              >
                Full Forecast Chart <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="space-y-2.5">
              {categoryDemandSummary.map((c) => {
                const pct = Math.min(100, Math.round((c.weekTotal / 2300) * 100));
                return (
                  <div key={c.id} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-slate-800">{c.label}</span>
                      <span className="font-mono-num font-bold text-slate-900">
                        {c.weekTotal.toLocaleString()} {c.unit} / 7d
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                      <div className="h-full rounded-full bg-slate-900" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Col: Quick Markdown Rule + Active Staff Roster + Recent Overrides */}
        <div className="space-y-6">
          <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-5 shadow-2xs">
            <div className="flex items-center justify-between">
              <h3 className="flex items-center gap-1.5 font-display text-sm font-extrabold text-amber-950">
                <Sliders className="h-4 w-4 text-amber-700" /> Quick Markdown Control
              </h3>
              <span className="font-mono-num text-base font-extrabold text-amber-800">
                −{markdownPolicy.gradeBDiscountPct}%
              </span>
            </div>
            <p className="mt-1 text-[11px] text-amber-900/80">
              Change Grade B auto-markdown live across all POS counters & Customer Portal.
            </p>
            <div className="mt-3 grid grid-cols-5 gap-1.5">
              {[10, 15, 20, 25, 30].map((v) => (
                <button
                  key={v}
                  onClick={() => updateMarkdownPolicy({ gradeBDiscountPct: v })}
                  className={`rounded-lg py-1.5 font-mono-num text-xs font-bold cursor-pointer ${
                    markdownPolicy.gradeBDiscountPct === v
                      ? 'bg-amber-600 text-white'
                      : 'bg-white text-slate-800 ring-1 ring-amber-200 hover:bg-amber-100'
                  }`}
                >
                  {v}%
                </button>
              ))}
            </div>
            <button
              onClick={() => onNavigate('markdown')}
              className="mt-3 w-full rounded-xl bg-white py-2 text-xs font-bold text-amber-950 ring-1 ring-amber-300 hover:bg-amber-100 cursor-pointer"
            >
              Edit Thresholds & View Audit Log →
            </button>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
            <div className="flex items-center justify-between">
              <h3 className="flex items-center gap-1.5 font-display text-sm font-extrabold text-slate-900">
                <Users className="h-4 w-4 text-slate-600" /> Active Store Staff (RBAC)
              </h3>
              <button
                onClick={() => onNavigate('telemetry')}
                className="text-[11px] font-bold text-[#C8102E] hover:underline cursor-pointer"
              >
                Manage →
              </button>
            </div>
            <div className="mt-3 space-y-2.5 text-xs">
              {[
                { name: 'Kasun Silva', role: 'Store Manager', counter: 'Dashboard + Full POS', active: true },
                { name: 'Nimali Perera', role: 'Cashier', counter: 'Counter #2 (Mobile POS)', active: true },
                { name: 'Suresh Kumar', role: 'Cashier', counter: 'Counter #1 (Off-Shift)', active: false },
              ].map((st) => (
                <div key={st.name} className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2">
                  <div>
                    <div className="font-bold text-slate-900">{st.name}</div>
                    <div className="text-[10.5px] text-slate-500">
                      {st.role} • {st.counter}
                    </div>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      st.active ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-600'
                    }`}
                  >
                    <CheckCircle2 className="h-2.5 w-2.5" />
                    {st.active ? 'Active' : 'Offline'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
