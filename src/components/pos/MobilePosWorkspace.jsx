import React from 'react';
import {
  Wifi,
  WifiOff,
  Lock,
  ShoppingCart,
  Camera,
  Bell,
  Database,
  BellRing,
  UserCog,
  Languages,
  Sparkles,
  RefreshCw,
  LayoutDashboard,
  TrendingUp,
  ShieldCheck,
  ExternalLink,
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

export function MobilePosWorkspace() {
  const {
    authUser,
    isOffline,
    setIsOffline,
    staffRole,
    setStaffRole,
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
    setActiveGraderScenarioId,
    syncOfflineQueue,
    markdownPolicy,
    setActiveApp,
  } = usePrototype();

  const L = POS_LABELS[posLang];
  const isManager = staffRole === 'manager';
  const activePosName =
    authUser && (authUser.role === 'cashier' || authUser.role === 'manager')
      ? authUser.name
      : isManager
        ? 'Kasun Silva'
        : 'Nimali P.';
  const activePosSub =
    authUser && (authUser.role === 'cashier' || authUser.role === 'manager')
      ? isManager
        ? 'Store Manager Mode'
        : authUser.counter || 'Cashier Counter #2'
      : isManager
        ? 'Store Manager Mode'
        : 'Cashier Counter #2';
  const isNativeApp = typeof window !== 'undefined' && Boolean(window.Capacitor?.isNativePlatform?.());

  const triggerScenario = (scnId) => {
    setPosLocked(false);
    setActiveGraderScenarioId(scnId);
    setPosTab('grade');
  };

  const bottomTabs = isManager
    ? [
        { id: 'mgr-home', label: 'Overview', icon: LayoutDashboard, badge: null },
        { id: 'mgr-forecast', label: 'Forecast', icon: TrendingUp, badge: null },
        { id: 'mgr-audit', label: 'Audit/Void', icon: ShieldCheck, badge: null },
        { id: 'bill', label: 'POS (Mgr)', icon: ShoppingCart, badge: unreadOrdersCount || null },
      ]
    : [
        { id: 'bill', label: L.bill, icon: ShoppingCart, badge: null },
        { id: 'grade', label: L.aiGrade, icon: Camera, badge: null },
        { id: 'orders', label: L.orders, icon: Bell, badge: unreadOrdersCount || null },
        { id: 'sync', label: L.sync, icon: Database, badge: pendingSyncCount || null },
      ];

  return (
    <div
      className={
        isNativeApp
          ? 'flex h-[calc(100dvh-52px)] w-full flex-col bg-white'
          : 'mx-auto flex max-w-[1260px] flex-col items-center justify-center gap-8 px-4 py-4 lg:flex-row lg:items-start'
      }
    >
      {/* Full-screen native layout inside Capacitor APK; Android phone bezel frame on desktop browser */}
      <div
        className={
          isNativeApp
            ? 'relative flex h-full w-full flex-col overflow-hidden bg-white'
            : 'relative flex h-[645px] w-full max-w-[392px] shrink-0 flex-col overflow-hidden rounded-[36px] border-[9px] border-slate-900 bg-white shadow-2xl ring-1 ring-slate-300 xl:h-[710px]'
        }
      >
        {/* Fake Android Status Bar only shown on desktop browser preview */}
        {!isNativeApp && (
          <div className="flex items-center justify-between bg-slate-950 px-5 py-1.5 text-[10px] font-semibold text-white">
            <span className="font-mono-num">18:45</span>
            <div className="h-3.5 w-20 rounded-full bg-slate-900" />
            <div className="flex items-center gap-1.5">
              {isOffline ? (
                <span className="flex items-center gap-0.5 text-amber-400">
                  <WifiOff className="h-3 w-3" /> AIRPLANE
                </span>
              ) : (
                <span className="flex items-center gap-0.5 text-emerald-400">
                  <Wifi className="h-3 w-3" /> 4G
                </span>
              )}
              <span className="font-mono-num">84%</span>
            </div>
          </div>
        )}

        {posLocked ? (
          <div className="flex-1 overflow-hidden">
            <PosLoginScreen />
          </div>
        ) : (
          <>
            {/* App Top Bar — Visually distinct for Store Manager vs Counter Cashier */}
            <div
              className={`flex items-center justify-between border-b px-3.5 py-2 ${
                isManager
                  ? 'border-slate-800 bg-slate-900 text-white'
                  : 'border-slate-200 bg-white text-slate-900'
              }`}
            >
              <div className="flex items-center gap-2">
                <div
                  className={`flex h-7 w-7 items-center justify-center rounded-lg font-display text-[11px] font-extrabold ${
                    isManager ? 'bg-amber-400 text-slate-950' : 'bg-[#C8102E] text-white'
                  }`}
                >
                  {isManager ? 'MGR' : 'FC'}
                </div>
                <div className="leading-tight">
                  <div className="text-xs font-extrabold">{activePosName}</div>
                  <div
                    className={`text-[9.5px] font-semibold uppercase tracking-wide ${
                      isManager ? 'text-amber-300' : 'text-slate-500'
                    }`}
                  >
                    {activePosSub}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => setPosTab(isManager ? 'mgr-audit' : 'sync')}
                  className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-[10px] font-bold cursor-pointer ${
                    isOffline
                      ? 'bg-amber-100 text-amber-900 ring-1 ring-amber-300'
                      : isManager
                        ? 'bg-emerald-500/20 text-emerald-300'
                        : 'bg-emerald-100 text-emerald-800'
                  }`}
                >
                  {isOffline ? <WifiOff className="h-2.5 w-2.5" /> : <Wifi className="h-2.5 w-2.5" />}
                  <span className="max-w-[100px] truncate">
                    {isOffline ? L.offlineMode : pendingSyncCount > 0 ? `${pendingSyncCount} Pending` : L.onlineSynced}
                  </span>
                </button>
                <button
                  onClick={() => setPosLocked(true)}
                  title="Lock / Switch Staff Login"
                  className={`rounded-lg border p-1.5 cursor-pointer ${
                    isManager
                      ? 'border-slate-700 text-slate-300 hover:bg-slate-800'
                      : 'border-slate-200 text-slate-500 hover:bg-slate-100'
                  }`}
                >
                  <Lock className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* Live Incoming Web Order Banner */}
            {latestOrderBanner && (
              <div className="flex items-center justify-between bg-[#C8102E] px-3 py-2 text-white animate-alert-pulse">
                <div className="flex items-center gap-2 text-[11px]">
                  <BellRing className="h-4 w-4 shrink-0 text-amber-300" />
                  <div className="leading-tight">
                    <span className="font-bold">New Web Order {latestOrderBanner.id}</span>
                    <span className="block text-[10px] text-red-100">
                      {latestOrderBanner.customerName} • Rs. {latestOrderBanner.total.toLocaleString()}
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => {
                    setPosTab('orders');
                    setLatestOrderBanner(null);
                  }}
                  className="rounded-lg bg-white px-2.5 py-1 text-[10px] font-extrabold text-[#C8102E] cursor-pointer"
                >
                  Review
                </button>
              </div>
            )}

            {/* Main Screen Content */}
            <div className="flex-1 overflow-hidden">
              {posTab === 'mgr-home' && <PosManagerHomeTab />}
              {posTab === 'mgr-forecast' && <PosManagerForecastTab />}
              {posTab === 'mgr-audit' && <PosManagerAuditTab />}
              {posTab === 'bill' && <PosBillingTab />}
              {posTab === 'grade' && <PosGraderTab />}
              {posTab === 'orders' && <PosOrdersTab />}
              {posTab === 'sync' && <PosSyncTab />}
            </div>

            {/* Role-Specific Bottom Navigation */}
            <div className="grid grid-cols-4 border-t border-slate-200 bg-white px-1 py-1.5">
              {bottomTabs.map((t) => {
                const Icon = t.icon;
                const active = posTab === t.id;
                return (
                  <button
                    key={t.id}
                    onClick={() => setPosTab(t.id)}
                    className={`relative flex flex-col items-center justify-center rounded-xl py-1.5 transition cursor-pointer ${
                      active
                        ? isManager
                          ? 'bg-slate-900 text-amber-400'
                          : 'bg-red-50 text-[#C8102E]'
                        : 'text-slate-500 hover:bg-slate-50'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span className="mt-0.5 max-w-[82px] truncate text-[10px] font-bold">{t.label}</span>
                    {t.badge && (
                      <span className="absolute right-3 top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#C8102E] px-1 font-mono-num text-[9px] font-bold text-white">
                        {t.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </>
        )}
      </div>

      {/* Hardware & Scenario Simulator Panel (Desktop Browser Preview Only) */}
      {!isNativeApp && (
      <aside className="w-full max-w-[440px] space-y-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <span className="rounded-md bg-red-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#C8102E]">
            Flutter Android UI Blueprint
          </span>
          <h2 className="mt-1 font-display text-lg font-extrabold text-slate-900">
            POS Hardware & Scenario Simulator
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-slate-600">
            Switch between Cashier Counter Mode and Store Manager Mobile Mode, test airplane mode sync, or trigger AI produce grading cases.
          </p>

          {/* 1. Role Switcher */}
          <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-3.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
                <UserCog className="h-4 w-4 text-slate-600" />
                Staff Role / RBAC Mode (FR-1.1)
              </div>
              <button
                onClick={() => setActiveApp('dashboard')}
                className="inline-flex items-center gap-1 text-[10.5px] font-bold text-[#C8102E] hover:underline cursor-pointer"
              >
                Desktop Dashboard <ExternalLink className="h-3 w-3" />
              </button>
            </div>
            <div className="mt-2 grid grid-cols-3 gap-1.5">
              <button
                onClick={() => {
                  setStaffRole('cashier');
                  setPosLocked(false);
                }}
                className={`rounded-lg py-1.5 text-xs font-bold cursor-pointer ${
                  staffRole === 'cashier' && !posLocked
                    ? 'bg-[#C8102E] text-white'
                    : 'border border-slate-200 bg-white text-slate-700'
                }`}
              >
                Cashier POS
              </button>
              <button
                onClick={() => {
                  setStaffRole('manager');
                  setPosLocked(false);
                }}
                className={`rounded-lg py-1.5 text-xs font-bold cursor-pointer ${
                  staffRole === 'manager' && !posLocked
                    ? 'bg-slate-900 text-amber-300'
                    : 'border border-slate-200 bg-white text-slate-700'
                }`}
              >
                Manager Mode
              </button>
              <button
                onClick={() => setPosLocked(true)}
                className={`rounded-lg py-1.5 text-xs font-bold cursor-pointer ${
                  posLocked
                    ? 'bg-slate-700 text-white'
                    : 'border border-slate-200 bg-white text-slate-700'
                }`}
              >
                Login Screen
              </button>
            </div>
          </div>

          {/* 2. Network / Offline Mode */}
          <div className="mt-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                {isOffline ? (
                  <WifiOff className="h-4 w-4 text-amber-600" />
                ) : (
                  <Wifi className="h-4 w-4 text-emerald-600" />
                )}
                <div>
                  <div className="text-xs font-bold text-slate-900">Network Mode (FR-1 / RQ3)</div>
                  <div className="text-[11px] text-slate-500">
                    {isOffline ? 'Airplane Mode — saving locally in SQLite' : 'Online — idempotent sync ready'}
                  </div>
                </div>
              </div>
              <button
                onClick={() => setIsOffline(!isOffline)}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
                  isOffline
                    ? 'bg-amber-600 text-white hover:bg-amber-700'
                    : 'bg-slate-900 text-white hover:bg-slate-800'
                }`}
              >
                {isOffline ? 'Go Online' : 'Go Offline'}
              </button>
            </div>
            {pendingSyncCount > 0 && !isOffline && (
              <button
                onClick={syncOfflineQueue}
                className="mt-2.5 flex w-full items-center justify-center gap-1.5 rounded-lg bg-emerald-700 py-1.5 text-xs font-bold text-white cursor-pointer"
              >
                <RefreshCw className="h-3.5 w-3.5" /> Sync {pendingSyncCount} Queued Bill(s) Now
              </button>
            )}
          </div>

          {/* 3. On-Device Vision Test Triggers */}
          <div className="mt-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
                <Sparkles className="h-4 w-4 text-emerald-700" />
                On-Device TFLite Grading Cases (FR-2)
              </div>
              <span className="font-mono-num text-[10px] font-bold text-amber-700">
                Grade B: −{markdownPolicy.gradeBDiscountPct}%
              </span>
            </div>
            <div className="mt-2 grid grid-cols-2 gap-1.5">
              <button
                onClick={() => triggerScenario('SCN-A')}
                className="rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-2 text-left text-[11px] font-bold text-emerald-900 hover:bg-emerald-100 cursor-pointer"
              >
                Grade A • Fresh Banana
              </button>
              <button
                onClick={() => triggerScenario('SCN-B')}
                className="rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-2 text-left text-[11px] font-bold text-amber-900 hover:bg-amber-100 cursor-pointer"
              >
                Grade B • Bruised (−{markdownPolicy.gradeBDiscountPct}%)
              </button>
              <button
                onClick={() => triggerScenario('SCN-C')}
                className="rounded-lg border border-red-200 bg-red-50 px-2.5 py-2 text-left text-[11px] font-bold text-red-900 hover:bg-red-100 cursor-pointer"
              >
                Grade C • Discard Block
              </button>
              <button
                onClick={() => triggerScenario('SCN-LOW')}
                className="rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-2 text-left text-[11px] font-bold text-indigo-900 hover:bg-indigo-100 cursor-pointer"
              >
                Low Conf • Manual Check
              </button>
            </div>
          </div>

          {/* 4. Bilingual + WebSocket Order Trigger */}
          <div className="mt-3 grid grid-cols-2 gap-2">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
              <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-800">
                <Languages className="h-3.5 w-3.5 text-slate-500" /> Language (NFR-5)
              </div>
              <div className="mt-2 flex gap-1">
                {['en', 'si', 'ta'].map((code) => (
                  <button
                    key={code}
                    onClick={() => setPosLang(code)}
                    className={`flex-1 rounded-md py-1 text-[10px] font-bold cursor-pointer ${
                      posLang === code ? 'bg-slate-900 text-white' : 'bg-white text-slate-600 ring-1 ring-slate-200'
                    }`}
                  >
                    {POS_LABELS[code].code}
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
              <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-800">
                <BellRing className="h-3.5 w-3.5 text-[#C8102E]" /> WebSocket Alert
              </div>
              <button
                onClick={() => {
                  setPosLocked(false);
                  simulateIncomingOrder();
                }}
                className="mt-2 w-full rounded-md bg-[#C8102E] py-1.5 text-[10px] font-bold text-white hover:bg-[#A60D26] cursor-pointer"
              >
                Simulate Web Order
              </button>
            </div>
          </div>
        </div>
      </aside>
      )}
    </div>
  );
}
