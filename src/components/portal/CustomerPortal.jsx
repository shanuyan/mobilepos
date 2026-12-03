import React, { useState, useRef, useEffect } from 'react';
import {
  Search,
  ShoppingBag,
  ClipboardList,
  MapPin,
  Sparkles,
  Tag,
  Clock,
  Check,
  Plus,
  User,
  Store,
  CheckCircle2,
  PackageCheck,
  XCircle,
  Globe,
  ChevronDown,
  Truck,
  ShieldCheck,
  SlidersHorizontal,
  X,
  Eye,
  LogOut,
  Lock,
} from 'lucide-react';
import { usePrototype } from '../../context/PrototypeContext';
import { RECIPE_BUNDLES, WEIGHT_OPTIONS } from '../../data/catalogData';
import { ProduceArt } from '../ProduceArt';
import { CartCheckoutModal } from './CartCheckoutModal';

const CATEGORIES = ['All', 'Fresh Produce', 'Grade B Save', 'Dairy & Eggs', 'Meat & Seafood', 'Bakery', 'Pantry'];

const BRANCHES = [
  'Colombo 07 — Cinnamon Gardens',
  'Colombo 03 — Kollupitiya',
  'Dehiwala — Galle Road',
];

const UI_TEXT = {
  en: {
    brand: 'Food City Online',
    tagline: 'Fresh Produce & Recipe Kits',
    shop: 'Storefront',
    orders: 'My Orders',
    account: 'Account',
    signIn: 'Sign In',
    basket: 'Basket',
    searchPlaceholder: 'Search fresh produce, dairy, meat, recipe kits...',
    heroPill: 'On-Device AI Freshness Graded • Live Branch Stock',
    heroTitle: 'Fresh Sri Lankan Produce & One-Click Recipe Kits',
    heroCtaBundles: 'Browse 5 Recipe Bundles',
    heroCtaDeals: 'Grade B Save-Waste Deals',
    bundlesEyebrow: 'One-Click Meal Kits',
    bundlesTitle: '5 Curated Sri Lankan Recipe Bundles',
    catalogueTitle: 'Live Supermarket Catalogue',
    add: 'Add',
    soldOut: 'Sold Out',
    viewKit: 'View Kit',
    addKit: '1-Click Add',
    ordersTitle: 'My Orders & Live Status Tracker',
    ordersSub: 'Live status updates from Food City Colombo 07 • Tracking completes at Ready for Dispatch',
  },
  ta: {
    brand: 'புட் சிட்டி ஆன்லைன்',
    tagline: 'புதிய காய்கறிகள் & சமையல் தொகுப்புகள்',
    shop: 'கடை',
    orders: 'என் ஆர்டர்கள்',
    account: 'கணக்கு',
    signIn: 'உள்நுழைக',
    basket: 'கூடை',
    searchPlaceholder: 'காய்கறிகள், பால், அரிசி, சமையல் கிட் தேடுங்கள்...',
    heroPill: 'AI தரப் பரிசோதனை • நேரடி கடை இருப்பு',
    heroTitle: 'புதிய இலங்கை காய்கறிகள் & ஒரே கிளிக் சமையல் தொகுப்புகள்',
    heroCtaBundles: '5 சமையல் தொகுப்புகள்',
    heroCtaDeals: 'கிரேட் B சேமிப்பு சலுகை',
    bundlesEyebrow: 'ஒரே கிளிக் சமையல் கிட்',
    bundlesTitle: '5 சிறப்பு இலங்கை சமையல் தொகுப்புகள்',
    catalogueTitle: 'நேரடி சூப்பர்மார்க்கெட் பொருட்கள்',
    add: 'சேர்',
    soldOut: 'இருப்பில் இல்லை',
    viewKit: 'விபரம்',
    addKit: 'சேர்',
    ordersTitle: 'என் ஆர்டர்கள் & நேரடி நிலை',
    ordersSub: 'கொழும்பு 07 கிளையின் நேரடி நிலை புதுப்பிப்பு • Ready for Dispatch வரை',
  },
  si: {
    brand: 'ෆුඩ් සිටි ඔන්ලයින්',
    tagline: 'නැවුම් එළවළු සහ ආහාර පැකේජ',
    shop: 'වෙළඳසැල',
    orders: 'මගේ ඇණවුම්',
    account: 'ගිණුම',
    signIn: 'පිවිසෙන්න',
    basket: 'බෑගය',
    searchPlaceholder: 'නැවුම් පළතුරු, කිරි, සහල්, ආහාර පැකේජ සොයන්න...',
    heroPill: 'AI නැවුම්බව පරීක්ෂාව • සජීවී තොග',
    heroTitle: 'නැවුම් ශ්‍රී ලාංකික එළවළු සහ එක්-ක්ලික් ආහාර පැකේජ',
    heroCtaBundles: 'ආහාර පැකේජ 5 බලන්න',
    heroCtaDeals: 'Grade B වට්ටම් දීමනා',
    bundlesEyebrow: 'එක්-ක්ලික් ආහාර පැකේජ',
    bundlesTitle: 'ශ්‍රී ලාංකික විශේෂ ආහාර පැකේජ 5',
    catalogueTitle: 'සජීවී සුපිරි වෙළඳසැල් නාමාවලිය',
    add: 'එක් කරන්න',
    soldOut: 'තොග අවසන්',
    viewKit: 'විස්තර',
    addKit: 'එක් කරන්න',
    ordersTitle: 'මගේ ඇණවුම් සහ සජීවී තත්ත්වය',
    ordersSub: 'කොළඹ 07 ශාඛාවේ සජීවී යාවත්කාලීන • Ready for Dispatch දක්වා',
  },
};

