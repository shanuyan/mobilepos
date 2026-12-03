import React, { createContext, useContext, useState, useCallback } from 'react';
import { CATALOG_PRODUCTS } from '../data/catalogData';
import { INITIAL_STAFF_ACCOUNTS, INITIAL_CUSTOMER_ACCOUNT } from '../data/authUsers';

const PrototypeContext = createContext(null);

const makeIdempotencyKey = () => {
  const hex = () => Math.floor(Math.random() * 65536).toString(16).padStart(4, '0');
  return `idem_${hex()}_${hex()}_${Date.now().toString(36).slice(-4)}`;
};

// Soft Web Audio chime for incoming online web orders (FR-5.3)
const playOrderChime = () => {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    [660, 880].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.14);
      gain.gain.setValueAtTime(0.08, now + i * 0.14);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.14 + 0.28);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.14);
      osc.stop(now + i * 0.14 + 0.3);
    });
  } catch {
    // Ignore autoplay blocks gracefully
  }
};

const INITIAL_GRADE_EVENTS = [
  {
    id: 'GRD-2091',
    timestamp: 'Today 18:12',
    cashier: 'Nimali Perera',
    item: 'Ambul Banana (Local)',
    weightGrams: 750,
    staleProb: 0.56,
    confidence: 0.89,
    modelGrade: 'B',
    finalGrade: 'B',
    markdownPct: 20,
    action: 'Auto Markdown (−20%)',
    overrideReason: null,
    syncStatus: 'Synced',
  },
  {
    id: 'GRD-2090',
    timestamp: 'Today 17:48',
    cashier: 'Nimali Perera',
    item: 'Nuwara Eliya Red Tomatoes',
    weightGrams: 500,
    staleProb: 0.92,
    confidence: 0.94,
    modelGrade: 'C',
    finalGrade: 'C',
    markdownPct: 0,
    action: 'Blocked & Discarded',
    overrideReason: null,
    syncStatus: 'Synced',
  },
  {
    id: 'GRD-2089',
    timestamp: 'Today 17:19',
    cashier: 'Kasun Silva (Mgr)',
    item: 'Royal Gala Red Apples',
    weightGrams: 1000,
    staleProb: 0.43,
    confidence: 0.56,
    modelGrade: 'MANUAL',
    finalGrade: 'A',
    markdownPct: 0,
    action: 'Cashier Override → A',
    overrideReason: 'Plastic bag glare / lighting reflection',
    syncStatus: 'Synced',
  },
  {
    id: 'GRD-2088',
    timestamp: 'Today 16:40',
    cashier: 'Nimali Perera',
    item: 'Green Bell Capsicum',
    weightGrams: 250,
    staleProb: 0.49,
    confidence: 0.84,
    modelGrade: 'B',
    finalGrade: 'B',
    markdownPct: 20,
    action: 'Auto Markdown (−20%)',
    overrideReason: null,
    syncStatus: 'Synced',
  },
];

const INITIAL_ONLINE_ORDERS = [
  {
    id: 'ORD-8421',
    customerName: 'Kavindi Jayasinghe',
    phone: '077-482-1904',
    address: 'No. 42, Ward Place, Colombo 07',
    placedAt: '18:34',
    paymentMethod: 'Simulated LankaQR',
    paymentVerified: true,
    status: 'placed',
    items: [
      { name: 'Sri Lankan Fish Curry Kit (Bundle)', qtyLabel: '1 bundle', price: 1990 },
      { name: 'Ambul Banana (Local)', qtyLabel: '1 kg • Grade A', price: 380 },
      { name: 'Kotmale Fresh Milk 1L', qtyLabel: '2 × 1L', price: 1040 },
    ],
    total: 3410,
  },
  {
    id: 'ORD-8418',
    customerName: 'Tharindu Bandara',
    phone: '071-905-3312',
    address: '18/2 Rosmead Place, Colombo 07',
    placedAt: '18:10',
    paymentMethod: 'Cash on Delivery',
    paymentVerified: false,
    status: 'verified',
    items: [
      { name: 'Kiribath & Lunu Miris Kit (Bundle)', qtyLabel: '1 bundle', price: 1190 },
      { name: 'Artisan Roast Paan (Sliced)', qtyLabel: '2 loaves', price: 520 },
    ],
    total: 1710,
  },
  {
    id: 'ORD-8412',
    customerName: 'Fathima Rizwan',
    phone: '076-221-8890',
    address: 'In-Store Counter Pickup',
    placedAt: '17:45',
    paymentMethod: 'Simulated LankaQR',
    paymentVerified: true,
    status: 'ready_for_dispatch',
    items: [
      { name: 'Fresh Tropical Fruit Box (Bundle)', qtyLabel: '1 bundle', price: 2150 },
      { name: 'Richlife Buffalo Curd 900g', qtyLabel: '1 pot', price: 690 },
    ],
    total: 2840,
  },
];

