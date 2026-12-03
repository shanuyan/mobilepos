import React from 'react';
import {
  TrendingUp,
  Sliders,
  AlertTriangle,
  ExternalLink,
  ShieldCheck,
  CheckCircle2,
  Clock,
  Calculator,
  Package,
} from 'lucide-react';
import { usePrototype } from '../../context/PrototypeContext';
import { PERISHABLE_CATEGORIES, FORECAST_SERIES_BY_CATEGORY } from '../../data/forecastData';

export function PosManagerHomeTab() {
  const {
    markdownPolicy,
    updateMarkdownPolicy,
    gradeEvents,
    salesHistory,
    onlineOrders,
    products,
    setActiveApp,
    setPosTab,
  } = usePrototype();

  const totalSales = salesHistory.filter((s) => !s.isVoided).reduce((a, b) => a + b.total, 0);
  const totalSaved = salesHistory.reduce((a, b) => a + (b.markdownTotal || 0), 0);
  const lowStockItems = products.filter((p) => p.stockStatus !== 'in_stock');
  const overrideCount = gradeEvents.filter((g) => Boolean(g.overrideReason)).length;
  const pendingOrders = onlineOrders.filter((o) => o.status === 'placed').length;

  return (
    <div className="flex h-full flex-col overflow-y-auto bg-[#F8FAFC] p-3 space-y-3 thin-scroll">
      {/* Executive Welcome + Jump to Full Desktop Dashboard */}
      <div className="rounded-2xl bg-gradient-to-br from-slate-900 to-slate-800 p-3.5 text-white shadow-sm">
        <div className="flex items-center justify-between">
          <span className="rounded bg-amber-400/20 px-2 py-0.5 text-[9.5px] font-bold uppercase tracking-wider text-amber-300">
            Store Manager View
          </span>
          <span className="font-mono-num text-[10px] text-slate-300">Policy v{markdownPolicy.policyVersion}</span>
        </div>
        <h3 className="mt-1.5 font-display text-sm font-extrabold">Branch Command Summary</h3>
        <p className="mt-0.5 text-[10.5px] text-slate-300">
          Monitor perishable forecasts, adjust markdown policy, and review cashier overrides.
        </p>
        <button
          onClick={() => setActiveApp('dashboard')}
          className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-xl bg-amber-400 py-2 text-xs font-extrabold text-slate-950 transition hover:bg-amber-300 cursor-pointer"
        >
          <ExternalLink className="h-3.5 w-3.5" />
          Open Full Desktop Manager Dashboard
        </button>
      </div>

      {/* 4 Store Manager KPIs */}
      <div className="grid grid-cols-2 gap-2">
        <div className="rounded-xl border border-slate-200 bg-white p-2.5">
          <div className="text-[10px] font-semibold text-slate-500">POS Sales Today</div>
          <div className="mt-0.5 font-mono-num text-sm font-extrabold text-slate-900">
            Rs. {(138000 + totalSales).toLocaleString()}
          </div>
          <div className="text-[9.5px] font-medium text-emerald-700">
            {salesHistory.length} synced bills • 0 dupes
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-2.5">
          <div className="text-[10px] font-semibold text-slate-500">Grade B Waste Saved</div>
          <div className="mt-0.5 font-mono-num text-sm font-extrabold text-amber-700">
            Rs. {(42400 + totalSaved).toLocaleString()}
          </div>
          <div className="text-[9.5px] text-slate-500">{overrideCount} cashier override(s)</div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-2.5">
          <div className="text-[10px] font-semibold text-slate-500">Low / Out of Stock</div>
          <div className="mt-0.5 font-mono-num text-sm font-extrabold text-[#C8102E]">
            {lowStockItems.length} items
          </div>
          <div className="text-[9.5px] text-slate-500">3 perishable ROP alerts</div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-2.5">
          <div className="text-[10px] font-semibold text-slate-500">Web Orders Queue</div>
          <div className="mt-0.5 font-mono-num text-sm font-extrabold text-slate-900">
            {pendingOrders} pending
          </div>
          <div className="text-[9.5px] text-slate-500">Counter #2 Cashier active</div>
        </div>
      </div>

      {/* Quick Live Markdown Policy Control (FR-3.1 right from Manager's phone!) */}
      <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3">
        <div className="flex items-center justify-between">
          <span className="flex items-center gap-1.5 text-xs font-extrabold text-amber-950">
            <Sliders className="h-3.5 w-3.5 text-amber-700" />
            Live Grade B Markdown Rule
          </span>
          <span className="font-mono-num text-sm font-extrabold text-amber-800">
            −{markdownPolicy.gradeBDiscountPct}%
          </span>
        </div>
        <div className="mt-2 grid grid-cols-5 gap-1">
          {[10, 15, 20, 25, 30].map((pct) => (
            <button
              key={pct}
              onClick={() => updateMarkdownPolicy({ gradeBDiscountPct: pct })}
              className={`rounded-lg py-1.5 font-mono-num text-[10.5px] font-bold transition cursor-pointer ${
                markdownPolicy.gradeBDiscountPct === pct
                  ? 'bg-amber-600 text-white shadow-xs'
                  : 'bg-white text-slate-700 ring-1 ring-amber-200'
              }`}
            >
              {pct}%
            </button>
          ))}
        </div>
        <p className="mt-1.5 text-[10px] text-amber-900/80">
          Updates Cashier POS terminals & Customer Web Portal immediately.
        </p>
      </div>

      {/* Quick Stock & Override Alerts */}
      <div className="rounded-xl border border-slate-200 bg-white p-3">
        <div className="flex items-center justify-between">
          <span className="flex items-center gap-1.5 text-xs font-extrabold text-slate-900">
            <AlertTriangle className="h-3.5 w-3.5 text-[#C8102E]" />
            Action Needed ({lowStockItems.length} Stock Alerts)
          </span>
          <button
            onClick={() => setPosTab('mgr-forecast')}
            className="text-[10px] font-bold text-[#C8102E] cursor-pointer"
          >
            Reorder →
          </button>
        </div>
        <div className="mt-2 space-y-1.5">
          {lowStockItems.slice(0, 3).map((item) => (
            <div key={item.id} className="flex items-center justify-between rounded-lg bg-slate-50 px-2.5 py-1.5 text-[11px]">
              <span className="truncate font-semibold text-slate-800">{item.name}</span>
              <span
                className={`shrink-0 rounded px-1.5 py-0.5 font-mono-num text-[9.5px] font-bold ${
                  item.stockQty === 0 ? 'bg-red-100 text-red-800' : 'bg-amber-100 text-amber-800'
                }`}
              >
                {item.stockQty === 0 ? 'OUT OF STOCK' : `${item.stockQty} left`}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function PosManagerForecastTab() {
  const { setActiveApp } = usePrototype();

  const items = PERISHABLE_CATEGORIES.map((cat) => {
    const series = FORECAST_SERIES_BY_CATEGORY[cat.id];
    const avgDaily = Math.round(series.reduce((a, b) => a + b.weatherLgb, 0) / series.length);
    const avgStd = Math.round(series.reduce((a, b) => a + b.errorStd, 0) / series.length);
    const ss = Math.round(cat.safetyFactor * avgStd * Math.sqrt(cat.leadTimeDays));
    const rop = avgDaily * cat.leadTimeDays + ss;
    const orderQty = Math.max(0, rop - cat.currentStock);
    return { ...cat, avgDaily, rop, orderQty };
  });

  return (
    <div className="flex h-full flex-col bg-[#F8FAFC]">
      <div className="border-b border-slate-200 bg-white px-3.5 py-2.5">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="flex items-center gap-1.5 font-display text-xs font-extrabold text-slate-900">
              <TrendingUp className="h-3.5 w-3.5 text-[#C8102E]" /> 7-Day Forecast & Reorder Points
            </h3>
            <p className="text-[10px] text-slate-500">Weather + Festival LightGBM • WAPE 8.4%</p>
          </div>
          <button
            onClick={() => setActiveApp('dashboard')}
            className="rounded-lg bg-slate-900 px-2 py-1 text-[10px] font-bold text-white cursor-pointer"
          >
            Full Chart
          </button>
        </div>
      </div>

      <div className="flex-1 space-y-2 overflow-y-auto p-3 thin-scroll">
        <div className="rounded-xl bg-amber-50 border border-amber-200 p-2.5 text-[10.5px] text-amber-950">
          <strong>Upcoming Impact (06 Dec • Unduvap Poya):</strong> Produce +24%, Dairy +22%, Meats −38%. Heavy rain expected Wed–Thu (34 mm).
        </div>

        {items.map((it) => (
          <div key={it.id} className="rounded-xl border border-slate-200 bg-white p-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold text-slate-900">{it.label}</span>
              <span
                className={`rounded-full px-2 py-0.5 text-[9.5px] font-bold ${
                  it.orderQty > 40
                    ? 'bg-red-100 text-red-800'
                    : it.orderQty > 0
                      ? 'bg-amber-100 text-amber-800'
                      : 'bg-emerald-100 text-emerald-800'
                }`}
              >
                {it.orderQty > 0 ? `Order +${it.orderQty} ${it.unit}` : 'Stock Healthy'}
              </span>
            </div>
            <div className="mt-2 grid grid-cols-3 gap-1.5 rounded-lg bg-slate-50 p-2 font-mono-num text-[10px]">
              <div>
                <span className="block text-slate-400">Daily Fcst</span>
                <span className="font-bold text-slate-800">{it.avgDaily} {it.unit}</span>
              </div>
              <div>
                <span className="block text-slate-400">ROP ({it.leadTimeDays}d)</span>
                <span className="font-bold text-slate-800">{it.rop} {it.unit}</span>
              </div>
              <div>
                <span className="block text-slate-400">On Hand</span>
                <span className="font-bold text-slate-800">{it.currentStock} {it.unit}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function PosManagerAuditTab() {
  const { gradeEvents, salesHistory, voidCompletedSale } = usePrototype();

  return (
    <div className="flex h-full flex-col bg-[#F8FAFC]">
      <div className="border-b border-slate-200 bg-white px-3.5 py-2.5">
        <h3 className="flex items-center gap-1.5 font-display text-xs font-extrabold text-slate-900">
          <ShieldCheck className="h-3.5 w-3.5 text-emerald-700" /> Audit Log & Manager Void Control
        </h3>
        <p className="text-[10px] text-slate-500">Review cashier grade overrides or void completed bills</p>
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto p-3 thin-scroll">
        <div>
          <div className="mb-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-500">
            Recent GradeEvents ({gradeEvents.length})
          </div>
          <div className="space-y-1.5">
            {gradeEvents.slice(0, 5).map((ev) => (
              <div key={ev.id} className="rounded-xl border border-slate-200 bg-white p-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-900">{ev.item}</span>
                  <span
                    className={`rounded px-1.5 py-0.5 text-[9.5px] font-bold ${
                      ev.finalGrade === 'A'
                        ? 'bg-emerald-100 text-emerald-800'
                        : ev.finalGrade === 'B'
                          ? 'bg-amber-100 text-amber-900'
                          : 'bg-red-100 text-red-800'
                    }`}
                  >
                    {ev.action}
                  </span>
                </div>
                <div className="mt-1 flex justify-between text-[10px] text-slate-500">
                  <span>{ev.cashier} • {ev.weightGrams} g</span>
                  <span className="font-mono-num">{ev.timestamp}</span>
                </div>
                {ev.overrideReason && (
                  <div className="mt-1 rounded bg-amber-50 px-2 py-1 text-[10px] font-medium text-amber-900">
                    Override: {ev.overrideReason}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        <div>
          <div className="mb-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-500">
            Manager Void Control (Completed Bills)
          </div>
          <div className="space-y-1.5">
            {salesHistory.slice(0, 4).map((s) => (
              <div key={s.id} className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-2.5">
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className={`font-mono-num text-xs font-bold ${s.isVoided ? 'text-slate-400 line-through' : 'text-slate-900'}`}>
                      {s.id}
                    </span>
                    {s.isVoided && <span className="rounded bg-red-100 px-1.5 py-0.5 text-[9px] font-bold text-red-700">VOIDED</span>}
                  </div>
                  <div className="text-[10px] text-slate-500">
                    {s.cashier} • Rs. {s.total.toLocaleString()}
                  </div>
                </div>
                <button
                  onClick={() => voidCompletedSale(s.id)}
                  className={`rounded-lg px-2.5 py-1.5 text-[10px] font-bold cursor-pointer ${
                    s.isVoided
                      ? 'bg-slate-100 text-slate-600'
                      : 'bg-red-50 text-red-700 ring-1 ring-red-200 hover:bg-red-100'
                  }`}
                >
                  {s.isVoided ? 'Restore' : 'Void Bill'}
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
