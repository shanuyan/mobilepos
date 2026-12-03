import React from 'react';
import {
  KeyRound,
  LayoutGrid,
  Smartphone,
  ShoppingBag,
  BarChart3,
  Layers,
  WifiOff,
  Wifi,
  LogOut,
  UserCheck,
} from 'lucide-react';
import { usePrototype } from '../context/PrototypeContext';

export function StudioTopBar() {
  const {
    activeApp,
    setActiveApp,
    authUser,
    setAuthUser,
    staffAccounts,
    customerProfile,
    setStaffRole,
    setPosLocked,
    setPosTab,
    logout,
    setFrMapOpen,
    unreadOrdersCount,
    portalCart,
    pendingSyncCount,
    isOffline,
  } = usePrototype();

  const cartCount = portalCart.reduce((acc, c) => acc + c.qty, 0);

  const tabs = [
    {
      id: 'login',
      label: 'Login Gate',
      short: 'Login',
      icon: KeyRound,
      badge: null,
    },
    {
      id: 'pos',
      label: 'Cashier POS',
      short: 'Cashier',
      icon: Smartphone,
      badge: unreadOrdersCount > 0 ? unreadOrdersCount : null,
      badgeTone: 'bg-red-500 text-white animate-pulse',
    },
    {
      id: 'portal',
      label: 'Customer Store',
      short: 'Customer',
      icon: ShoppingBag,
      badge: cartCount > 0 ? cartCount : null,
      badgeTone: 'bg-emerald-500 text-white',
    },
    {
      id: 'dashboard',
      label: 'Store Manager',
      short: 'Manager',
      icon: BarChart3,
      badge: pendingSyncCount > 0 ? `${pendingSyncCount} sync` : null,
      badgeTone: 'bg-amber-400 text-slate-950',
    },
    {
      id: 'hub',
      label: 'Role Map',
      short: 'Map',
      icon: LayoutGrid,
      badge: null,
    },
  ];

  const handleTabClick = (tabId) => {
    if (tabId === 'pos') {
      const cashier = staffAccounts.find((s) => s.role === 'cashier' && s.active) || staffAccounts[1];
      setStaffRole('cashier');
      setPosTab('bill');
      setPosLocked(false);
      if (!authUser || (authUser.role !== 'cashier' && authUser.role !== 'manager')) {
        setAuthUser({
          id: cashier.id,
          name: cashier.name,
          email: cashier.email,
          role: 'cashier',
          counter: cashier.counter,
          authMode: 'JWT + Argon2id (Online)',
        });
      }
    } else if (tabId === 'dashboard') {
      const mgr = staffAccounts.find((s) => s.role === 'manager' && s.active) || staffAccounts[0];
      setStaffRole('manager');
      setAuthUser({
        id: mgr.id,
        name: mgr.name,
        email: mgr.email,
        role: 'manager',
        counter: mgr.counter,
        authMode: 'Elevated Manager JWT',
      });
    } else if (tabId === 'portal') {
      if (!authUser || authUser.role !== 'customer') {
        setAuthUser({
          id: customerProfile.isGuest ? 'GUEST' : 'CUST-01',
          name: customerProfile.isGuest ? 'Guest Shopper' : customerProfile.name,
          email: customerProfile.email,
          role: 'customer',
          isGuest: customerProfile.isGuest,
          counter: 'Colombo 07 Online Store',
        });
      }
    }
    setActiveApp(tabId);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-800 bg-slate-950 text-white shadow-sm">
      <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-2 px-4 py-2 lg:flex-nowrap">
        <button
          onClick={() => setActiveApp('login')}
          className="flex shrink-0 items-center gap-2.5 text-left cursor-pointer"
        >
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#C8102E] font-display text-sm font-extrabold tracking-tight text-white">
            FC
          </div>
          <div className="leading-tight">
            <div className="flex items-center gap-2">
              <span className="font-display text-sm font-bold tracking-tight text-white">
                Food City Platform
              </span>
              <span className="hidden rounded bg-slate-800 px-1.5 py-0.5 text-[10px] font-medium text-slate-300 sm:inline-block">
                UI Flow
              </span>
            </div>
            <p className="hidden text-[10.5px] text-slate-400 xl:block">
              Login Gate • Cashier POS • Customer Store • Manager Dashboard
            </p>
          </div>
        </button>

        <nav className="flex items-center gap-1 rounded-xl bg-slate-900 p-1 ring-1 ring-slate-800">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeApp === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => handleTabClick(tab.id)}
                className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                  active
                    ? 'bg-white text-slate-950 shadow-sm'
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span className="hidden md:inline">{tab.label}</span>
                <span className="md:hidden">{tab.short}</span>
                {tab.badge !== null && (
                  <span className={`rounded-full px-1.5 py-0.2 text-[10px] font-bold ${tab.badgeTone}`}>
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          {authUser ? (
            <div className="flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-1 text-[11px]">
              <UserCheck className="h-3.5 w-3.5 text-emerald-400" />
              <span className="hidden max-w-[120px] truncate font-semibold text-white sm:inline">
                {authUser.name}
              </span>
              <span
                className={`rounded px-1.5 py-0.5 text-[9.5px] font-extrabold uppercase ${
                  authUser.role === 'manager'
                    ? 'bg-amber-400 text-slate-950'
                    : authUser.role === 'cashier'
                      ? 'bg-[#C8102E] text-white'
                      : 'bg-emerald-700 text-white'
                }`}
              >
                {authUser.isGuest ? 'Guest' : authUser.role}
              </span>
              <button
                onClick={logout}
                title="Sign out & return to Login Portal"
                className="ml-1 inline-flex items-center gap-1 rounded bg-slate-800 px-1.5 py-0.5 text-[10px] font-bold text-slate-200 transition hover:bg-red-600 hover:text-white cursor-pointer"
              >
                <LogOut className="h-3 w-3" />
                <span className="hidden xl:inline">Sign Out</span>
              </button>
            </div>
          ) : (
            <span
              className={`hidden items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium xl:inline-flex ${
                isOffline
                  ? 'bg-amber-500/20 text-amber-300 ring-1 ring-amber-400/40'
                  : 'bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-400/30'
              }`}
            >
              {isOffline ? <WifiOff className="h-3 w-3" /> : <Wifi className="h-3 w-3" />}
              {isOffline ? 'POS Offline' : 'Not Signed In'}
            </span>
          )}

          <button
            onClick={() => setFrMapOpen(true)}
            className="flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs font-medium text-slate-200 transition hover:border-slate-500 hover:bg-slate-800 cursor-pointer"
          >
            <Layers className="h-3.5 w-3.5 text-red-400" />
            <span className="hidden sm:inline">SRS Map</span>
          </button>
        </div>
      </div>
    </header>
  );
}
