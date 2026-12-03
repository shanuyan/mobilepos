import React, { useState, useMemo } from 'react';
import {
  ShieldCheck,
  Smartphone,
  BarChart3,
  ShoppingBag,
  Lock,
  User,
  Eye,
  EyeOff,
  ArrowRight,
  WifiOff,
  Wifi,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  UserCheck,
  UserPlus,
  KeyRound,
  ChevronDown,
  ChevronUp,
  Store,
  Zap,
} from 'lucide-react';
import { usePrototype } from '../context/PrototypeContext';

const PERMISSION_MATRIX = [
  { module: 'Counter Billing & Offline Receipts (FR-1)', cashier: 'allow', manager: 'allow', customer: 'block' },
  { module: 'On-Device AI Freshness Grader (FR-2)', cashier: 'allow', manager: 'allow', customer: 'block' },
  { module: 'Online Order Pack & Verify Queue (FR-5.3)', cashier: 'allow', manager: 'allow', customer: 'block' },
  { module: 'Bill Voids & Manual Price Override', cashier: 'block', manager: 'allow', customer: 'block' },
  { module: '7-Day Weather Demand Forecasts & ROP (FR-4)', cashier: 'block', manager: 'allow', customer: 'block' },
  { module: 'Catalogue Edit, Price & Restock', cashier: 'block', manager: 'allow', customer: 'block' },
  { module: 'Dynamic Markdown Rules & Audit Log (FR-3)', cashier: 'block', manager: 'allow', customer: 'block' },
  { module: 'Staff Account & Shift Access Control', cashier: 'block', manager: 'allow', customer: 'block' },
  { module: 'Storefront, Loose Weights & 5 Recipe Kits', cashier: 'block', manager: 'view', customer: 'allow' },
  { module: 'Cart Checkout (COD / LankaQR) & Order Tracker', cashier: 'block', manager: 'view', customer: 'allow' },
];

const ROLE_CARDS = [
  {
    id: 'cashier',
    username: 'cashier',
    password: '1234',
    title: 'Cashier',
    subtitle: 'Counter POS Application',
    icon: Smartphone,
    iconBg: 'bg-[#C8102E] text-white',
    screens: ['1. Counter Billing', '2. AI Produce Grader', '3. Online Orders', '4. Offline Sync'],
    note: 'Blocked from Bill Voids, Forecasts, Markdown Rules & Staff Accounts.',
  },
  {
    id: 'manager',
    username: 'manager',
    password: '1234',
    title: 'Store Manager',
    subtitle: '7-Page Management Console + Floor POS',
    icon: BarChart3,
    iconBg: 'bg-slate-900 text-amber-400',
    screens: ['1. Overview', '2. Weather Forecasts', '3. Reorder (ROP)', '4. Stock', '5. Markdown & Audit', '6. Voids', '7. Staff RBAC'],
    note: 'Full branch control + Floor POS with Void & Manual Price Override.',
  },
  {
    id: 'customer',
    username: 'customer',
    password: '1234',
    title: 'Customer',
    subtitle: 'Online Grocery Storefront',
    icon: ShoppingBag,
    iconBg: 'bg-emerald-800 text-white',
    screens: ['1. Store & 5 Recipe Kits', '2. Loose Weights & Grade B', '3. Cart & COD/QR', '4. Live Order Tracker'],
    note: 'Can also Browse as Guest without login. Isolated from internal Staff pages.',
  },
];

