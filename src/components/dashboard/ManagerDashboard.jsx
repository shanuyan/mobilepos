import React, { useState } from 'react';
import {
  LayoutDashboard,
  TrendingUp,
  Calculator,
  Package,
  Sliders,
  Receipt,
  ShieldCheck,
  Smartphone,
  LogOut,
} from 'lucide-react';
import { ManagerOverview } from './ManagerOverview';
import { ForecastView } from './ForecastView';
import { ReorderView } from './ReorderView';
import { CatalogueStockView } from './CatalogueStockView';
import { MarkdownAuditView } from './MarkdownAuditView';
import { SalesOrdersView } from './SalesOrdersView';
import { MlSyncTelemetryView } from './MlSyncTelemetryView';
import { usePrototype } from '../../context/PrototypeContext';

const NAV = [
  { id: 'overview', label: '1. Store Overview', sub: 'KPIs, Alerts & Pulse', icon: LayoutDashboard },
  { id: 'forecast', label: '2. Demand Forecasts', sub: 'Weather & Festivals (FR-4)', icon: TrendingUp },
  { id: 'reorder', label: '3. Reorder Points', sub: 'ROP Calculator (FR-4.3)', icon: Calculator },
  { id: 'catalogue', label: '4. Catalogue & Stock', sub: 'Add / Price / Restock', icon: Package },
  { id: 'markdown', label: '5. Markdown & Audit', sub: 'Live Rules & Overrides (FR-3)', icon: Sliders },
  { id: 'sales', label: '6. Sales, Orders & Voids', sub: 'Sync Ledger & Approvals', icon: Receipt },
  { id: 'telemetry', label: '7. Staff RBAC & ML', sub: 'Accounts & RQ1–RQ3', icon: ShieldCheck },
];

export function ManagerDashboard() {
  const [section, setSection] = useState('overview');
  const { authUser, gradeEvents, pendingSyncCount, markdownPolicy, setStaffRole, setActiveApp, setPosLocked, logout } = usePrototype();

  return (
    <div className="min-h-screen bg-[#FAF9F6]">
      {/* Clean Manager Application Header */}
      <header className="sticky top-0 z-30 border-b border-slate-800 bg-slate-950 text-white shadow-sm">
        <div className="mx-auto flex max-w-[1420px] items-center justify-between gap-3 px-4 py-2.5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#C8102E] font-display text-xs font-extrabold text-white">
              FC
            </div>
            <div className="leading-tight">
              <div className="font-display text-sm font-extrabold">Food City Store Manager Console</div>
              <div className="text-[10.5px] text-slate-400">
                Colombo 07 Branch • Signed in as {authUser?.name || 'Kasun Silva'}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                setStaffRole('manager');
                setPosLocked(false);
                setActiveApp('pos');
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-bold text-amber-300 transition hover:bg-slate-800 cursor-pointer"
            >
              <Smartphone className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Floor POS Mode</span>
            </button>
            <button
              onClick={logout}
              className="inline-flex items-center gap-1.5 rounded-lg bg-red-600 px-3 py-1.5 text-xs font-bold text-white transition hover:bg-red-700 cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto flex max-w-[1420px] flex-col gap-6 px-4 py-6 lg:flex-row">
      {/* Desktop Sidebar Navigation (All 7 Store Manager Pages) */}
      <aside className="w-full shrink-0 lg:w-68">
        <div className="sticky top-16 space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
            <div className="flex items-center justify-between">
              <span className="rounded bg-slate-900 px-2 py-0.5 text-[9.5px] font-bold uppercase tracking-wider text-amber-300">
                Store Manager
              </span>
              <span className="font-mono-num text-[10px] text-slate-400">7 Pages</span>
            </div>
            <div className="mt-1.5 font-display text-base font-extrabold text-slate-900">
              {authUser?.role === 'manager' ? authUser.name : 'Kasun Silva'}
            </div>
            <div className="text-xs text-slate-500">Colombo 07 Branch Supervisor</div>

            <nav className="mt-3.5 space-y-1">
              {NAV.map((item) => {
                const Icon = item.icon;
                const active = section === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => setSection(item.id)}
                    className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left transition cursor-pointer ${
                      active
                        ? 'bg-slate-900 text-white shadow-xs'
                        : 'text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <Icon className={`h-4 w-4 shrink-0 ${active ? 'text-amber-400' : 'text-slate-400'}`} />
                    <div className="min-w-0">
                      <div className="truncate text-xs font-bold">{item.label}</div>
                      <div className={`truncate text-[10px] ${active ? 'text-slate-300' : 'text-slate-500'}`}>
                        {item.sub}
                      </div>
                    </div>
                  </button>
                );
              })}
            </nav>

            <button
              onClick={() => {
                setStaffRole('manager');
                setPosLocked(false);
                setActiveApp('pos');
              }}
              className="mt-3.5 flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 py-2 text-[11px] font-bold text-slate-700 hover:bg-slate-100 cursor-pointer"
            >
              <Smartphone className="h-3.5 w-3.5 text-slate-500" />
              Switch to Manager Mobile POS
            </button>
            <button
              onClick={logout}
              className="mt-2 flex w-full items-center justify-center gap-1.5 rounded-xl border border-red-200 bg-red-50/70 py-2 text-[11px] font-bold text-red-700 hover:bg-red-100 cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign Out to Login Gate
            </button>
          </div>

          <div className="space-y-1.5 rounded-2xl border border-slate-200 bg-white p-3.5 text-xs shadow-2xs">
            <div className="font-bold text-slate-900">Live System Pulse</div>
            <div className="flex justify-between text-slate-600">
              <span>Grade B Markdown:</span>
              <span className="font-mono-num font-bold text-amber-700">−{markdownPolicy.gradeBDiscountPct}%</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Audit Events Logged:</span>
              <span className="font-mono-num font-bold text-slate-900">{gradeEvents.length}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Pending Offline Bills:</span>
              <span className="font-mono-num font-bold text-emerald-700">{pendingSyncCount}</span>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Analytics Workspace */}
      <main className="min-w-0 flex-1">
        {section === 'overview' && <ManagerOverview onNavigate={setSection} />}
        {section === 'forecast' && <ForecastView />}
        {section === 'reorder' && <ReorderView />}
        {section === 'catalogue' && <CatalogueStockView />}
        {section === 'markdown' && <MarkdownAuditView />}
        {section === 'sales' && <SalesOrdersView />}
        {section === 'telemetry' && <MlSyncTelemetryView />}
      </main>
      </div>
    </div>
  );
}