const INITIAL_SALES = [
  {
    id: 'POS-9041',
    idempotencyKey: 'idem_a94f_2c10_k81p',
    version: 1,
    timestamp: '18:22',
    cashier: 'Nimali Perera',
    paymentMethod: 'Cash',
    subtotal: 1880,
    markdownTotal: 76,
    tax: 144,
    total: 1948,
    syncStatus: 'Synced',
    lines: [
      { name: 'Ambul Banana (Local)', meta: '1 kg • Grade B (−20%)', originalPrice: 380, finalPrice: 304, grade: 'B', discountPct: 20 },
      { name: 'Kotmale Fresh Milk 1L', meta: '2 × 1L carton', originalPrice: 1040, finalPrice: 1040, grade: null, discountPct: 0 },
      { name: 'MD Roasted Curry Powder 250g', meta: '1 × 250g', originalPrice: 460, finalPrice: 460, grade: null, discountPct: 0 },
    ],
  },
  {
    id: 'POS-9040',
    idempotencyKey: 'idem_4d8b_9e31_k79m',
    version: 1,
    timestamp: '17:58',
    cashier: 'Nimali Perera',
    paymentMethod: 'Simulated LankaQR',
    subtotal: 2635,
    markdownTotal: 0,
    tax: 211,
    total: 2846,
    syncStatus: 'Synced',
    lines: [
      { name: 'Bairaha Chicken Curry Cut 1kg', meta: '1 pack', originalPrice: 1380, finalPrice: 1380, grade: null, discountPct: 0 },
      { name: 'Nuwara Eliya Red Tomatoes', meta: '500 g • Grade A', originalPrice: 270, finalPrice: 270, grade: 'A', discountPct: 0 },
      { name: 'Richlife Buffalo Curd 900g', meta: '1 pot', originalPrice: 690, finalPrice: 690, grade: null, discountPct: 0 },
      { name: 'Araliya Red Kekulu Rice 1kg', meta: '1 pack', originalPrice: 295, finalPrice: 295, grade: null, discountPct: 0 },
    ],
  },
];