export function CustomerPortal() {
  const {
    portalCart,
    addToPortalCart,
    markdownPolicy,
    onlineOrders,
    products,
    customerProfile,
    setCustomerProfile,
    showToast,
  } = usePrototype();

  const [page, setPage] = useState('shop'); // 'shop' | 'orders' | 'account'
  const [lang, setLang] = useState('en'); // 'en' | 'ta' | 'si'
  const [langOpen, setLangOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [sortBy, setSortBy] = useState('featured');
  const [selectedWeights, setSelectedWeights] = useState({});
  const [cartOpen, setCartOpen] = useState(false);
  const [activeBundle, setActiveBundle] = useState(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authTab, setAuthTab] = useState('login'); // 'login' | 'register' | 'forgot'
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authName, setAuthName] = useState('');
  const [authPhone, setAuthPhone] = useState('');
  const [authError, setAuthError] = useState('');
  const [forgotSent, setForgotSent] = useState(false);
  const langRef = useRef(null);

  useEffect(() => {
    const closeOnOutside = (e) => {
      if (langRef.current && !langRef.current.contains(e.target)) {
        setLangOpen(false);
      }
    };
    document.addEventListener('mousedown', closeOnOutside);
    return () => document.removeEventListener('mousedown', closeOnOutside);
  }, []);

  const t = UI_TEXT[lang] || UI_TEXT.en;
  const langShort = lang === 'ta' ? 'தமிழ்' : lang === 'si' ? 'සිං' : 'EN';

  const cartCount = portalCart.reduce((acc, c) => acc + c.qty, 0);
  const cartTotal = portalCart.reduce((acc, c) => acc + c.unitPrice * c.qty, 0);
  const activeOrdersCount = onlineOrders.filter((o) => o.status !== 'rejected').length;

  const getWeight = (productId) => selectedWeights[productId] || WEIGHT_OPTIONS[1];

  const computePrice = (product) => {
    const w = product.isLoose ? getWeight(product.id) : null;
    const rawPrice = product.isLoose ? Math.round(product.pricePerUnit * w.factor) : product.pricePerUnit;
    const isGradeB = product.grade === 'B';
    const finalPrice = isGradeB
      ? Math.round(rawPrice * (1 - markdownPolicy.gradeBDiscountPct / 100))
      : rawPrice;
    return { w, rawPrice, finalPrice, isGradeB };
  };

  const filteredProducts = products
    .filter((p) => {
      const q = search.trim().toLowerCase();
      const matchesSearch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        (p.localName || '').toLowerCase().includes(q) ||
        (p.origin || '').toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q);
      if (!matchesSearch) return false;
      if (category === 'All') return true;
      if (category === 'Grade B Save') return p.grade === 'B';
      return p.category === category;
    })
    .sort((a, b) => {
      if (sortBy === 'price_asc') return computePrice(a).finalPrice - computePrice(b).finalPrice;
      if (sortBy === 'price_desc') return computePrice(b).finalPrice - computePrice(a).finalPrice;
      if (sortBy === 'grade_b') return (b.grade === 'B' ? 1 : 0) - (a.grade === 'B' ? 1 : 0);
      return 0;
    });

  const handleAddProduct = (product) => {
    const { w, finalPrice } = computePrice(product);
    addToPortalCart({
      name: product.name,
      weightLabel: product.isLoose ? w.label : product.unitLabel,
      grade: product.grade,
      unitPrice: finalPrice,
      isBundle: false,
    });
  };

  const handleAddBundle = (bundle) => {
    addToPortalCart({
      name: `${bundle.name} (Bundle)`,
      weightLabel: `${bundle.items.length} items • ${bundle.serves}`,
      grade: null,
      unitPrice: bundle.bundlePrice,
      isBundle: true,
    });
  };

  const getProductCartQty = (productName) =>
    portalCart.filter((c) => c.name === productName).reduce((sum, c) => sum + c.qty, 0);

  const handleCustomerAuthSubmit = (e) => {
    e.preventDefault();
    setAuthError('');
    if (authTab === 'forgot') {
      if (!authEmail.trim()) {
        setAuthError('Please enter your registered email address.');
        return;
      }
      setForgotSent(true);
      return;
    }
    if (!authEmail.trim() || authPassword.trim().length < 4) {
      setAuthError('Enter a valid email and password (min 4 characters).');
      return;
    }
    if (authTab === 'register' && !authName.trim()) {
      setAuthError('Please enter your full name to create an account.');
      return;
    }
    const displayName =
      authTab === 'register'
        ? authName.trim()
        : authEmail.toLowerCase().includes('dinesh')
          ? 'Dinesh Fernando'
          : authEmail.split('@')[0].replace(/[._]/g, ' ');
    setCustomerProfile({
      ...customerProfile,
      name: displayName,
      email: authEmail.trim(),
      phone: authPhone.trim() || customerProfile.phone,
      isGuest: false,
    });
    setAuthModalOpen(false);
    setAuthPassword('');
    showToast(`Welcome back, ${displayName}!`, 'success');
  };

  const handleCustomerSignOut = () => {
    setCustomerProfile({ ...customerProfile, isGuest: true });
    setPage('shop');
    showToast('Signed out — continuing as Guest Shopper', 'neutral');
  };

  const getStepIndex = (status) =>
    status === 'placed' ? 0 : status === 'verified' ? 1 : status === 'ready_for_dispatch' ? 2 : -1;

  return (
    <div className="flex min-h-screen flex-col bg-[#F8FAFC]">
      {/* Top Branch & Trust Strip */}
      <div className="bg-[#0B1220] text-slate-300">
        <div className="mx-auto flex max-w-[1340px] flex-wrap items-center justify-between gap-2 px-4 py-1.5 text-[11px] font-medium sm:px-6">
          <div className="flex items-center gap-2">
            <MapPin className="h-3.5 w-3.5 text-[#F87171]" />
            <select
              aria-label="Select Store Branch"
              value={customerProfile.branch}
              onChange={(e) => {
                setCustomerProfile({ ...customerProfile, branch: e.target.value });
                showToast(`Switched branch to ${e.target.value}`, 'neutral');
              }}
              className="bg-transparent font-semibold text-white outline-none cursor-pointer"
            >
              {BRANCHES.map((b) => (
                <option key={b} value={b} className="text-slate-900">
                  {b}
                </option>
              ))}
            </select>
            <span className="hidden text-slate-500 sm:inline">•</span>
            <span className="hidden text-slate-400 sm:inline">Open Daily 07:30 AM – 10:00 PM</span>
          </div>
          <div className="hidden items-center gap-4 md:flex">
            <span className="inline-flex items-center gap-1 text-emerald-300">
              <Truck className="h-3.5 w-3.5" /> Free Delivery over Rs. 3,000
            </span>
            <span className="inline-flex items-center gap-1 text-amber-300">
              <Sparkles className="h-3.5 w-3.5" /> AI Freshness Graded Produce
            </span>
          </div>
        </div>
      </div>

      {/* Sticky Main Storefront Header */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1340px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          {/* Brand */}
          <button
            onClick={() => setPage('shop')}
            className="flex items-center gap-2.5 text-left cursor-pointer"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#C8102E] font-display text-sm font-black text-white shadow-sm">
              FC
            </div>
            <div>
              <div className="font-display text-base font-extrabold leading-tight text-slate-900">
                {t.brand}
              </div>
              <div className="text-[11px] font-medium text-slate-500">{t.tagline}</div>
            </div>
          </button>

          {/* Global Header Search Bar */}
          <div className="order-3 w-full md:order-2 md:max-w-md lg:max-w-lg flex-1">
            <div className="relative">
              <Search className="absolute left-3.5 top-2.5 h-4 w-4 text-slate-400" />
              <input
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  if (page !== 'shop') setPage('shop');
                }}
                placeholder={t.searchPlaceholder}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-10 pr-8 text-xs font-medium text-slate-900 outline-none transition focus:border-[#C8102E] focus:bg-white focus:ring-2 focus:ring-[#C8102E]/10"
              />
              {search && (
                <button
                  onClick={() => setSearch('')}
                  className="absolute right-2.5 top-2 rounded-md p-0.5 text-slate-400 hover:text-slate-700 cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Right Action Controls */}
          <div className="order-2 flex items-center gap-2 md:order-3">
            {/* Nav Links */}
            <nav className="hidden items-center gap-1 rounded-xl bg-slate-100 p-1 lg:flex">
              <button
                onClick={() => setPage('shop')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
                  page === 'shop' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Store className="h-3.5 w-3.5" />
                <span>{t.shop}</span>
              </button>
              <button
                onClick={() => setPage('orders')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
                  page === 'orders' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <ClipboardList className="h-3.5 w-3.5" />
                <span>{t.orders}</span>
                <span className="rounded-full bg-[#C8102E]/10 px-1.5 py-0.5 text-[10px] font-extrabold text-[#C8102E]">
                  {activeOrdersCount}
                </span>
              </button>
            </nav>

            {/* Mobile My Orders Icon */}
            <button
              onClick={() => setPage(page === 'orders' ? 'shop' : 'orders')}
              title={t.orders}
              className="relative inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 lg:hidden cursor-pointer"
            >
              <ClipboardList className="h-4 w-4 text-slate-700" />
              <span className="rounded-full bg-[#C8102E] px-1.5 text-[10px] font-extrabold text-white">
                {activeOrdersCount}
              </span>
            </button>

            {/* Trilingual Dropdown (NFR-5) */}
            <div className="relative" ref={langRef}>
              <button
                onClick={() => setLangOpen((o) => !o)}
                aria-label="Switch Language"
                className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <Globe className="h-3.5 w-3.5 text-[#C8102E]" />
                <span>{langShort}</span>
                <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
              </button>
              {langOpen && (
                <div className="absolute right-0 mt-2 w-44 overflow-hidden rounded-xl border border-slate-200 bg-white py-1 shadow-xl z-40">
                  {[
                    { code: 'en', label: 'English' },
                    { code: 'ta', label: 'தமிழ் (Tamil)' },
                    { code: 'si', label: 'සිංහල (Sinhala)' },
                  ].map((opt) => (
                    <button
                      key={opt.code}
                      onClick={() => {
                        setLang(opt.code);
                        setLangOpen(false);
                      }}
                      className={`flex w-full items-center justify-between px-3.5 py-2 text-left text-xs font-bold transition cursor-pointer ${
                        lang === opt.code
                          ? 'bg-red-50 text-[#C8102E]'
                          : 'text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <span>{opt.label}</span>
                      {lang === opt.code && <Check className="h-3.5 w-3.5" />}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Customer Sign In / Account Pill */}
            <button
              onClick={() => {
                if (customerProfile.isGuest) {
                  setAuthError('');
                  setForgotSent(false);
                  setAuthTab('login');
                  setAuthModalOpen(true);
                } else {
                  setPage('account');
                }
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50 cursor-pointer"
            >
              <User className="h-3.5 w-3.5 text-[#C8102E]" />
              <span className="hidden sm:inline">
                {customerProfile.isGuest ? t.signIn : customerProfile.name.split(' ')[0]}
              </span>
            </button>

            {/* Primary Basket CTA */}
            <button
              onClick={() => setCartOpen(true)}
              className="inline-flex items-center gap-2 rounded-xl bg-[#C8102E] px-3.5 py-2 text-xs font-extrabold text-white shadow-sm transition hover:bg-[#A60D26] cursor-pointer"
            >
              <ShoppingBag className="h-4 w-4" />
              <span className="hidden sm:inline">{t.basket} ({cartCount})</span>
              <span className="sm:hidden">{cartCount}</span>
              <span className="rounded-md bg-black/20 px-1.5 py-0.5 font-mono-num text-[11px]">
                Rs. {cartTotal.toLocaleString()}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* MAIN CONTENT */}
      <main className="flex-1">
        {/* PAGE 1: STOREFRONT, RECIPE BUNDLES & LIVE CATALOGUE */}
        {page === 'shop' && (
          <div className="mx-auto max-w-[1340px] space-y-10 px-4 py-6 sm:px-6">
            {/* Editorial Supermarket Hero Banner */}
            <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0B1220] via-[#132A20] to-[#1F4533] p-6 text-white shadow-xl sm:p-9">
              <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[#C8102E]/20 blur-3xl" />
              <div className="relative grid items-center gap-7 lg:grid-cols-12">
                <div className="space-y-4 lg:col-span-7">
                  <div className="inline-flex items-center gap-1.5 rounded-full bg-white/12 px-3.5 py-1 text-xs font-bold text-emerald-200 ring-1 ring-white/15">
                    <Sparkles className="h-3.5 w-3.5 text-amber-300" />
                    {t.heroPill}
                  </div>
                  <h1 className="font-display text-2xl font-extrabold leading-tight tracking-tight sm:text-4xl">
                    {t.heroTitle}
                  </h1>
                  <p className="max-w-xl text-sm leading-relaxed text-slate-200">
                    Pick exact loose produce weights (<strong className="text-white">250 g – 2.5 kg</strong>), save{' '}
                    <strong className="text-amber-300">{markdownPolicy.gradeBDiscountPct}%</strong> on verified Grade B produce to cut food waste, and pay securely via{' '}
                    <strong className="text-white">Simulated LankaQR</strong> or <strong className="text-white">Cash on Delivery</strong>.
                  </p>
                  <div className="flex flex-wrap gap-3 pt-1">
                    <a
                      href="#recipe-bundles"
                      className="inline-flex items-center gap-2 rounded-xl bg-[#C8102E] px-5 py-2.5 text-xs font-extrabold text-white shadow-md transition hover:bg-[#A60D26]"
                    >
                      <ShoppingBag className="h-3.5 w-3.5" />
                      {t.heroCtaBundles}
                    </a>
                    <button
                      onClick={() => {
                        setCategory('Grade B Save');
                        document.getElementById('live-catalogue')?.scrollIntoView({ behavior: 'smooth' });
                      }}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-amber-400 px-4 py-2.5 text-xs font-extrabold text-slate-950 shadow-sm transition hover:bg-amber-300 cursor-pointer"
                    >
                      <Tag className="h-3.5 w-3.5" />
                      {t.heroCtaDeals} (−{markdownPolicy.gradeBDiscountPct}%)
                    </button>
                  </div>

                  {/* Quick Trust Highlights */}
                  <div className="grid grid-cols-3 gap-3 pt-3 sm:max-w-lg">
                    {[
                      { label: 'Free Pickup', sub: 'Ready in 30 min' },
                      { label: 'Grade A & B', sub: 'AI Verified Daily' },
                      { label: 'LankaQR & COD', sub: 'Instant Checkout' },
                    ].map((stat) => (
                      <div key={stat.label} className="rounded-xl bg-white/8 px-3 py-2 ring-1 ring-white/10">
                        <div className="text-xs font-extrabold text-white">{stat.label}</div>
                        <div className="text-[10.5px] text-slate-300">{stat.sub}</div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Right Freshness Comparison Showcase Cards */}
                <div className="hidden lg:col-span-5 lg:grid lg:grid-cols-2 lg:gap-3.5">
                  <div className="flex flex-col overflow-hidden rounded-2xl bg-white/10 p-2.5 ring-1 ring-white/15 backdrop-blur-xs">
                    <div className="h-32 overflow-hidden rounded-xl">
                      <ProduceArt type="banana-a" />
                    </div>
                    <div className="mt-2.5 flex items-center justify-between px-1">
                      <div>
                        <div className="text-xs font-extrabold text-white">Grade A Fresh</div>
                        <div className="text-[10.5px] text-emerald-200">Peak Quality • Rs. 380/kg</div>
                      </div>
                      <span className="rounded-lg bg-emerald-500/30 px-2 py-0.5 text-[10px] font-extrabold text-emerald-100">
                        Verified
                      </span>
                    </div>
                  </div>
                  <div className="flex flex-col overflow-hidden rounded-2xl bg-white/10 p-2.5 ring-1 ring-amber-400/30 backdrop-blur-xs">
                    <div className="h-32 overflow-hidden rounded-xl">
                      <ProduceArt type="banana-b" />
                    </div>
                    <div className="mt-2.5 flex items-center justify-between px-1">
                      <div>
                        <div className="text-xs font-extrabold text-white">Grade B Save-Waste</div>
                        <div className="text-[10.5px] text-amber-200">
                          Rs. {Math.round(380 * (1 - markdownPolicy.gradeBDiscountPct / 100))}/kg
                        </div>
                      </div>
                      <span className="rounded-lg bg-amber-400 px-2 py-0.5 text-[10px] font-black text-slate-950">
                        −{markdownPolicy.gradeBDiscountPct}%
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* 5 Curated One-Click Sri Lankan Recipe Bundles (FR-5.1) */}
            <section id="recipe-bundles" className="space-y-4">
              <div className="flex flex-wrap items-end justify-between gap-2">
                <div>
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#C8102E]">
                    {t.bundlesEyebrow}
                  </span>
                  <h2 className="font-display text-xl font-extrabold text-slate-900 sm:text-2xl">
                    {t.bundlesTitle}
                  </h2>
                </div>
                <span className="text-xs font-medium text-slate-500">
                  Pre-weighed authentic ingredients • Save up to Rs. 400 per kit
                </span>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
                {RECIPE_BUNDLES.map((bundle) => {
                  const savings = bundle.regularPrice - bundle.bundlePrice;
                  return (
                    <div
                      key={bundle.id}
                      className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xs transition hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md"
                    >
                      <div className="relative h-32 w-full overflow-hidden">
                        <ProduceArt type={bundle.art} />
                        <span className="absolute left-2.5 top-2.5 rounded-full bg-white/95 px-2.5 py-0.5 text-[10px] font-extrabold text-slate-900 shadow-xs">
                          {bundle.tag}
                        </span>
                        <span className="absolute right-2.5 top-2.5 rounded-lg bg-amber-400 px-2 py-0.5 font-mono-num text-[10px] font-black text-slate-950 shadow-xs">
                          Save Rs.{savings}
                        </span>
                      </div>

                      <div className="flex flex-1 flex-col p-3.5">
                        <h3 className="font-display text-sm font-extrabold text-slate-900">{bundle.name}</h3>
                        <p className="mt-0.5 text-[11px] text-slate-500">{bundle.subtitle}</p>
                        <div className="mt-2 flex items-center gap-2 text-[10.5px] font-semibold text-slate-500">
                          <span className="inline-flex items-center gap-1">
                            <Clock className="h-3 w-3 text-[#C8102E]" /> {bundle.prepTime}
                          </span>
                          <span>•</span>
                          <span>{bundle.serves}</span>
                        </div>

                        <ul className="mt-2.5 flex-1 space-y-1 border-t border-slate-100 pt-2 text-[11px] text-slate-600">
                          {bundle.items.slice(0, 3).map((it) => (
                            <li key={it} className="flex items-start gap-1.5">
                              <Check className="mt-0.5 h-3 w-3 shrink-0 text-emerald-600" />
                              <span className="truncate">{it}</span>
                            </li>
                          ))}
                        </ul>

                        <button
                          onClick={() => setActiveBundle(bundle)}
                          className="mt-2 inline-flex items-center gap-1 text-[11px] font-bold text-[#C8102E] hover:underline cursor-pointer"
                        >
                          <Eye className="h-3 w-3" /> {t.viewKit} ({bundle.items.length} items)
                        </button>

                        <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5">
                          <div>
                            <span className="block font-mono-num text-[10.5px] text-slate-400 line-through">
                              Rs. {bundle.regularPrice.toLocaleString()}
                            </span>
                            <span className="font-mono-num text-sm font-extrabold text-slate-900">
                              Rs. {bundle.bundlePrice.toLocaleString()}
                            </span>
                          </div>
                          <button
                            onClick={() => handleAddBundle(bundle)}
                            className="inline-flex items-center gap-1 rounded-xl bg-slate-900 px-3 py-2 text-[11px] font-extrabold text-white transition hover:bg-[#C8102E] cursor-pointer"
                          >
                            <Plus className="h-3.5 w-3.5" /> {t.addKit}
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Live Supermarket Catalogue */}
            <section id="live-catalogue" className="space-y-4">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <h2 className="font-display text-xl font-extrabold text-slate-900 sm:text-2xl">
                    {t.catalogueTitle}
                  </h2>
                  <p className="text-xs text-slate-500">
                    Showing <strong className="text-slate-800">{filteredProducts.length}</strong> fresh items • Grade B Save-Waste markdown:{' '}
                    <strong className="text-amber-700">−{markdownPolicy.gradeBDiscountPct}%</strong>
                  </p>
                </div>

                {/* Sort Selector */}
                <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-1.5">
                  <SlidersHorizontal className="h-3.5 w-3.5 text-slate-400" />
                  <select
                    aria-label="Sort Products"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="bg-transparent text-xs font-bold text-slate-700 outline-none cursor-pointer"
                  >
                    <option value="featured">Sort: Featured</option>
                    <option value="grade_b">Sort: Grade B Deals First</option>
                    <option value="price_asc">Price: Low to High</option>
                    <option value="price_desc">Price: High to Low</option>
                  </select>
                </div>
              </div>

              {/* Category Filter Pills */}
              <div className="flex flex-wrap gap-2">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setCategory(cat)}
                    className={`rounded-full px-4 py-1.5 text-xs font-bold transition cursor-pointer ${
                      category === cat
                        ? cat === 'Grade B Save'
                          ? 'bg-amber-400 text-slate-950 shadow-xs'
                          : 'bg-[#C8102E] text-white shadow-xs'
                        : 'border border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    {cat === 'Grade B Save' ? `Grade B Save (−${markdownPolicy.gradeBDiscountPct}%)` : cat}
                  </button>
                ))}
              </div>

              {filteredProducts.length === 0 ? (
                <div className="rounded-2xl border border-slate-200 bg-white py-14 text-center">
                  <Search className="mx-auto h-9 w-9 text-slate-300" />
                  <p className="mt-3 text-sm font-bold text-slate-800">No products match &ldquo;{search}&rdquo;</p>
                  <button
                    onClick={() => {
                      setSearch('');
                      setCategory('All');
                    }}
                    className="mt-3 rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white cursor-pointer"
                  >
                    Reset Filters
                  </button>
                </div>
              ) : (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {filteredProducts.map((product) => {
                    const { w, rawPrice, finalPrice, isGradeB } = computePrice(product);
                    const outOfStock = product.stockStatus === 'out_of_stock';
                    const inCartQty = getProductCartQty(product.name);

                    return (
                      <div
                        key={product.id}
                        className={`flex flex-col overflow-hidden rounded-2xl border bg-white shadow-2xs transition ${
                          outOfStock
                            ? 'border-slate-200 opacity-65'
                            : 'border-slate-200 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md'
                        }`}
                      >
                        <div className="relative h-40 w-full overflow-hidden">
                          <ProduceArt type={product.art} />
                          <span
                            className={`absolute left-2.5 top-2.5 rounded-full px-2.5 py-0.5 text-[10px] font-extrabold shadow-xs ${
                              product.stockStatus === 'in_stock'
                                ? 'bg-white/95 text-emerald-800'
                                : product.stockStatus === 'low_stock'
                                  ? 'bg-amber-100 text-amber-900'
                                  : 'bg-slate-900 text-white'
                            }`}
                          >
                            {product.stockStatus === 'in_stock'
                              ? 'In Stock'
                              : product.stockStatus === 'low_stock'
                                ? `Only ${product.stockQty} left`
                                : 'Out of Stock'}
                          </span>
                          {product.grade && (
                            <span
                              className={`absolute right-2.5 top-2.5 rounded-lg px-2 py-0.5 text-[10px] font-black shadow-xs ${
                                isGradeB ? 'bg-amber-400 text-slate-950' : 'bg-emerald-700 text-white'
                              }`}
                            >
                              {isGradeB ? `Grade B • −${markdownPolicy.gradeBDiscountPct}%` : 'Grade A'}
                            </span>
                          )}
                        </div>

                        <div className="flex flex-1 flex-col p-4">
                          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                            {product.category} • {product.origin}
                          </div>
                          <h3 className="mt-0.5 font-display text-sm font-extrabold text-slate-900">{product.name}</h3>
                          {product.localName && (
                            <div className="text-[11px] font-medium text-slate-500">{product.localName}</div>
                          )}

                          {product.isLoose ? (
                            <div className="mt-3">
                              <div className="text-[10px] font-bold uppercase tracking-wide text-slate-400">
                                Select Weight
                              </div>
                              <div className="mt-1.5 grid grid-cols-4 gap-1">
                                {WEIGHT_OPTIONS.map((opt) => (
                                  <button
                                    key={opt.grams}
                                    disabled={outOfStock}
                                    onClick={() => setSelectedWeights((prev) => ({ ...prev, [product.id]: opt }))}
                                    className={`rounded-lg py-1.5 font-mono-num text-[10px] font-extrabold transition cursor-pointer ${
                                      w.grams === opt.grams
                                        ? 'bg-slate-900 text-white shadow-xs'
                                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                                    }`}
                                  >
                                    {opt.label}
                                  </button>
                                ))}
                              </div>
                            </div>
                          ) : (
                            <div className="mt-3 inline-flex w-fit items-center rounded-lg bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-600">
                              Pack: {product.unitLabel}
                            </div>
                          )}

                          <div className="mt-auto flex items-end justify-between pt-4">
                            <div>
                              {isGradeB && (
                                <div className="font-mono-num text-[11px] text-slate-400 line-through">
                                  Rs. {rawPrice.toLocaleString()}
                                </div>
                              )}
                              <div className="font-mono-num text-base font-extrabold text-slate-900">
                                Rs. {finalPrice.toLocaleString()}
                              </div>
                            </div>
                            <button
                              disabled={outOfStock}
                              onClick={() => handleAddProduct(product)}
                              className={`inline-flex items-center gap-1 rounded-xl px-3.5 py-2 text-xs font-extrabold text-white transition disabled:cursor-not-allowed disabled:bg-slate-300 cursor-pointer ${
                                inCartQty > 0
                                  ? 'bg-emerald-700 hover:bg-emerald-800'
                                  : 'bg-[#C8102E] hover:bg-[#A60D26]'
                              }`}
                            >
                              <Plus className="h-3.5 w-3.5" />
                              {outOfStock ? t.soldOut : inCartQty > 0 ? `${t.add} (${inCartQty})` : t.add}
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          </div>
        )}

        {/* PAGE 2: MY ORDERS & LIVE STATUS TRACKER (FR-5.3) */}
        {page === 'orders' && (
          <div className="mx-auto max-w-4xl space-y-5 px-4 py-7 sm:px-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-2xl font-extrabold text-slate-900">{t.ordersTitle}</h2>
                <p className="text-xs text-slate-500">{t.ordersSub}</p>
              </div>
              <button
                onClick={() => setPage('shop')}
                className="rounded-xl bg-[#C8102E] px-4 py-2 text-xs font-extrabold text-white shadow-xs hover:bg-[#A60D26] cursor-pointer"
              >
                + Continue Shopping
              </button>
            </div>

            {onlineOrders.map((order) => {
              const idx = getStepIndex(order.status);
              return (
                <div key={order.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono-num text-base font-extrabold text-slate-900">{order.id}</span>
                        <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-bold text-slate-700">
                          {order.paymentMethod}
                        </span>
                        {order.paymentVerified && (
                          <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10.5px] font-extrabold text-emerald-700">
                            Paid ✓
                          </span>
                        )}
                      </div>
                      <p className="mt-1 text-xs text-slate-500">
                        Placed at {order.placedAt} • {order.address}
                      </p>
                    </div>
                    <span className="font-mono-num text-lg font-extrabold text-[#C8102E]">
                      Rs. {order.total.toLocaleString()}
                    </span>
                  </div>

                  {order.status === 'rejected' ? (
                    <div className="mt-4 flex items-center gap-2 rounded-xl bg-red-50 px-3.5 py-2.5 text-xs font-bold text-red-700">
                      <XCircle className="h-4 w-4" /> Order Cancelled / Out of Stock at Branch
                    </div>
                  ) : (
                    <div className="mt-4 grid gap-2.5 sm:grid-cols-3">
                      {[
                        { label: '1. Order Placed', sub: 'Received by Food City Colombo 07', icon: Clock },
                        { label: '2. Verified & Packing', sub: 'Fresh items weighed & packed', icon: CheckCircle2 },
                        { label: '3. Ready for Dispatch', sub: 'Ready for pickup or handover', icon: PackageCheck },
                      ].map((st, sIdx) => {
                        const done = idx >= sIdx;
                        const Icon = st.icon;
                        return (
                          <div
                            key={st.label}
                            className={`rounded-xl border p-3 transition ${
                              done
                                ? 'border-emerald-300 bg-emerald-50/80 text-emerald-950'
                                : 'border-slate-200 bg-slate-50 text-slate-400'
                            }`}
                          >
                            <div className="flex items-center gap-2">
                              <Icon className={`h-4 w-4 ${done ? 'text-emerald-700' : 'text-slate-300'}`} />
                              <span className="text-xs font-extrabold">{st.label}</span>
                            </div>
                            <div className="mt-1 text-[11px] opacity-80">{st.sub}</div>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  <div className="mt-4 space-y-1.5 rounded-xl bg-slate-50 p-3.5 text-xs">
                    {order.items.map((it, i) => (
                      <div key={i} className="flex justify-between">
                        <span className="font-medium text-slate-700">
                          {it.name} <span className="text-slate-400">({it.qtyLabel})</span>
                        </span>
                        <span className="font-mono-num font-bold text-slate-900">
                          Rs. {it.price.toLocaleString()}
                        </span>
                      </div>
                    ))}
                    {order.deliveryFee > 0 && (
                      <div className="flex justify-between border-t border-slate-200 pt-1.5 text-slate-500">
                        <span>Home Delivery Fee</span>
                        <span className="font-mono-num font-bold text-slate-700">
                          Rs. {order.deliveryFee.toLocaleString()}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}

            <p className="text-center text-[11px] text-slate-400">
              Live order workflow completes cleanly at &ldquo;Ready for Dispatch&rdquo; per Food City Online Fulfillment Policy.
            </p>
          </div>
        )}

        {/* PAGE 3: CUSTOMER ACCOUNT & DELIVERY PREFERENCES */}
        {page === 'account' && (
          <div className="mx-auto max-w-2xl space-y-5 px-4 py-7 sm:px-6">
            <div className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50 font-display text-lg font-extrabold text-[#C8102E]">
                    {customerProfile.name
                      .split(' ')
                      .map((w) => w[0])
                      .join('')
                      .slice(0, 2)
                      .toUpperCase()}
                  </div>
                  <div>
                    <h2 className="font-display text-lg font-extrabold text-slate-900">{customerProfile.name}</h2>
                    <p className="text-xs text-slate-500">{customerProfile.email} • Verified Member</p>
                  </div>
                </div>
                <button
                  onClick={handleCustomerSignOut}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-600 hover:border-red-200 hover:bg-red-50 hover:text-red-700 cursor-pointer"
                >
                  <LogOut className="h-3.5 w-3.5" /> Sign Out
                </button>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="text-xs font-bold text-slate-700">Full Name</label>
                  <input
                    value={customerProfile.name}
                    onChange={(e) => setCustomerProfile({ ...customerProfile, name: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#C8102E]"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-700">Mobile Number</label>
                  <input
                    value={customerProfile.phone}
                    onChange={(e) => setCustomerProfile({ ...customerProfile, phone: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 font-mono-num text-sm outline-none focus:border-[#C8102E]"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700">Default Delivery Address</label>
                <input
                  value={customerProfile.address}
                  onChange={(e) => setCustomerProfile({ ...customerProfile, address: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#C8102E]"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700">Preferred Branch</label>
                <select
                  value={customerProfile.branch}
                  onChange={(e) => setCustomerProfile({ ...customerProfile, branch: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#C8102E]"
                >
                  {BRANCHES.map((b) => (
                    <option key={b}>{b}</option>
                  ))}
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  onClick={() => setPage('shop')}
                  className="rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-bold text-slate-600 cursor-pointer"
                >
                  Back to Store
                </button>
                <button
                  onClick={() => showToast('Account preferences & delivery address saved', 'success')}
                  className="rounded-xl bg-[#C8102E] px-5 py-2.5 text-xs font-extrabold text-white hover:bg-[#A60D26] cursor-pointer"
                >
                  Save Preferences
                </button>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Clean E-Commerce Footer */}
      <footer className="mt-12 border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-[1340px] flex-wrap items-center justify-between gap-4 px-4 py-6 text-xs text-slate-500 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#C8102E] font-display text-xs font-black text-white">
              FC
            </div>
            <div>
              <div className="font-bold text-slate-900">Food City Online — Colombo 07</div>
              <div className="text-[11px]">Freshness Graded Produce • Trilingual Storefront (EN / தமிழ் / සිංහල)</div>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3 text-[11px] font-semibold text-slate-600">
            <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-3 py-1">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-700" /> AI Quality Guarantee
            </span>
            <span className="rounded-full bg-slate-100 px-3 py-1">Simulated CBSL LankaQR</span>
            <span className="rounded-full bg-slate-100 px-3 py-1">Cash on Delivery</span>
          </div>
        </div>
      </footer>

      {/* RECIPE BUNDLE FULL INGREDIENTS MODAL */}
      {activeBundle && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md overflow-hidden rounded-3xl bg-white shadow-2xl">
            <div className="relative h-44 w-full">
              <ProduceArt type={activeBundle.art} />
              <button
                onClick={() => setActiveBundle(null)}
                className="absolute right-3 top-3 rounded-full bg-white/90 p-1.5 text-slate-800 shadow-sm hover:bg-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
              <span className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1 text-[11px] font-extrabold text-slate-900 shadow-xs">
                {activeBundle.tag}
              </span>
            </div>
            <div className="p-5">
              <h3 className="font-display text-lg font-extrabold text-slate-900">{activeBundle.name}</h3>
              <p className="text-xs text-slate-500">
                {activeBundle.subtitle} • {activeBundle.prepTime} • {activeBundle.serves}
              </p>

              <div className="mt-4">
                <div className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
                  Included Pre-Weighed Ingredients ({activeBundle.items.length})
                </div>
                <ul className="mt-2 space-y-2 rounded-2xl bg-slate-50 p-3.5 text-xs text-slate-700">
                  {activeBundle.items.map((item) => (
                    <li key={item} className="flex items-center gap-2 font-medium">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-5 flex items-center justify-between">
                <div>
                  <span className="block font-mono-num text-xs text-slate-400 line-through">
                    Rs. {activeBundle.regularPrice.toLocaleString()}
                  </span>
                  <span className="font-mono-num text-xl font-extrabold text-slate-900">
                    Rs. {activeBundle.bundlePrice.toLocaleString()}
                  </span>
                </div>
                <button
                  onClick={() => {
                    handleAddBundle(activeBundle);
                    setActiveBundle(null);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#C8102E] px-5 py-3 text-xs font-extrabold text-white shadow-sm hover:bg-[#A60D26] cursor-pointer"
                >
                  <Plus className="h-4 w-4" /> Add Bundle to Basket
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* CUSTOMER-ONLY SIGN IN / CREATE ACCOUNT MODAL */}
      {authModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md overflow-hidden rounded-3xl bg-white shadow-2xl">
            <div className="bg-gradient-to-r from-[#0B1220] to-[#3B0A16] px-6 py-5 text-white">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#C8102E] font-display text-xs font-black">
                    FC
                  </div>
                  <div>
                    <div className="font-display text-base font-extrabold">Food City Online</div>
                    <div className="text-[11px] text-slate-300">Customer Account</div>
                  </div>
                </div>
                <button
                  onClick={() => setAuthModalOpen(false)}
                  className="rounded-lg p-1 text-slate-300 hover:bg-white/10 hover:text-white cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            <div className="p-6">
              {authTab !== 'forgot' && (
                <div className="mb-5 grid grid-cols-2 rounded-xl bg-slate-100 p-1">
                  <button
                    onClick={() => {
                      setAuthTab('login');
                      setAuthError('');
                    }}
                    className={`rounded-lg py-2 text-xs font-extrabold transition cursor-pointer ${
                      authTab === 'login' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500'
                    }`}
                  >
                    Sign In
                  </button>
                  <button
                    onClick={() => {
                      setAuthTab('register');
                      setAuthError('');
                    }}
                    className={`rounded-lg py-2 text-xs font-extrabold transition cursor-pointer ${
                      authTab === 'register' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500'
                    }`}
                  >
                    Create Account
                  </button>
                </div>
              )}

              {authTab === 'forgot' && forgotSent ? (
                <div className="space-y-4 text-center py-3">
                  <CheckCircle2 className="mx-auto h-11 w-11 text-emerald-600" />
                  <h3 className="font-display text-base font-extrabold text-slate-900">Reset Link Sent</h3>
                  <p className="text-xs text-slate-500">
                    If an account exists for <strong>{authEmail}</strong>, a password reset link has been sent to your email.
                  </p>
                  <button
                    onClick={() => {
                      setForgotSent(false);
                      setAuthTab('login');
                    }}
                    className="w-full rounded-xl bg-slate-900 py-2.5 text-xs font-extrabold text-white cursor-pointer"
                  >
                    Back to Sign In
                  </button>
                </div>
              ) : (
                <form onSubmit={handleCustomerAuthSubmit} className="space-y-3.5">
                  {authTab === 'register' && (
                    <>
                      <div>
                        <label className="text-[11px] font-bold uppercase tracking-wide text-slate-500">Full Name</label>
                        <input
                          value={authName}
                          onChange={(e) => setAuthName(e.target.value)}
                          placeholder="e.g. Dinesh Fernando"
                          className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-[#C8102E]"
                        />
                      </div>
                      <div>
                        <label className="text-[11px] font-bold uppercase tracking-wide text-slate-500">Mobile Number</label>
                        <input
                          value={authPhone}
                          onChange={(e) => setAuthPhone(e.target.value)}
                          placeholder="077-123-4567"
                          className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 font-mono-num text-sm outline-none focus:border-[#C8102E]"
                        />
                      </div>
                    </>
                  )}

                  <div>
                    <label className="text-[11px] font-bold uppercase tracking-wide text-slate-500">Email Address</label>
                    <input
                      type="email"
                      value={authEmail}
                      onChange={(e) => setAuthEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-[#C8102E]"
                    />
                  </div>

                  {authTab !== 'forgot' && (
                    <div>
                      <div className="flex items-center justify-between">
                        <label className="text-[11px] font-bold uppercase tracking-wide text-slate-500">Password</label>
                        {authTab === 'login' && (
                          <button
                            type="button"
                            onClick={() => {
                              setAuthTab('forgot');
                              setAuthError('');
                              setForgotSent(false);
                            }}
                            className="text-[11px] font-bold text-[#C8102E] hover:underline cursor-pointer"
                          >
                            Forgot password?
                          </button>
                        )}
                      </div>
                      <input
                        type="password"
                        value={authPassword}
                        onChange={(e) => setAuthPassword(e.target.value)}
                        placeholder="Enter password"
                        className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-[#C8102E]"
                      />
                    </div>
                  )}

                  {authError && (
                    <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">
                      {authError}
                    </div>
                  )}

                  <button
                    type="submit"
                    className="w-full rounded-xl bg-[#C8102E] py-3 text-xs font-extrabold text-white shadow-sm transition hover:bg-[#A60D26] cursor-pointer"
                  >
                    {authTab === 'login'
                      ? 'Sign In'
                      : authTab === 'register'
                        ? 'Create Customer Account'
                        : 'Send Password Reset Link'}
                  </button>

                  {authTab === 'forgot' ? (
                    <button
                      type="button"
                      onClick={() => setAuthTab('login')}
                      className="w-full py-1.5 text-xs font-bold text-slate-500 hover:text-slate-800 cursor-pointer"
                    >
                      ← Back to Sign In
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setAuthModalOpen(false)}
                      className="w-full rounded-xl border border-slate-200 py-2.5 text-xs font-bold text-slate-600 hover:bg-slate-50 cursor-pointer"
                    >
                      Continue Shopping as Guest
                    </button>
                  )}

                  <div className="flex items-center justify-center gap-1.5 pt-1 text-[10.5px] text-slate-400">
                    <Lock className="h-3 w-3" /> Customer shopping portal • Separate from internal store systems
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      )}

      <CartCheckoutModal
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        onOrderPlaced={() => setPage('orders')}
      />
    </div>
  );
}
