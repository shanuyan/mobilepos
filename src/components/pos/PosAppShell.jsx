import React from 'react';
import {
  Wifi,
  WifiOff,
  Lock,
  LogOut,
  ShoppingCart,
  Camera,
  Bell,
  Database,
  BellRing,
  Languages,
  LayoutDashboard,
  TrendingUp,
  ShieldCheck,
  ArrowLeft,
  RefreshCw,
} from 'lucide-react';
import { usePrototype } from '../../context/PrototypeContext';
import { POS_LABELS } from '../../data/i18nLabels';
import { PosLoginScreen } from './PosLoginScreen';
import { PosBillingTab } from './PosBillingTab';
import { PosGraderTab } from './PosGraderTab';
import { PosOrdersTab } from './PosOrdersTab';
import { PosSyncTab } from './PosSyncTab';
import {
  PosManagerHomeTab,
  PosManagerForecastTab,
  PosManagerAuditTab,
} from './PosManagerViews';

export function PosAppShell() {
  const {
    authUser,
    isOffline,
    setIsOffline,
    staffRole,
    posLocked,
    setPosLocked,
    posLang,
    setPosLang,
    posTab,
    setPosTab,
    pendingSyncCount,
    unreadOrdersCount,
    latestOrderBanner,
    setLatestOrderBanner,
    simulateIncomingOrder,
    syncOfflineQueue,
    setActiveApp,
    logout,
  } = usePrototype();

  const L = POS_LABELS[posLang];
  const isManager = staffRole === 'manager';

  const activeName = authUser?.name || (isManager ? 'Kasun Silva' : 'Nimali Perera');
  const activeSub = authUser?.counter || (isManager ? 'Floor Manager Mode' : 'Counter #2 (POS Terminal)');

  const navItems = isManager
    ? [
        { id: 'mgr-home', label: '1. Floor Overview', sub: 'Live KPIs & Urgent Alerts', icon: LayoutDashboard, badge: null },
        { id: 'mgr-forecast', label: '2. Demand Forecasts', sub: '7-Day Weather & Stock', icon: TrendingUp, badge: null },
        { id: 'mgr-audit', label: '3. Audit & Voids', sub: 'Overrides & Void Bills', icon: ShieldCheck, badge: null },
        { id: 'bill', label: '4. Manager Counter POS', sub: 'Price Override Unlocked', icon: ShoppingCart, badge: unreadOrdersCount || null },
      ]
    : [
        { id: 'bill', label: `1. ${L.bill}`, sub: 'Scan, Weight & Receipt', icon: ShoppingCart, badge: null },
        { id: 'grade', label: `2. ${L.aiGrade}`, sub: 'Grade A / B / C Scan', icon: Camera, badge: null },
        { id: 'orders', label: `3. ${L.orders}`, sub: 'Pack & Verify Web Orders', icon: Bell, badge: unreadOrdersCount || null },
        { id: 'sync', label: `4. ${L.sync}`, sub: 'Local SQLite & Shift Log', icon: Database, badge: pendingSyncCount || null },
      ];

  if (posLocked) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 p-4">
        <div className="h-[640px] w-full max-w-[400px] overflow-hidden rounded-3xl border border-slate-800 shadow-2xl">
          <PosLoginScreen />
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#F7F6F2] lg:flex-row">
      {/* LEFT SIDEBAR NAVIGATION (DESKTOP) */}
      <aside
        className={`flex w-full shrink-0 flex-col justify-between border-b p-4 lg:min-h-screen lg:w-72 lg:border-b-0 lg:border-r ${
          isManager
            ? 'border-slate-800 bg-slate-950 text-white'
            : 'border-slate-200 bg-white text-slate-900'
        }`}
      >
        <div className="space-y-4">
          {/* App Identity */}
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div
                className={`flex h-10 w-10 items-center justify-center rounded-xl font-display text-sm font-extrabold shadow-xs ${
                  isManager ? 'bg-amber-400 text-slate-950' : 'bg-[#C8102E] text-white'
                }`}
              >
                {isManager ? 'MGR' : 'FC'}
              </div>
              <div className="leading-tight">
                <div className="font-display text-sm font-extrabold">{activeName}</div>
                <div className={`text-[10.5px] font-semibold ${isManager ? 'text-amber-300' : 'text-slate-500'}`}>
                  {activeSub}
                </div>
              </div>
            </div>
            <span
              className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                isOffline
                  ? 'bg-amber-100 text-amber-900'
                  : isManager
                    ? 'bg-emerald-500/20 text-emerald-300'
                    : 'bg-emerald-100 text-emerald-800'
              }`}
            >
              {isOffline ? 'Offline' : 'Online'}
            </span>
          </div>

          {isManager && (
            <button
              onClick={() => setActiveApp('dashboard')}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-amber-400 py-2.5 text-xs font-extrabold text-slate-950 transition hover:bg-amber-300 cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to 7-Page Dashboard
            </button>
          )}

          {/* Working Main Navigation */}
          <nav className="grid grid-cols-2 gap-1.5 lg:grid-cols-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = posTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setPosTab(item.id)}
                  className={`flex items-center justify-between rounded-xl px-3 py-2.5 text-left transition cursor-pointer ${
                    active
                      ? isManager
                        ? 'bg-slate-800 text-white ring-1 ring-amber-400/50'
                        : 'bg-[#C8102E] text-white shadow-sm'
                      : isManager
                        ? 'text-slate-300 hover:bg-slate-900 hover:text-white'
                        : 'bg-slate-50 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <Icon
                      className={`h-4 w-4 shrink-0 ${
                        active ? (isManager ? 'text-amber-400' : 'text-white') : 'text-slate-400'
                      }`}
                    />
                    <div className="min-w-0">
                      <div className="truncate text-xs font-bold">{item.label}</div>
                      <div
                        className={`hidden truncate text-[10px] lg:block ${
                          active ? 'opacity-85' : isManager ? 'text-slate-400' : 'text-slate-500'
                        }`}
                      >
                        {item.sub}
                      </div>
                    </div>
                  </div>
                  {item.badge ? (
                    <span
                      className={`ml-1 rounded-full px-1.5 py-0.5 text-[10px] font-extrabold ${
                        active ? 'bg-white text-slate-950' : 'bg-[#C8102E] text-white'
                      }`}
                    >
                      {item.badge}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Controls */}
        <div className="mt-4 space-y-2 border-t border-slate-200/20 pt-4">
          <div className="grid grid-cols-2 gap-1.5">
            <button
              onClick={() => setIsOffline((v) => !v)}
              className={`flex items-center justify-center gap-1.5 rounded-xl border px-2.5 py-2 text-[11px] font-bold transition cursor-pointer ${
                isOffline
                  ? 'border-amber-400 bg-amber-100 text-amber-950'
                  : isManager
                    ? 'border-slate-700 bg-slate-900 text-slate-200 hover:bg-slate-800'
                    : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
              }`}
            >
              {isOffline ? <WifiOff className="h-3.5 w-3.5" /> : <Wifi className="h-3.5 w-3.5 text-emerald-600" />}
              <span>{isOffline ? 'Go Online' : 'Offline Mode'}</span>
            </button>

            <button
              onClick={syncOfflineQueue}
              className={`flex items-center justify-center gap-1.5 rounded-xl border px-2.5 py-2 text-[11px] font-bold transition cursor-pointer ${
                isManager
                  ? 'border-slate-700 bg-slate-900 text-slate-200 hover:bg-slate-800'
                  : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
              }`}
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Sync ({pendingSyncCount})</span>
            </button>
          </div>

          {!isManager && (
            <div className="flex items-center justify-between gap-1 rounded-xl border border-slate-200 bg-slate-50 p-1">
              <span className="flex items-center gap-1 pl-2 text-[10.5px] font-bold text-slate-500">
                <Languages className="h-3.5 w-3.5" /> Lang
              </span>
              <div className="flex gap-1">
                {[
                  { id: 'en', label: 'EN' },
                  { id: 'si', label: 'සිං' },
                  { id: 'ta', label: 'த' },
                ].map((lng) => (
                  <button
                    key={lng.id}
                    onClick={() => setPosLang(lng.id)}
                    className={`rounded-lg px-2 py-1 text-[10.5px] font-bold cursor-pointer ${
                      posLang === lng.id ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-white'
                    }`}
                  >
                    {lng.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          <button
            onClick={simulateIncomingOrder}
            className={`flex w-full items-center justify-center gap-1.5 rounded-xl border py-2 text-[11px] font-bold transition cursor-pointer ${
              isManager
                ? 'border-slate-700 bg-slate-900 text-amber-300 hover:bg-slate-800'
                : 'border-red-200 bg-red-50/70 text-[#C8102E] hover:bg-red-100'
            }`}
          >
            <BellRing className="h-3.5 w-3.5" />
            Test Incoming Online Order
          </button>

          <div className="grid grid-cols-2 gap-1.5 pt-1">
            <button
              onClick={() => setPosLocked(true)}
              className={`flex items-center justify-center gap-1.5 rounded-xl border py-2 text-[11px] font-bold transition cursor-pointer ${
                isManager
                  ? 'border-slate-700 bg-slate-900 text-slate-300 hover:bg-slate-800'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
              }`}
            >
              <Lock className="h-3.5 w-3.5" />
              Lock PIN
            </button>
            <button
              onClick={logout}
              className="flex items-center justify-center gap-1.5 rounded-xl bg-red-600 py-2 text-[11px] font-bold text-white transition hover:bg-red-700 cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign Out
            </button>
          </div>
        </div>
      </aside>

      {/* MAIN FULL-SCREEN WORKSPACE */}
      <main className="flex min-w-0 flex-1 flex-col">
        {/* Live Incoming Online Order Alert Banner */}
        {latestOrderBanner && (
          <div className="flex items-center justify-between bg-[#C8102E] px-5 py-2.5 text-white">
            <div className="flex items-center gap-2.5 text-xs">
              <BellRing className="h-4 w-4 shrink-0 text-amber-300" />
              <span>
                <strong>New Online Order {latestOrderBanner.id}</strong> — {latestOrderBanner.customerName} (Rs.{' '}
                {latestOrderBanner.total.toLocaleString()})
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  setPosTab('orders');
                  setLatestOrderBanner(null);
                }}
                className="rounded-lg bg-white px-3 py-1 text-xs font-extrabold text-[#C8102E] cursor-pointer"
              >
                Open Order
              </button>
              <button
                onClick={() => setLatestOrderBanner(null)}
                className="rounded-lg bg-black/20 px-2 py-1 text-xs font-bold text-white cursor-pointer"
              >
                Dismiss
              </button>
            </div>
          </div>
        )}

        {/* Active POS Screen */}
        <div className="mx-auto w-full max-w-[960px] flex-1 p-4 sm:p-6">
          <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
            {posTab === 'mgr-home' && isManager && <PosManagerHomeTab />}
            {posTab === 'mgr-forecast' && isManager && <PosManagerForecastTab />}
            {posTab === 'mgr-audit' && isManager && <PosManagerAuditTab />}
            {posTab === 'bill' && <PosBillingTab />}
            {posTab === 'grade' && <PosGraderTab />}
            {posTab === 'orders' && <PosOrdersTab />}
            {posTab === 'sync' && <PosSyncTab />}
          </div>
        </div>
      </main>
    </div>
  );
}