export function PrototypeProvider({ children }) {
  // 'login' | 'hub' | 'pos' | 'portal' | 'dashboard'
  const [activeApp, setActiveApp] = useState('login');
  const [frMapOpen, setFrMapOpen] = useState(false);

  // Active authenticated session (null = on Login Portal)
  const [authUser, setAuthUser] = useState(null);

  // Staff accounts list (from src/data/authUsers.js — Manager can toggle active & add accounts!)
  const [staffAccounts, setStaffAccounts] = useState(INITIAL_STAFF_ACCOUNTS);

  // Customer shopper profile (from src/data/authUsers.js)
  const [customerProfile, setCustomerProfile] = useState(INITIAL_CUSTOMER_ACCOUNT);

  const [toast, setToast] = useState(null);
  const showToast = useCallback((message, tone = 'neutral') => {
    const id = Date.now();
    setToast({ id, message, tone });
    setTimeout(() => {
      setToast((prev) => (prev && prev.id === id ? null : prev));
    }, 3600);
  }, []);

  // FR-3 Manager-Configurable Markdown Policy (live-synced across all 3 apps!)
  const [markdownPolicy, setMarkdownPolicy] = useState({
    gradeBDiscountPct: 20,
    blockGradeC: true,
    abThreshold: 0.35,
    bcThreshold: 0.72,
    minConfidence: 0.65,
    policyVersion: 4,
    lastUpdated: 'Today 18:00',
  });

  const updateMarkdownPolicy = useCallback(
    (updates) => {
      setMarkdownPolicy((prev) => ({
        ...prev,
        ...updates,
        policyVersion: prev.policyVersion + 1,
        lastUpdated: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      }));
      showToast('Markdown rule pushed live to POS terminals & Web Portal (no app reinstall)', 'success');
    },
    [showToast]
  );

  // FR-1 Mobile POS State
  const [isOffline, setIsOffline] = useState(false);
  const [staffRole, setStaffRoleState] = useState('cashier'); // 'cashier' | 'manager'
  const [posLocked, setPosLocked] = useState(false);
  const [posLang, setPosLang] = useState('en'); // 'en' | 'si' | 'ta'
  const [posTab, setPosTab] = useState('bill'); // Cashier: 'bill'|'grade'|'orders'|'sync' ; Manager: 'mgr-home'|'mgr-forecast'|'mgr-audit'|'bill'
  const [activeGraderScenarioId, setActiveGraderScenarioId] = useState('SCN-B');

  // Live Catalogue state (Manager can edit prices & restock — reflects live in Customer Portal & POS!)
  const [products, setProducts] = useState(CATALOG_PRODUCTS);

  const setStaffRole = useCallback((role) => {
    setStaffRoleState(role);
    setPosTab(role === 'manager' ? 'mgr-home' : 'bill');
  }, []);

  const updateProduct = useCallback(
    (productId, updates) => {
      setProducts((prev) =>
        prev.map((p) => {
          if (p.id !== productId) return p;
          const nextStock = updates.stockQty !== undefined ? Math.max(0, Number(updates.stockQty)) : p.stockQty;
          const nextStatus =
            nextStock === 0 ? 'out_of_stock' : nextStock <= 10 ? 'low_stock' : 'in_stock';
          return {
            ...p,
            ...updates,
            stockQty: nextStock,
            stockStatus: nextStatus,
          };
        })
      );
      showToast('Catalogue updated live across POS & Customer Web Portal', 'success');
    },
    [showToast]
  );

  const addNewProduct = useCallback(
    (prod) => {
      const stockNum = Math.max(0, Number(prod.stockQty) || 0);
      const created = {
        id: `PRD-${String(products.length + 1).padStart(3, '0')}`,
        barcode: prod.isLoose ? null : prod.barcode || `479202400${Math.floor(1000 + Math.random() * 8999)}`,
        plu: prod.isLoose ? String(4100 + products.length) : null,
        name: prod.name.trim(),
        category: prod.category,
        forecastFamily: prod.forecastFamily || 'PRODUCE',
        isLoose: Boolean(prod.isLoose),
        unitLabel: prod.isLoose ? 'per kg' : prod.unitLabel || '1 pack',
        pricePerUnit: Math.max(10, Number(prod.pricePerUnit) || 100),
        stockQty: stockNum,
        stockStatus: stockNum === 0 ? 'out_of_stock' : stockNum <= 10 ? 'low_stock' : 'in_stock',
        grade: prod.isLoose ? 'A' : null,
        art: prod.isLoose ? 'banana-a' : 'rice',
        origin: prod.origin || 'Colombo 07 Store',
        visionSupported: Boolean(prod.isLoose),
      };
      setProducts((prev) => [created, ...prev]);
      showToast(`Added "${created.name}" to Master Catalogue (live in POS & Portal)`, 'success');
    },
    [products.length, showToast]
  );

  const addStaffAccount = useCallback(
    ({ name, email, role, counter }) => {
      const slug = name.trim().toLowerCase().split(/\s+/)[0] || `staff${staffAccounts.length + 1}`;
      const next = {
        id: `USR-${String(staffAccounts.length + 1).padStart(2, '0')}`,
        username: slug,
        name: name.trim(),
        email: email.trim(),
        password: '1234',
        altPassword: role === 'manager' ? 'mgr123' : 'pos123',
        pin: String(1000 + staffAccounts.length * 1111).slice(0, 4),
        role,
        counter: counter || (role === 'manager' ? 'Dashboard & POS' : 'Counter #3 (POS Terminal)'),
        active: true,
        lastLogin: 'Just created',
      };
      setStaffAccounts((prev) => [...prev, next]);
      showToast(`Created ${role} account: username "${next.username}" / password "${next.password}"`, 'success');
    },
    [staffAccounts.length, showToast]
  );

  // Unified Role-Based Authentication Actions (supports short usernames OR full emails!)
  const loginStaff = useCallback(
    ({ email, password, selectedCounter, managerDestination = 'dashboard' }) => {
      const normalized = (email || '').trim().toLowerCase();
      const staff = staffAccounts.find(
        (s) =>
          s.email.toLowerCase() === normalized ||
          (s.username && s.username.toLowerCase() === normalized)
      );
      if (!staff) {
        return {
          ok: false,
          code: '401',
          message: 'Unknown username or email. Try "cashier", "manager", or "customer" with password "1234".',
        };
      }
      if (!staff.active) {
        return {
          ok: false,
          code: '403',
          message: `Account deactivated for ${staff.name}. Contact Store Manager (Kasun Silva) to re-enable access.`,
        };
      }
      const pwd = (password || '').trim();
      const validPass = pwd === staff.password || (staff.altPassword && pwd === staff.altPassword);
      if (!validPass) {
        return {
          ok: false,
          code: '401',
          message: `Incorrect password for ${staff.username || staff.email}. Use "${staff.password}".`,
        };
      }

      const nowStr = `Today ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
      const assignedCounter =
        staff.role === 'manager'
          ? 'Colombo 07 Branch Supervisor'
          : selectedCounter || staff.counter;

      setStaffAccounts((prev) =>
        prev.map((s) => (s.id === staff.id ? { ...s, lastLogin: nowStr, counter: assignedCounter } : s))
      );

      const session = {
        id: staff.id,
        username: staff.username,
        name: staff.name,
        email: staff.email,
        role: staff.role, // 'cashier' | 'manager'
        counter: assignedCounter,
        authMode: 'Verified Login Session',
        signedInAt: nowStr,
      };
      setAuthUser(session);
      setStaffRole(staff.role);
      setPosLocked(false);

      if (staff.role === 'manager') {
        if (managerDestination === 'pos') {
          setPosTab('mgr-home');
          setActiveApp('pos');
        } else {
          setActiveApp('dashboard');
        }
        showToast(`Welcome ${staff.name} — Opened Store Manager ${managerDestination === 'pos' ? 'Floor POS' : 'Dashboard'}`, 'success');
      } else {
        setPosTab('bill');
        setActiveApp('pos');
        showToast(`Signed in as ${staff.name} (${assignedCounter})`, 'success');
      }

      return { ok: true, user: session };
    },
    [staffAccounts, setStaffRole, showToast]
  );

  const loginUnified = useCallback(
    ({ identifier, password, selectedCounter, managerDestination = 'dashboard' }) => {
      const norm = (identifier || '').trim().toLowerCase();
      if (!norm) {
        return { ok: false, code: '400', message: 'Please enter a username or email (e.g., cashier, manager, customer).' };
      }

      // Check Customer credentials first if matching customer username or email
      const isCustomerMatch =
        norm === (customerProfile.username || 'customer').toLowerCase() ||
        norm === customerProfile.email.toLowerCase();

      if (isCustomerMatch) {
        const pwd = (password || '').trim();
        const validPass =
          pwd === (customerProfile.password || '1234') ||
          (customerProfile.altPassword && pwd === customerProfile.altPassword);
        if (!validPass) {
          return {
            ok: false,
            code: '401',
            message: `Incorrect password for customer. Use "${customerProfile.password || '1234'}".`,
          };
        }
        setCustomerProfile((prev) => ({ ...prev, isGuest: false }));
        const session = {
          id: customerProfile.id || 'CUST-01',
          username: customerProfile.username || 'customer',
          name: customerProfile.name,
          email: customerProfile.email,
          role: 'customer',
          counter: 'Colombo 07 Online Store',
          authMode: 'Customer Login Session',
          signedInAt: `Today ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`,
        };
        setAuthUser(session);
        setActiveApp('portal');
        showToast(`Welcome ${customerProfile.name} — Opened Customer Storefront`, 'success');
        return { ok: true, user: session };
      }

      // Otherwise authenticate against Staff accounts (Cashier / Store Manager)
      return loginStaff({
        email: identifier,
        password,
        selectedCounter,
        managerDestination,
      });
    },
    [customerProfile, loginStaff, showToast]
  );

  const loginStaffOfflinePin = useCallback(
    ({ pin, selectedCounter }) => {
      const staff = staffAccounts.find((s) => s.pin === (pin || '').trim());
      if (!staff) {
        return {
          ok: false,
          code: '401',
          message: 'Invalid 4-digit Shift PIN. Demo PINs: 1234 (Cashier Nimali) or 9999 (Manager Kasun).',
        };
      }
      if (!staff.active) {
        return {
          ok: false,
          code: '403',
          message: `Cached token revoked for ${staff.name}. Contact Store Manager.`,
        };
      }

      const nowStr = `Today ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
      const session = {
        id: staff.id,
        name: staff.name,
        email: staff.email,
        role: staff.role,
        counter: staff.role === 'manager' ? 'Floor Mode (Offline)' : selectedCounter || staff.counter,
        authMode: 'Cached JWT (24h Offline Shift)',
        signedInAt: nowStr,
      };
      setIsOffline(true);
      setAuthUser(session);
      setStaffRole(staff.role);
      setPosLocked(false);
      setPosTab(staff.role === 'manager' ? 'mgr-home' : 'bill');
      setActiveApp('pos');
      showToast(`Offline Shift Unlocked for ${staff.name} (Cached JWT verified in SQLite)`, 'warning');
      return { ok: true, user: session };
    },
    [staffAccounts, setStaffRole, showToast]
  );

  const loginCustomer = useCallback(
    ({ email, password }) => {
      const normalized = (email || '').trim().toLowerCase();
      if (!normalized || !normalized.includes('@')) {
        return { ok: false, code: '400', message: 'Please enter a valid customer email address.' };
      }
      if (!password || password.trim().length < 4) {
        return { ok: false, code: '401', message: 'Password must be at least 4 characters (demo: cust123).' };
      }

      const isDemo = normalized === customerProfile.email.toLowerCase();
      const displayName = isDemo
        ? customerProfile.name
        : normalized.split('@')[0].replace(/[._-]/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());

      setCustomerProfile((prev) => ({
        ...prev,
        name: displayName,
        email: email.trim(),
        isGuest: false,
      }));
      const session = {
        id: 'CUST-01',
        name: displayName,
        email: email.trim(),
        role: 'customer',
        counter: 'Colombo 07 Online Store',
        authMode: 'Customer Session (Web)',
        signedInAt: `Today ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`,
      };
      setAuthUser(session);
      setActiveApp('portal');
      showToast(`Welcome back, ${displayName} — Loaded saved address & order tracker`, 'success');
      return { ok: true, user: session };
    },
    [customerProfile.email, customerProfile.name, showToast]
  );

  const registerCustomer = useCallback(
    ({ name, email, phone, address }) => {
      if (!name?.trim() || !email?.trim()) {
        return { ok: false, code: '400', message: 'Please enter your name and email to create a shopper account.' };
      }
      setCustomerProfile((prev) => ({
        ...prev,
        name: name.trim(),
        email: email.trim(),
        phone: phone?.trim() || prev.phone,
        address: address?.trim() || prev.address,
        isGuest: false,
      }));
      const session = {
        id: 'CUST-NEW',
        name: name.trim(),
        email: email.trim(),
        role: 'customer',
        counter: 'Colombo 07 Online Store',
        authMode: 'Customer Account (New)',
        signedInAt: `Today ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`,
      };
      setAuthUser(session);
      setActiveApp('portal');
      showToast(`Account created for ${name.trim()} — Ready to shop Food City Online`, 'success');
      return { ok: true, user: session };
    },
    [showToast]
  );

  const continueAsGuestCustomer = useCallback(() => {
    setCustomerProfile((prev) => ({ ...prev, isGuest: true }));
    setAuthUser({
      id: 'GUEST',
      name: 'Guest Shopper',
      email: 'No login required to browse',
      role: 'customer',
      isGuest: true,
      counter: 'Public Storefront',
      authMode: 'Guest Browsing',
      signedInAt: `Today ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`,
    });
    setActiveApp('portal');
    showToast('Entered Storefront as Guest Shopper — browse & add recipe kits freely', 'neutral');
  }, [showToast]);

  const logout = useCallback(() => {
    const prevName = authUser?.name;
    setAuthUser(null);
    setPosLocked(false);
    setActiveApp('login');
    showToast(prevName ? `Signed out ${prevName} — Returned to Login Portal` : 'Returned to Login Portal', 'neutral');
  }, [authUser?.name, showToast]);

  const toggleStaffActive = useCallback(
    (staffId) => {
      setStaffAccounts((prev) =>
        prev.map((s) => (s.id === staffId ? { ...s, active: !s.active } : s))
      );
      showToast('Updated staff shift access status', 'neutral');
    },
    [showToast]
  );

  const voidCompletedSale = useCallback(
    (saleId) => {
      setSalesHistory((prev) =>
        prev.map((s) => (s.id === saleId ? { ...s, isVoided: !s.isVoided } : s))
      );
      showToast(`Sale ${saleId} void status updated by Store Manager`, 'warning');
    },
    [showToast]
  );

  const [posBasket, setPosBasket] = useState([
    {
      lineId: 'L-INIT-1',
      name: 'Kotmale Fresh Milk 1L',
      meta: '1L carton • Barcode',
      qty: 1,
      unitPrice: 520,
      discountPct: 0,
      grade: null,
    },
    {
      lineId: 'L-INIT-2',
      name: 'Ambul Banana (Local)',
      meta: '500 g • AI Grade B',
      qty: 1,
      unitPrice: 190,
      discountPct: 20,
      grade: 'B',
    },
  ]);

  const [salesHistory, setSalesHistory] = useState(INITIAL_SALES);
  const [gradeEvents, setGradeEvents] = useState(INITIAL_GRADE_EVENTS);
  const [onlineOrders, setOnlineOrders] = useState(INITIAL_ONLINE_ORDERS);
  const [latestOrderBanner, setLatestOrderBanner] = useState(null);

  const [portalCart, setPortalCart] = useState([
    {
      cartId: 'C-INIT-1',
      name: 'Ambul Banana (Local)',
      weightLabel: '1 kg',
      grade: 'A',
      unitPrice: 380,
      qty: 1,
      isBundle: false,
    },
  ]);

  const addPosLine = useCallback((line) => {
    setPosBasket((prev) => [
      { ...line, lineId: `L-${Date.now()}-${Math.random().toString(36).slice(2, 5)}` },
      ...prev,
    ]);
  }, []);

  const removePosLine = useCallback((lineId) => {
    setPosBasket((prev) => prev.filter((item) => item.lineId !== lineId));
  }, []);

  const updatePosLineQty = useCallback((lineId, delta) => {
    setPosBasket((prev) =>
      prev
        .map((item) => (item.lineId === lineId ? { ...item, qty: Math.max(0, item.qty + delta) } : item))
        .filter((item) => item.qty > 0)
    );
  }, []);

  const overridePosLinePrice = useCallback((lineId, newPrice) => {
    setPosBasket((prev) =>
      prev.map((item) =>
        item.lineId === lineId ? { ...item, unitPrice: Math.max(10, Number(newPrice) || item.unitPrice), meta: `${item.meta} • Mgr Override` } : item
      )
    );
    showToast('Manager manual price override applied', 'warning');
  }, [showToast]);

  const completePosSale = useCallback(
    (paymentMethod = 'Cash') => {
      if (posBasket.length === 0) return null;
      const subtotal = posBasket.reduce((acc, l) => acc + l.unitPrice * l.qty, 0);
      const markdownTotal = posBasket.reduce(
        (acc, l) => acc + Math.round((l.unitPrice * l.qty * (l.discountPct || 0)) / 100),
        0
      );
      const netBeforeTax = subtotal - markdownTotal;
      const tax = Math.round(netBeforeTax * 0.08);
      const total = netBeforeTax + tax;

      const activeStaffLabel =
        authUser && (authUser.role === 'manager' || authUser.role === 'cashier')
          ? authUser.role === 'manager'
            ? `${authUser.name} (Mgr)`
            : authUser.name
          : staffRole === 'manager'
            ? 'Kasun Silva (Mgr)'
            : 'Nimali Perera';

      const newSale = {
        id: `POS-${9042 + salesHistory.length}`,
        idempotencyKey: makeIdempotencyKey(),
        version: 1,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        cashier: activeStaffLabel,
        paymentMethod,
        subtotal,
        markdownTotal,
        tax,
        total,
        syncStatus: isOffline ? 'Pending (SQLite)' : 'Synced',
        lines: posBasket.map((l) => {
          const orig = l.unitPrice * l.qty;
          const disc = Math.round((orig * (l.discountPct || 0)) / 100);
          return {
            name: l.name,
            meta: l.qty > 1 ? `${l.qty} × ${l.meta}` : l.meta,
            originalPrice: orig,
            finalPrice: orig - disc,
            grade: l.grade,
            discountPct: l.discountPct || 0,
          };
        }),
      };

      setSalesHistory((prev) => [newSale, ...prev]);
      setPosBasket([]);
      showToast(
        isOffline
          ? `Saved in Local SQLite (${newSale.idempotencyKey}) — queued for sync`
          : `Sale ${newSale.id} synced idempotently (0 duplicates)`,
        isOffline ? 'warning' : 'success'
      );
      return newSale;
    },
    [posBasket, salesHistory.length, staffRole, authUser, isOffline, showToast]
  );

  const syncOfflineQueue = useCallback(() => {
    const pendingSales = salesHistory.filter((s) => s.syncStatus !== 'Synced').length;
    const pendingEvents = gradeEvents.filter((g) => g.syncStatus !== 'Synced').length;
    if (isOffline) {
      showToast('Device is Offline (Airplane Mode) — reconnect Wi-Fi to sync', 'warning');
      return 0;
    }
    if (pendingSales === 0 && pendingEvents === 0) {
      showToast('All local SQLite records are already synced with PostgreSQL', 'neutral');
      return 0;
    }
    setSalesHistory((prev) => prev.map((s) => ({ ...s, syncStatus: 'Synced' })));
    setGradeEvents((prev) => prev.map((g) => ({ ...g, syncStatus: 'Synced' })));
    showToast(
      `Idempotent sync complete: ${pendingSales} sale(s) & ${pendingEvents} audit log(s) verified (0 duplicates)`,
      'success'
    );
    return pendingSales;
  }, [salesHistory, gradeEvents, isOffline, showToast]);

  const recordGradeEvent = useCallback(
    (event) => {
      const activeStaffLabel =
        authUser && (authUser.role === 'manager' || authUser.role === 'cashier')
          ? authUser.role === 'manager'
            ? `${authUser.name} (Mgr)`
            : authUser.name
          : staffRole === 'manager'
            ? 'Kasun Silva (Mgr)'
            : 'Nimali Perera';
      const entry = {
        id: `GRD-${2092 + gradeEvents.length}`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        cashier: activeStaffLabel,
        syncStatus: isOffline ? 'Pending (SQLite)' : 'Synced',
        ...event,
      };
      setGradeEvents((prev) => [entry, ...prev]);
      return entry;
    },
    [gradeEvents.length, staffRole, authUser, isOffline]
  );

  const addToPortalCart = useCallback(
    (item) => {
      setPortalCart((prev) => {
        const idx = prev.findIndex((c) => c.name === item.name && c.weightLabel === item.weightLabel);
        if (idx >= 0) {
          const copy = [...prev];
          copy[idx] = { ...copy[idx], qty: copy[idx].qty + 1 };
          return copy;
        }
        return [
          ...prev,
          { ...item, cartId: `C-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`, qty: 1 },
        ];
      });
      showToast(`Added ${item.name} to basket`, 'success');
    },
    [showToast]
  );

  const updatePortalCartQty = useCallback((cartId, delta) => {
    setPortalCart((prev) =>
      prev
        .map((c) => (c.cartId === cartId ? { ...c, qty: Math.max(0, c.qty + delta) } : c))
        .filter((c) => c.qty > 0)
    );
  }, []);

  const placeOnlineOrder = useCallback(
    ({ customerName, phone, address, paymentMethod, fulfillmentMode = 'delivery', deliveryFee = 0 }) => {
      if (portalCart.length === 0) return null;
      const subtotal = portalCart.reduce((acc, item) => acc + item.unitPrice * item.qty, 0);
      const grandTotal = subtotal + (fulfillmentMode === 'delivery' ? deliveryFee : 0);
      const order = {
        id: `ORD-${8422 + onlineOrders.length}`,
        customerName: customerName || 'Dinesh Fernando',
        phone: phone || '077-612-4409',
        address:
          fulfillmentMode === 'pickup'
            ? 'In-Store Counter Pickup (Colombo 07)'
            : address || '24 Horton Place, Colombo 07',
        fulfillmentMode,
        deliveryFee: fulfillmentMode === 'delivery' ? deliveryFee : 0,
        placedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        paymentMethod,
        paymentVerified: paymentMethod.includes('LankaQR'),
        status: 'placed',
        items: portalCart.map((c) => ({
          name: c.name,
          qtyLabel: c.isBundle ? `${c.qty} bundle` : `${c.qty} × ${c.weightLabel}`,
          price: c.unitPrice * c.qty,
        })),
        total: grandTotal,
      };
      setOnlineOrders((prev) => [order, ...prev]);
      setLatestOrderBanner(order);
      setPortalCart([]);
      playOrderChime();
      showToast(`Order ${order.id} confirmed! Track status live in My Orders.`, 'success');
      return order;
    },
    [portalCart, onlineOrders.length, showToast]
  );

  const simulateIncomingOrder = useCallback(() => {
    const order = {
      id: `ORD-${8422 + onlineOrders.length}`,
      customerName: 'Anushka Senanayake',
      phone: '077-318-9902',
      address: '11 Gregory’s Road, Colombo 07',
      placedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      paymentMethod: 'Simulated LankaQR',
      paymentVerified: true,
      status: 'placed',
      items: [
        { name: 'Sri Lankan Fish Curry Kit (Bundle)', qtyLabel: '1 bundle', price: 1990 },
        { name: 'Nuwara Eliya Red Tomatoes', qtyLabel: '500 g • Grade A', price: 270 },
      ],
      total: 2260,
    };
    setOnlineOrders((prev) => [order, ...prev]);
    setLatestOrderBanner(order);
    playOrderChime();
    showToast(`New Web Order ${order.id} received via WebSocket (<1.2s)`, 'warning');
  }, [onlineOrders.length, showToast]);

  const updateOrderStatus = useCallback(
    (orderId, newStatus) => {
      setOnlineOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o))
      );
      if (latestOrderBanner && latestOrderBanner.id === orderId) {
        setLatestOrderBanner(null);
      }
      const label =
        newStatus === 'verified'
          ? 'Verified by Cashier'
          : newStatus === 'ready_for_dispatch'
            ? 'Ready for Dispatch'
            : 'Rejected';
      showToast(`Order ${orderId} → ${label}`, newStatus === 'rejected' ? 'warning' : 'success');
    },
    [latestOrderBanner, showToast]
  );

  const pendingSyncCount = salesHistory.filter((s) => s.syncStatus !== 'Synced').length;
  const unreadOrdersCount = onlineOrders.filter((o) => o.status === 'placed').length;

  return (
    <PrototypeContext.Provider
      value={{
        activeApp,
        setActiveApp,
        authUser,
        setAuthUser,
        loginUnified,
        loginStaff,
        loginStaffOfflinePin,
        loginCustomer,
        registerCustomer,
        continueAsGuestCustomer,
        logout,
        frMapOpen,
        setFrMapOpen,
        toast,
        showToast,
        markdownPolicy,
        updateMarkdownPolicy,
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
        activeGraderScenarioId,
        setActiveGraderScenarioId,
        posBasket,
        addPosLine,
        removePosLine,
        updatePosLineQty,
        overridePosLinePrice,
        completePosSale,
        voidCompletedSale,
        products,
        updateProduct,
        addNewProduct,
        staffAccounts,
        addStaffAccount,
        toggleStaffActive,
        customerProfile,
        setCustomerProfile,
        salesHistory,
        pendingSyncCount,
        syncOfflineQueue,
        gradeEvents,
        recordGradeEvent,
        onlineOrders,
        unreadOrdersCount,
        latestOrderBanner,
        setLatestOrderBanner,
        portalCart,
        addToPortalCart,
        updatePortalCartQty,
        placeOnlineOrder,
        simulateIncomingOrder,
        updateOrderStatus,
      }}
    >
      {children}
    </PrototypeContext.Provider>
  );
}

export function usePrototype() {
  const ctx = useContext(PrototypeContext);
  if (!ctx) throw new Error('usePrototype must be used within PrototypeProvider');
  return ctx;
}