export function AuthLoginPortal() {
  const {
    staffAccounts,
    customerProfile,
    loginUnified,
    loginStaffOfflinePin,
    registerCustomer,
    continueAsGuestCustomer,
  } = usePrototype();

  // Mode: 'login' | 'offline-pin' | 'register'
  const [mode, setMode] = useState('login');
  const [identifier, setIdentifier] = useState('cashier');
  const [password, setPassword] = useState('1234');
  const [showPass, setShowPass] = useState(false);
  const [selectedCounter, setSelectedCounter] = useState('Counter #2 (POS Terminal)');
  const [managerDestination, setManagerDestination] = useState('dashboard');
  const [offlinePin, setOfflinePin] = useState('1234');
  const [error, setError] = useState(null);

  // Customer Sign-Up state
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regAddress, setRegAddress] = useState('');

  const [showMatrix, setShowMatrix] = useState(false);

  // Live role preview from typed username or email
  const detectedAccount = useMemo(() => {
    const norm = identifier.trim().toLowerCase();
    if (!norm) return null;
    if (
      norm === (customerProfile.username || 'customer').toLowerCase() ||
      norm === customerProfile.email.toLowerCase()
    ) {
      return {
        name: customerProfile.name,
        role: 'customer',
        active: true,
        routeLabel: '→ Customer Storefront',
      };
    }
    const staff = staffAccounts.find(
      (s) =>
        s.email.toLowerCase() === norm ||
        (s.username && s.username.toLowerCase() === norm)
    );
    if (staff) {
      return {
        name: staff.name,
        role: staff.role,
        active: staff.active,
        routeLabel: !staff.active
          ? 'Blocked (HTTP 403)'
          : staff.role === 'manager'
            ? '→ Store Manager Console'
            : '→ Cashier POS App',
      };
    }
    return null;
  }, [identifier, staffAccounts, customerProfile]);

  const handleLoginSubmit = (e) => {
    e.preventDefault();
    setError(null);

    if (mode === 'offline-pin') {
      const res = loginStaffOfflinePin({ pin: offlinePin, selectedCounter });
      if (!res.ok) setError(res);
      return;
    }

    if (mode === 'register') {
      const res = registerCustomer({
        name: regName,
        email: regEmail,
        phone: regPhone,
        address: regAddress,
      });
      if (!res.ok) setError(res);
      return;
    }

    const res = loginUnified({
      identifier,
      password,
      selectedCounter,
      managerDestination,
    });
    if (!res.ok) setError(res);
  };

  const quickLogin = (user, pass, instant = false) => {
    setMode('login');
    setIdentifier(user);
    setPassword(pass);
    setError(null);
    if (instant) {
      const res = loginUnified({
        identifier: user,
        password: pass,
        selectedCounter,
        managerDestination,
      });
      if (!res.ok) setError(res);
    }
  };

  const renderCell = (state) => {
    if (state === 'allow') {
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10.5px] font-bold text-emerald-700">
          <CheckCircle2 className="h-3 w-3" /> Allow
        </span>
      );
    }
    if (state === 'view') {
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[10.5px] font-bold text-amber-800">
          <Eye className="h-3 w-3" /> Monitor
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-[10.5px] font-semibold text-slate-400">
        <XCircle className="h-3 w-3" /> Block
      </span>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#F8F7F4] via-[#FAF9F6] to-slate-100">
      {/* Clean Application Window Header Bar */}
      <div className="border-b border-slate-200/80 bg-white/90 backdrop-blur-sm">
        <div className="mx-auto flex max-w-[1360px] items-center justify-between px-5 py-3">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#C8102E] font-display text-sm font-extrabold text-white shadow-sm">
              FC
            </div>
            <div>
              <div className="font-display text-sm font-extrabold text-slate-900">
                Food City Smart Supermarket Platform
              </div>
              <div className="text-[11px] text-slate-500">
                Colombo 07 Branch • Offline-First POS, Freshness Grading &amp; Store Management
              </div>
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-[11px] font-bold text-emerald-800 ring-1 ring-emerald-200">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
            Protected Role Login Active
          </span>
        </div>
      </div>

      <div className="mx-auto max-w-[1360px] px-5 py-7 lg:py-10">
        <div className="grid items-start gap-7 lg:grid-cols-12">
          {/* RIGHT (TOP ON MOBILE): CLEAN USERNAME & PASSWORD LOGIN CARD */}
          <section className="order-1 lg:order-2 lg:col-span-5">
            <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl shadow-slate-900/5">
              {/* Header */}
              <div className="bg-gradient-to-br from-slate-950 via-slate-900 to-[#3D0A14] px-6 py-5 text-white">
                <div className="flex items-center justify-between">
                  <div>
                    <h1 className="font-display text-xl font-extrabold tracking-tight">Sign In to Application</h1>
                    <p className="mt-0.5 text-xs text-slate-300">
                      Enter your Username &amp; Password — routes automatically by role
                    </p>
                  </div>
                  <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white/10 ring-1 ring-white/15">
                    <Lock className="h-5 w-5 text-amber-300" />
                  </div>
                </div>

                {/* Mode Tabs */}
                <div className="mt-4 grid grid-cols-3 gap-1 rounded-xl bg-black/35 p-1 ring-1 ring-white/10">
                  <button
                    type="button"
                    onClick={() => {
                      setMode('login');
                      setError(null);
                    }}
                    className={`rounded-lg py-2 text-[11px] font-bold transition cursor-pointer ${
                      mode === 'login' ? 'bg-white text-slate-950 shadow-sm' : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    User Login
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMode('offline-pin');
                      setError(null);
                    }}
                    className={`flex items-center justify-center gap-1 rounded-lg py-2 text-[11px] font-bold transition cursor-pointer ${
                      mode === 'offline-pin' ? 'bg-amber-400 text-slate-950 shadow-sm' : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    <WifiOff className="h-3 w-3" /> Offline PIN
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMode('register');
                      setError(null);
                    }}
                    className={`rounded-lg py-2 text-[11px] font-bold transition cursor-pointer ${
                      mode === 'register' ? 'bg-emerald-500 text-white shadow-sm' : 'text-slate-300 hover:text-white'
                    }`}
                  >
                    New Shopper
                  </button>
                </div>
              </div>

              {/* Form Body */}
              <div className="space-y-4 p-6">
                <form onSubmit={handleLoginSubmit} className="space-y-3.5">
                  {mode === 'login' && (
                    <>
                      <div>
                        <label className="text-[11px] font-bold uppercase tracking-wider text-slate-600">
                          Username or Email
                        </label>
                        <div className="relative mt-1">
                          <User className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                          <input
                            type="text"
                            autoFocus
                            value={identifier}
                            onChange={(e) => {
                              setIdentifier(e.target.value);
                              setError(null);
                            }}
                            placeholder="cashier, manager, or customer"
                            className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2.5 pl-9 pr-3 text-xs font-bold text-slate-900 outline-none transition focus:border-[#C8102E] focus:bg-white focus:ring-2 focus:ring-red-100"
                          />
                        </div>

                        {detectedAccount && (
                          <div
                            className={`mt-2 flex items-center justify-between rounded-xl px-3 py-2 text-[11px] font-semibold ${
                              !detectedAccount.active
                                ? 'bg-red-50 text-red-800 ring-1 ring-red-200'
                                : detectedAccount.role === 'manager'
                                  ? 'bg-slate-900 text-amber-300'
                                  : detectedAccount.role === 'customer'
                                    ? 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200'
                                    : 'bg-red-50 text-[#C8102E] ring-1 ring-red-200'
                            }`}
                          >
                            <span className="flex items-center gap-1.5">
                              {!detectedAccount.active ? (
                                <AlertTriangle className="h-3.5 w-3.5 text-red-600" />
                              ) : (
                                <UserCheck className="h-3.5 w-3.5" />
                              )}
                              <span>
                                {detectedAccount.name} ({detectedAccount.role})
                              </span>
                            </span>
                            <span className="text-[10.5px] font-bold">{detectedAccount.routeLabel}</span>
                          </div>
                        )}
                      </div>

                      <div>
                        <label className="text-[11px] font-bold uppercase tracking-wider text-slate-600">
                          Password
                        </label>
                        <div className="relative mt-1">
                          <Lock className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                          <input
                            type={showPass ? 'text' : 'password'}
                            value={password}
                            onChange={(e) => {
                              setPassword(e.target.value);
                              setError(null);
                            }}
                            placeholder="Enter password (1234)"
                            className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2.5 pl-9 pr-10 text-xs font-bold text-slate-900 outline-none transition focus:border-[#C8102E] focus:bg-white focus:ring-2 focus:ring-red-100"
                          />
                          <button
                            type="button"
                            onClick={() => setShowPass((v) => !v)}
                            className="absolute right-2.5 top-2 rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
                            aria-label="Toggle password"
                          >
                            {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                          </button>
                        </div>
                      </div>

                      {/* Contextual Role Option */}
                      {detectedAccount?.role === 'manager' && (
                        <div>
                          <label className="text-[11px] font-bold uppercase tracking-wider text-slate-600">
                            Open Manager Workspace
                          </label>
                          <div className="mt-1.5 grid grid-cols-2 gap-2">
                            <button
                              type="button"
                              onClick={() => setManagerDestination('dashboard')}
                              className={`rounded-xl border p-2.5 text-left transition cursor-pointer ${
                                managerDestination === 'dashboard'
                                  ? 'border-slate-900 bg-slate-900 text-white'
                                  : 'border-slate-200 bg-slate-50 text-slate-700'
                              }`}
                            >
                              <div className="text-xs font-bold">7-Page Dashboard</div>
                              <div className={`text-[10px] ${managerDestination === 'dashboard' ? 'text-slate-300' : 'text-slate-500'}`}>
                                Analytics, Stock &amp; RBAC
                              </div>
                            </button>
                            <button
                              type="button"
                              onClick={() => setManagerDestination('pos')}
                              className={`rounded-xl border p-2.5 text-left transition cursor-pointer ${
                                managerDestination === 'pos'
                                  ? 'border-slate-900 bg-slate-900 text-white'
                                  : 'border-slate-200 bg-slate-50 text-slate-700'
                              }`}
                            >
                              <div className="text-xs font-bold">Floor POS Mode</div>
                              <div className={`text-[10px] ${managerDestination === 'pos' ? 'text-slate-300' : 'text-slate-500'}`}>
                                Void &amp; Price Override
                              </div>
                            </button>
                          </div>
                        </div>
                      )}

                      {detectedAccount?.role === 'cashier' && detectedAccount.active && (
                        <div>
                          <label className="text-[11px] font-bold uppercase tracking-wider text-slate-600">
                            Assign POS Counter
                          </label>
                          <select
                            value={selectedCounter}
                            onChange={(e) => setSelectedCounter(e.target.value)}
                            className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs font-semibold text-slate-900 outline-none focus:border-[#C8102E] focus:bg-white"
                          >
                            <option value="Counter #1 (POS Terminal)">Counter #1 — Express Billing</option>
                            <option value="Counter #2 (POS Terminal)">Counter #2 — Produce &amp; Main</option>
                            <option value="Counter #3 (POS Terminal)">Counter #3 — Online Order Desk</option>
                          </select>
                        </div>
                      )}
                    </>
                  )}

                  {mode === 'offline-pin' && (
                    <div className="space-y-3 rounded-2xl border border-amber-200 bg-amber-50/70 p-4">
                      <div className="flex items-start gap-2 text-xs text-amber-950">
                        <WifiOff className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
                        <span>
                          <strong>Offline Shift Login (FR-1.1):</strong> Unlock local SQLite POS terminal with 4-digit PIN when store Wi-Fi is down.
                        </span>
                      </div>
                      <div className="relative">
                        <KeyRound className="absolute left-3 top-2.5 h-4 w-4 text-amber-600" />
                        <input
                          type="password"
                          maxLength={4}
                          value={offlinePin}
                          onChange={(e) => {
                            setOfflinePin(e.target.value.replace(/\D/g, ''));
                            setError(null);
                          }}
                          placeholder="1234 or 9999"
                          className="w-full rounded-xl border border-amber-300 bg-white py-2.5 pl-9 pr-3 font-mono-num text-sm font-bold tracking-[0.35em] text-slate-900"
                        />
                      </div>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => setOfflinePin('1234')}
                          className="rounded-lg bg-white px-2.5 py-1 text-[11px] font-bold text-slate-700 ring-1 ring-amber-200 cursor-pointer"
                        >
                          Cashier PIN: 1234
                        </button>
                        <button
                          type="button"
                          onClick={() => setOfflinePin('9999')}
                          className="rounded-lg bg-white px-2.5 py-1 text-[11px] font-bold text-slate-700 ring-1 ring-amber-200 cursor-pointer"
                        >
                          Manager PIN: 9999
                        </button>
                      </div>
                    </div>
                  )}

                  {mode === 'register' && (
                    <div className="space-y-2.5">
                      <div className="grid gap-2.5 sm:grid-cols-2">
                        <div>
                          <label className="text-[11px] font-bold text-slate-600">Full Name</label>
                          <input
                            type="text"
                            value={regName}
                            onChange={(e) => setRegName(e.target.value)}
                            placeholder="e.g. Aisha Perera"
                            className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold outline-none focus:border-emerald-700 focus:bg-white"
                          />
                        </div>
                        <div>
                          <label className="text-[11px] font-bold text-slate-600">Phone</label>
                          <input
                            type="text"
                            value={regPhone}
                            onChange={(e) => setRegPhone(e.target.value)}
                            placeholder="077-XXX-XXXX"
                            className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold outline-none focus:border-emerald-700 focus:bg-white"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="text-[11px] font-bold text-slate-600">Email</label>
                        <input
                          type="email"
                          value={regEmail}
                          onChange={(e) => setRegEmail(e.target.value)}
                          placeholder="you@gmail.com"
                          className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold outline-none focus:border-emerald-700 focus:bg-white"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-bold text-slate-600">Delivery Address</label>
                        <input
                          type="text"
                          value={regAddress}
                          onChange={(e) => setRegAddress(e.target.value)}
                          placeholder="No. 15, Ward Place, Colombo 07"
                          className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold outline-none focus:border-emerald-700 focus:bg-white"
                        />
                      </div>
                    </div>
                  )}

                  {error && (
                    <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-900">
                      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                      <div>
                        <div className="font-bold">Login Failed (HTTP {error.code})</div>
                        <div className="mt-0.5 text-[11px]">{error.message}</div>
                      </div>
                    </div>
                  )}

                  <button
                    type="submit"
                    className={`flex w-full items-center justify-center gap-2 rounded-xl py-3 text-xs font-extrabold text-white shadow-md transition cursor-pointer ${
                      mode === 'register'
                        ? 'bg-emerald-800 hover:bg-emerald-900'
                        : 'bg-[#C8102E] hover:bg-[#A60D26]'
                    }`}
                  >
                    {mode === 'register' ? (
                      <>
                        <UserPlus className="h-4 w-4" />
                        <span>Create Customer Account &amp; Open Store</span>
                      </>
                    ) : mode === 'offline-pin' ? (
                      <>
                        <KeyRound className="h-4 w-4" />
                        <span>Unlock Offline POS Shift</span>
                      </>
                    ) : (
                      <>
                        <span>Login &amp; Open Workspace</span>
                        <ArrowRight className="h-4 w-4" />
                      </>
                    )}
                  </button>
                </form>

                {/* Guest Customer Direct Access */}
                <button
                  type="button"
                  onClick={continueAsGuestCustomer}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50/70 py-2.5 text-xs font-bold text-emerald-900 transition hover:bg-emerald-100 cursor-pointer"
                >
                  <Store className="h-4 w-4 text-emerald-700" />
                  <span>Browse Customer Storefront as Guest (No Login)</span>
                </button>

                {/* Hardcoded Application Credentials Reference (from src/data/authUsers.js) */}
                <div className="border-t border-slate-100 pt-3.5">
                  <div className="flex items-center justify-between text-[10.5px] font-bold uppercase tracking-wider text-slate-400">
                    <span>Application Credentials (src/data/authUsers.js)</span>
                    <span className="font-normal normal-case">Click to fill / login</span>
                  </div>
                  <div className="mt-2 grid grid-cols-1 gap-1.5">
                    {[
                      { label: 'Cashier', user: 'cashier', pass: '1234', sub: 'Nimali Perera → Counter POS', tone: 'bg-red-50 text-[#C8102E]' },
                      { label: 'Manager', user: 'manager', pass: '1234', sub: 'Kasun Silva → 7-Page Dashboard', tone: 'bg-slate-900 text-amber-300' },
                      { label: 'Customer', user: 'customer', pass: '1234', sub: 'Dinesh Fernando → Online Store', tone: 'bg-emerald-50 text-emerald-800' },
                      { label: 'Disabled', user: 'suresh', pass: '1234', sub: 'Suresh Kumar → Test HTTP 403 Block', tone: 'bg-red-100 text-red-700' },
                    ].map((cred) => (
                      <div
                        key={cred.user}
                        className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs hover:bg-white"
                      >
                        <button
                          type="button"
                          onClick={() => quickLogin(cred.user, cred.pass, false)}
                          className="min-w-0 flex-1 text-left cursor-pointer"
                        >
                          <div className="flex items-center gap-2">
                            <span className={`rounded px-1.5 py-0.5 text-[9.5px] font-extrabold uppercase ${cred.tone}`}>
                              {cred.label}
                            </span>
                            <span className="font-mono-num text-xs font-extrabold text-slate-900">
                              {cred.user} / {cred.pass}
                            </span>
                          </div>
                          <div className="mt-0.5 truncate text-[10.5px] text-slate-500">{cred.sub}</div>
                        </button>
                        <button
                          type="button"
                          onClick={() => quickLogin(cred.user, cred.pass, true)}
                          className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-slate-900 px-2.5 py-1.5 text-[10.5px] font-bold text-white hover:bg-[#C8102E] cursor-pointer"
                        >
                          <Zap className="h-3 w-3" /> Go
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* LEFT: ROLE ACCESS BLUEPRINT & PERMISSION MATRIX */}
          <section className="order-2 space-y-5 lg:order-1 lg:col-span-7">
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-full bg-red-50 px-3 py-1 text-[11px] font-bold text-[#C8102E]">
                  Role-Based Access &amp; Priority Navigation
                </span>
                <span className="flex items-center gap-1 text-[11px] font-semibold text-emerald-700">
                  <Wifi className="h-3.5 w-3.5" /> Offline-Ready App
                </span>
              </div>

              <h2 className="mt-3 font-display text-2xl font-extrabold tracking-tight text-slate-900">
                3 User Roles — Dedicated Pages by Operational Priority
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                Log in with any role on the right to enter that user’s isolated workspace. Every action stays live across logins — place an order as <strong>Customer</strong>, sign out, and sign in as <strong>Cashier</strong> to verify it immediately.
              </p>

              <div className="mt-5 space-y-3">
                {ROLE_CARDS.map((card) => {
                  const Icon = card.icon;
                  const active = detectedAccount?.role === card.id;
                  return (
                    <button
                      key={card.id}
                      type="button"
                      onClick={() => quickLogin(card.username, card.password, false)}
                      className={`w-full rounded-2xl border p-4 text-left transition cursor-pointer ${
                        active
                          ? 'border-slate-900 bg-slate-50/70 ring-2 ring-slate-900/10'
                          : 'border-slate-200 bg-white hover:border-slate-400'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${card.iconBg}`}>
                            <Icon className="h-5 w-5" />
                          </div>
                          <div>
                            <div className="font-display text-sm font-extrabold text-slate-900">{card.title}</div>
                            <div className="text-[11px] font-semibold text-slate-500">{card.subtitle}</div>
                          </div>
                        </div>
                        <span className="rounded-lg bg-slate-100 px-2.5 py-1 font-mono-num text-[11px] font-bold text-slate-700">
                          {card.username} / {card.password}
                        </span>
                      </div>

                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {card.screens.map((s) => (
                          <span
                            key={s}
                            className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-0.5 text-[10.5px] font-semibold text-slate-700"
                          >
                            {s}
                          </span>
                        ))}
                      </div>
                      <p className="mt-2 text-[11px] text-slate-500">{card.note}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Collapsible Permission Matrix */}
            <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xs">
              <button
                type="button"
                onClick={() => setShowMatrix((v) => !v)}
                className="flex w-full items-center justify-between px-6 py-4 text-left hover:bg-slate-50 cursor-pointer"
              >
                <div>
                  <div className="font-display text-sm font-extrabold text-slate-900">
                    Role Permission Matrix (10 Modules)
                  </div>
                  <div className="text-[11px] text-slate-500">
                    Click to inspect Allow / Monitor / 403 Block rules per role
                  </div>
                </div>
                <span className="inline-flex items-center gap-1 rounded-xl bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-700">
                  {showMatrix ? 'Hide' : 'View'}
                  {showMatrix ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                </span>
              </button>

              {showMatrix && (
                <div className="overflow-x-auto border-t border-slate-200">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 text-[10.5px] uppercase tracking-wider text-slate-500">
                      <tr>
                        <th className="px-5 py-2.5 font-bold">Module</th>
                        <th className="px-3 py-2.5 text-center font-bold">Cashier</th>
                        <th className="px-3 py-2.5 text-center font-bold">Manager</th>
                        <th className="px-3 py-2.5 text-center font-bold">Customer</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {PERMISSION_MATRIX.map((row) => (
                        <tr key={row.module} className="hover:bg-slate-50/70">
                          <td className="px-5 py-2 font-semibold text-slate-800">{row.module}</td>
                          <td className="px-3 py-2 text-center">{renderCell(row.cashier)}</td>
                          <td className="px-3 py-2 text-center">{renderCell(row.manager)}</td>
                          <td className="px-3 py-2 text-center">{renderCell(row.customer)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
