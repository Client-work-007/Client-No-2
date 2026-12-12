import React, { useState, useMemo, useEffect, useRef } from 'react';
import {
  Search,
  RefreshCw,
  PackageOpen,
  Crown,
  Zap,
  Gift,
  CreditCard,
  ArrowRight,
  ArrowLeft,
  Copy,
  Check,
  X,
  User,
  Trophy,
  Users,
  BarChart3,
  PlusCircle,
  History,
  ShoppingBag,
  Headphones,
  HelpCircle,
  Heart,
  Code2,
  ChevronRight,
  ExternalLink,
  ShieldCheck,
  Clock,
  CheckCircle2,
  XCircle,
  Wallet,
  KeyRound,
  Minus,
  Plus,
  Lock,
  Sparkles,
  Loader2,
  AlertTriangle,
} from 'lucide-react';
import {
  BRAND_NAME,
  DEVELOPER_PROFILE_URL,
  DEVELOPER_HANDLE,
  DEVELOPER_NAME,
  getVipTierInfo,
} from '../data/smmData';
import { PlatformBadgeIcon } from './PlatformIcons';
import { SettingsSubPage } from './SettingsSubPages';
import ModalPortal from './ModalPortal';

const scrollPageTop = () => {
  try {
    window.scrollTo(0, 0);
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  } catch (_) {}
};

/* ============================================================================
   1. ORDERS PAGE (Video 00:27–00:29 Layout + Custom Indigo/Cyan Palette)
   ============================================================================ */
export function OrdersPage({ orders, formatPrice, onRefreshToast, onLiveSyncOrders }) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [copiedField, setCopiedField] = useState('');

  useEffect(() => {
    if (!onLiveSyncOrders) return;
    onLiveSyncOrders();
    const timer = setInterval(() => {
      onLiveSyncOrders();
    }, 15000);
    return () => clearInterval(timer);
  }, []);

  const copyVal = (label, val) => {
    if (!val) return;
    navigator.clipboard?.writeText(String(val)).catch(() => {});
    setCopiedField(label);
    setTimeout(() => setCopiedField(''), 1600);
  };

  const liveSelectedOrder = useMemo(() => {
    if (!selectedOrder) return null;
    return orders.find((o) => o.id === selectedOrder.id) || selectedOrder;
  }, [orders, selectedOrder]);

  useEffect(() => {
    scrollPageTop();
  }, [liveSelectedOrder?.id]);

  const statusPillStyle = (st) => {
    if (st === 'Completed') return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    if (st === 'Processing') return 'bg-cyan-50 text-cyan-700 border-cyan-200';
    if (st === 'Cancelled') return 'bg-rose-50 text-rose-700 border-rose-200';
    return 'bg-amber-50 text-amber-700 border-amber-200';
  };

  const counts = useMemo(() => {
    const c = { all: orders.length, Pending: 0, Processing: 0, Completed: 0, Cancelled: 0 };
    for (const o of orders) {
      if (c[o.status] !== undefined) c[o.status] += 1;
    }
    return c;
  }, [orders]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((o) => {
      if (statusFilter !== 'all' && o.status !== statusFilter) return false;
      if (!q) return true;
      return (
        String(o.id).toLowerCase().includes(q) ||
        String(o.serviceName).toLowerCase().includes(q) ||
        String(o.link).toLowerCase().includes(q)
      );
    });
  }, [orders, search, statusFilter]);

  /* ==================== FULL-SCREEN ORDER DETAILS & CREDENTIALS PAGE ==================== */
  if (liveSelectedOrder) {
    return (
      <div className="space-y-4 pb-6">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setSelectedOrder(null)}
            className="w-10 h-10 rounded-2xl bg-white border border-indigo-100 text-slate-700 flex items-center justify-center shadow-xs active:scale-92 transition cursor-pointer shrink-0"
          >
            <ArrowLeft size={18} />
          </button>
          <div className="flex items-center gap-2.5 min-w-0 flex-1">
            <div className="w-11 h-11 rounded-2xl bg-white border border-indigo-100 flex items-center justify-center shadow-xs shrink-0">
              <PlatformBadgeIcon platform={liveSelectedOrder.platform || 'youtube'} size={28} />
            </div>
            <div className="min-w-0">
              <h2 className="text-[15.5px] font-black text-slate-900 truncate">
                {liveSelectedOrder.productTitle || liveSelectedOrder.serviceName}
              </h2>
              <p className="text-[11px] font-bold text-slate-500">
                {liveSelectedOrder.id} · {liveSelectedOrder.createdAt}
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-[22px] bg-white border border-indigo-100 p-4 shadow-xs space-y-2 text-[12.5px] font-bold">
          <div className="flex justify-between items-center">
            <span className="text-slate-500">Status</span>
            <span className={`px-2.5 py-0.5 rounded-full text-[10.5px] font-black border ${statusPillStyle(liveSelectedOrder.status)}`}>
              {liveSelectedOrder.status}
            </span>
          </div>
          {liveSelectedOrder.planLabel && (
            <div className="flex justify-between">
              <span className="text-slate-500">Package</span>
              <span className="text-slate-900 font-black">{liveSelectedOrder.planLabel}</span>
            </div>
          )}
          <div className="flex justify-between">
            <span className="text-slate-500">Quantity</span>
            <span className="text-slate-900 font-black">{Number(liveSelectedOrder.quantity).toLocaleString()}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Total Paid</span>
            <span className="text-indigo-700 font-black">{formatPrice(liveSelectedOrder.chargeBdt)}</span>
          </div>
        </div>

        {liveSelectedOrder.orderType === 'premium' ? (
          liveSelectedOrder.credentials && (liveSelectedOrder.credentials.username || liveSelectedOrder.credentials.password || liveSelectedOrder.credentials.otp) ? (
            <div className="space-y-3">
              <p className="px-1 text-[11px] font-black text-emerald-700 uppercase tracking-wider flex items-center gap-1.5">
                <KeyRound size={13} /> Account Login Credentials
              </p>

              {liveSelectedOrder.credentials.username && (
                <div className="rounded-[20px] bg-white border border-indigo-200 p-4 shadow-xs">
                  <p className="text-[10px] font-extrabold text-indigo-700 uppercase">Username / Email</p>
                  <div className="flex items-center justify-between gap-2 mt-1.5">
                    <code className="text-[13px] font-black text-slate-900 break-all">
                      {liveSelectedOrder.credentials.username}
                    </code>
                    <button
                      type="button"
                      onClick={() => copyVal('username', liveSelectedOrder.credentials.username)}
                      className="shrink-0 px-3 py-1.5 rounded-xl bg-indigo-600 text-white text-[11px] font-black flex items-center gap-1 cursor-pointer"
                    >
                      {copiedField === 'username' ? <Check size={12} /> : <Copy size={12} />}
                      <span>{copiedField === 'username' ? 'Copied' : 'Copy'}</span>
                    </button>
                  </div>
                </div>
              )}

              {liveSelectedOrder.credentials.password && (
                <div className="rounded-[20px] bg-white border border-indigo-200 p-4 shadow-xs">
                  <p className="text-[10px] font-extrabold text-indigo-700 uppercase">Password</p>
                  <div className="flex items-center justify-between gap-2 mt-1.5">
                    <code className="text-[13px] font-black text-slate-900 break-all">
                      {liveSelectedOrder.credentials.password}
                    </code>
                    <button
                      type="button"
                      onClick={() => copyVal('password', liveSelectedOrder.credentials.password)}
                      className="shrink-0 px-3 py-1.5 rounded-xl bg-indigo-600 text-white text-[11px] font-black flex items-center gap-1 cursor-pointer"
                    >
                      {copiedField === 'password' ? <Check size={12} /> : <Copy size={12} />}
                      <span>{copiedField === 'password' ? 'Copied' : 'Copy'}</span>
                    </button>
                  </div>
                </div>
              )}

              {liveSelectedOrder.credentials.otp && (
                <div className="rounded-[20px] bg-emerald-50 border-2 border-emerald-300 p-4 shadow-xs">
                  <div className="flex items-center justify-between">
                    <p className="text-[10.5px] font-extrabold text-emerald-700 uppercase">
                      🔐 {liveSelectedOrder.productTitle || 'Service'} Login OTP
                    </p>
                    {liveSelectedOrder.credentials.otpUpdatedAt && (
                      <span className="text-[10px] font-bold text-emerald-600">
                        {liveSelectedOrder.credentials.otpUpdatedAt}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center justify-between gap-2 mt-1.5">
                    <code className="text-[18px] font-black tracking-widest text-emerald-900">
                      {liveSelectedOrder.credentials.otp}
                    </code>
                    <button
                      type="button"
                      onClick={() => copyVal('otp', liveSelectedOrder.credentials.otp)}
                      className="shrink-0 px-3 py-1.5 rounded-xl bg-emerald-600 text-white text-[11px] font-black flex items-center gap-1 cursor-pointer"
                    >
                      {copiedField === 'otp' ? <Check size={12} /> : <Copy size={12} />}
                      <span>{copiedField === 'otp' ? 'Copied' : 'Copy'}</span>
                    </button>
                  </div>
                </div>
              )}

              {liveSelectedOrder.credentials.note && (
                <div className="rounded-[18px] bg-amber-50 border border-amber-200 p-3.5 text-[12px] font-semibold text-amber-900">
                  📝 {liveSelectedOrder.credentials.note}
                </div>
              )}
            </div>
          ) : (
            <div className="rounded-[22px] bg-amber-50 border border-amber-200 p-5 text-center space-y-2">
              <Clock size={26} className="mx-auto text-amber-600" />
              <p className="text-[13.5px] font-black text-amber-900">Order Processing...</p>
              <p className="text-[11.5px] font-semibold text-amber-800/90 leading-relaxed">
                অ্যাডমিন আপনার প্রিমিয়াম অ্যাকাউন্টের Username ও Password ডেলিভারি করলেই বটে নোটিফিকেশন পাবেন এবং এখানে দেখতে পারবেন।
              </p>
            </div>
          )
        ) : (
          <div className="rounded-[22px] bg-white border border-indigo-100 p-4 shadow-xs">
            <p className="text-[10.5px] font-extrabold text-indigo-700 uppercase">Target Link</p>
            <code className="block text-[12px] font-bold text-slate-800 break-all mt-1.5">
              {liveSelectedOrder.link}
            </code>
          </div>
        )}

        <button
          type="button"
          onClick={() => setSelectedOrder(null)}
          className="w-full h-11 rounded-[18px] bg-white border border-indigo-200 text-indigo-700 font-black text-[13px] cursor-pointer active:scale-95 transition"
        >
          ← Back to Orders
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-3.5">
      {/* Search Bar */}
      <div className="relative">
        <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-indigo-500" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Order ID বা Service নামে খুঁজুন..."
          className="w-full h-[46px] pl-10 pr-4 rounded-[16px] bg-white border-2 border-indigo-100 focus:border-indigo-500 focus:outline-none text-[13px] font-semibold text-slate-800 placeholder:text-slate-400 shadow-xs"
        />
      </div>

      {/* Horizontal Status Filter Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
        {[
          { key: 'all', label: 'সব', activeBg: 'from-indigo-600 to-cyan-500', text: 'text-indigo-700' },
          { key: 'Pending', label: 'Pending', activeBg: 'from-amber-500 to-orange-500', text: 'text-amber-700' },
          { key: 'Processing', label: 'Processing', activeBg: 'from-cyan-500 to-blue-600', text: 'text-cyan-700' },
          { key: 'Completed', label: 'Completed', activeBg: 'from-emerald-500 to-teal-500', text: 'text-emerald-700' },
          { key: 'Cancelled', label: 'Cancelled', activeBg: 'from-rose-500 to-pink-600', text: 'text-rose-700' },
        ].map((tab) => {
          const isAct = statusFilter === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setStatusFilter(tab.key)}
              className={`shrink-0 h-9 px-3.5 rounded-full text-[11.5px] font-extrabold transition cursor-pointer border ${
                isAct
                  ? `bg-gradient-to-r ${tab.activeBg} text-white border-transparent shadow-md`
                  : `bg-white ${tab.text} border-indigo-100 hover:bg-indigo-50/60`
              }`}
            >
              {counts[tab.key]} {tab.label}
            </button>
          );
        })}
      </div>

      {/* Count & Refresh Row */}
      <div className="flex items-center justify-between px-0.5">
        <span className="text-[12px] font-extrabold text-indigo-700">
          {filtered.length} / {orders.length} টি অর্ডার দেখাচ্ছে
        </span>
        <button
          type="button"
          onClick={onRefreshToast}
          className="h-8 px-3 rounded-full bg-white border border-indigo-100 shadow-xs text-[11.5px] font-extrabold text-slate-700 flex items-center gap-1.5 active:scale-95 transition cursor-pointer"
        >
          <RefreshCw size={12} className="text-indigo-600" />
          <span>স্ট্যাটাস আপডেট</span>
        </button>
      </div>

      {/* Orders List or Empty State */}
      {filtered.length === 0 ? (
        <div className="py-16 text-center space-y-2.5">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-indigo-50 text-indigo-400 flex items-center justify-center">
            <PackageOpen size={34} strokeWidth={1.8} />
          </div>
          <p className="text-[14px] font-extrabold text-slate-500">কোনো অর্ডার পাওয়া যায়নি</p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {filtered.map((ord) => {
            const isPremium = ord.orderType === 'premium';
            const hasCreds = Boolean(ord.credentials && (ord.credentials.username || ord.credentials.password));
            const hasOtp = Boolean(ord.credentials?.otp);
            return (
              <div
                key={ord.id}
                onClick={() => setSelectedOrder(ord)}
                className="rounded-[20px] bg-white border border-indigo-100/90 p-3.5 shadow-[0_8px_20px_-12px_rgba(79,70,229,0.2)] space-y-2 cursor-pointer hover:border-indigo-300 active:scale-[0.99] transition"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <PlatformBadgeIcon platform={ord.platform || 'facebook'} size={24} />
                    <span className="px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 text-[11px] font-black">
                      {ord.id}
                    </span>
                    {isPremium && (
                      <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200 text-[9.5px] font-black flex items-center gap-0.5">
                        <Crown size={10} /> PRO
                      </span>
                    )}
                  </div>
                  <span className={`px-2.5 py-0.5 rounded-full text-[10.5px] font-black border inline-flex items-center gap-1 ${statusPillStyle(ord.status)}`}>
                    {ord.providerOrderId && (ord.status === 'Pending' || ord.status === 'Processing') && (
                      <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse" />
                    )}
                    <span>{ord.providerStatus || ord.status}</span>
                  </span>
                </div>

                <p className="text-[12.5px] font-extrabold text-slate-900 leading-snug">
                  {isPremium ? `${ord.productTitle || ord.serviceName}` : `#${ord.serviceId} · ${ord.serviceName}`}
                </p>

                {isPremium ? (
                  <div className="flex flex-wrap items-center gap-1.5">
                    {ord.planLabel && (
                      <span className="px-2.5 py-0.5 rounded-lg bg-indigo-50 text-indigo-700 text-[10.5px] font-extrabold">
                        📅 {ord.planLabel}
                      </span>
                    )}
                    {hasCreds ? (
                      <span className="px-2.5 py-0.5 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10.5px] font-black flex items-center gap-1">
                        <KeyRound size={11} /> View Login Details
                      </span>
                    ) : (
                      <span className="px-2.5 py-0.5 rounded-lg bg-amber-50 text-amber-700 text-[10.5px] font-bold">
                        ⏳ Processing — Tap to view
                      </span>
                    )}
                    {hasOtp && (
                      <span className="px-2 py-0.5 rounded-lg bg-cyan-50 text-cyan-700 border border-cyan-200 text-[10px] font-black">
                        🔐 OTP Ready
                      </span>
                    )}
                  </div>
                ) : (
                  <div className="space-y-1.5">
                    <p className="text-[11px] font-semibold text-indigo-600/90 truncate bg-indigo-50/50 px-2.5 py-1 rounded-lg">
                      🔗 {ord.link}
                    </p>
                    {ord.providerOrderId && (ord.startCount !== undefined || ord.remains !== undefined) && (
                      <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-extrabold">
                        {ord.startCount !== undefined && (
                          <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600">
                            Start: {ord.startCount}
                          </span>
                        )}
                        {ord.remains !== undefined && (
                          <span className="px-2 py-0.5 rounded-md bg-cyan-50 text-cyan-700 border border-cyan-100">
                            Remains: {ord.remains}
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                )}

                <div className="flex items-center justify-between text-[11.5px] pt-1 border-t border-slate-100">
                  <span className="font-bold text-slate-500">
                    Qty: <b className="text-slate-900">{Number(ord.quantity).toLocaleString()}</b> · {ord.createdAt}
                  </span>
                  <span className="font-black text-indigo-700 tabular-nums">
                    {formatPrice(ord.chargeBdt)}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* ============================================================================
   2. PREMIUM SUBSCRIPTION STORE (YouTube Premium, Telegram Premium, Netflix, etc.)
   ============================================================================ */
export function PremiumPage({
  premiumProducts = [],
  balanceBdt = 0,
  formatPrice,
  onBuyPremium,
  onGoToOrders,
}) {
  const [search, setSearch] = useState('');
  const [selectedProd, setSelectedProd] = useState(null);
  const [selectedPlanId, setSelectedPlanId] = useState('');
  const [qty, setQty] = useState(1);
  const [buyerNote, setBuyerNote] = useState('');
  const [tiktokUsername, setTiktokUsername] = useState('');
  const [tiktokPassword, setTiktokPassword] = useState('');
  const [buying, setBuying] = useState(false);
  const [buyErr, setBuyErr] = useState('');
  const [successOrder, setSuccessOrder] = useState(null);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return premiumProducts;
    return premiumProducts.filter(
      (p) =>
        String(p.title).toLowerCase().includes(q) ||
        String(p.platform).toLowerCase().includes(q) ||
        String(p.subtitle || '').toLowerCase().includes(q) ||
        (p.plans || []).some((pl) => String(pl.label).toLowerCase().includes(q))
    );
  }, [premiumProducts, search]);

  useEffect(() => {
    scrollPageTop();
  }, [selectedProd?.id]);

  const openProductModal = (prod) => {
    setSelectedProd(prod);
    setSelectedPlanId(prod.plans?.[0]?.id || '');
    setQty(1);
    setBuyerNote('');
    setTiktokUsername('');
    setTiktokPassword('');
    setBuyErr('');
    scrollPageTop();
  };

  const activePlan = useMemo(() => {
    if (!selectedProd) return null;
    return (selectedProd.plans || []).find((p) => p.id === selectedPlanId) || selectedProd.plans?.[0] || null;
  }, [selectedProd, selectedPlanId]);

  const totalChargeBdt = activePlan ? Number(activePlan.priceBdt) * qty : 0;

  const handleConfirmBuy = async () => {
    if (!selectedProd || !activePlan || buying) return;
    const isTikTokCoin = selectedProd.platform === 'tiktok_coin';
    if (isTikTokCoin && (!tiktokUsername.trim() || !tiktokPassword.trim())) {
      setBuyErr('অনুগ্রহ করে আপনার TikTok Username এবং Password দুটোই দিন।');
      return;
    }
    if (balanceBdt < totalChargeBdt) {
      setBuyErr(`পর্যাপ্ত ব্যালেন্স নেই! প্রয়োজন ${formatPrice(totalChargeBdt)}, আপনার ব্যালেন্স ${formatPrice(balanceBdt)}।`);
      return;
    }
    setBuying(true);
    setBuyErr('');
    try {
      const created = await onBuyPremium({
        productId: selectedProd.id,
        planId: activePlan.id,
        quantity: qty,
        buyerNote: buyerNote.trim(),
        ...(isTikTokCoin
          ? { tiktokUsername: tiktokUsername.trim(), tiktokPassword: tiktokPassword.trim() }
          : {}),
      });
      setSelectedProd(null);
      setSuccessOrder(created);
    } catch (err) {
      setBuyErr(err?.message || 'অর্ডার করতে সমস্যা হয়েছে।');
    } finally {
      setBuying(false);
    }
  };

  /* ==================== FULL-SCREEN BUY PREMIUM PACKAGE PAGE ==================== */
  if (selectedProd) {
    return (
      <div className="space-y-4 pb-6">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setSelectedProd(null)}
            className="w-10 h-10 rounded-2xl bg-white border border-indigo-100 text-slate-700 flex items-center justify-center shadow-xs active:scale-92 transition cursor-pointer shrink-0"
          >
            <ArrowLeft size={18} />
          </button>
          <div className="flex items-center gap-2.5 min-w-0 flex-1">
            <div className="w-11 h-11 rounded-2xl bg-white border border-indigo-100 flex items-center justify-center shadow-xs shrink-0">
              <PlatformBadgeIcon platform={selectedProd.platform} size={28} />
            </div>
            <div className="min-w-0">
              <h2 className="text-[16px] font-black text-slate-900 truncate">{selectedProd.title}</h2>
              <p className="text-[11px] font-semibold text-slate-500 truncate">
                {selectedProd.subtitle || 'Instant Delivery • Full Warranty'}
              </p>
            </div>
          </div>
        </div>

        {/* Duration / Coin Package Selector */}
        <div className="rounded-[22px] bg-white border border-indigo-100 p-4 shadow-xs space-y-2.5">
          <p className="text-[10.5px] font-extrabold text-slate-600 uppercase tracking-wider">
            {selectedProd.platform === 'tiktok_coin'
              ? '১. কত কয়েন নিবেন সিলেক্ট করুন'
              : '১. প্যাকেজ / মেয়াদ সিলেক্ট করুন'}
          </p>
          <div className="grid grid-cols-2 gap-2.5">
            {(selectedProd.plans || []).map((plan) => {
              const isSel = plan.id === activePlan?.id;
              return (
                <button
                  key={plan.id}
                  type="button"
                  onClick={() => setSelectedPlanId(plan.id)}
                  className={`p-3.5 rounded-2xl border-2 text-left transition cursor-pointer ${
                    isSel
                      ? 'border-indigo-600 bg-indigo-50/75 shadow-xs'
                      : 'border-slate-200 bg-white hover:border-indigo-200'
                  }`}
                >
                  <p className="text-[12.5px] font-black text-slate-900">{plan.label}</p>
                  <p className="text-[15px] font-black text-indigo-700 mt-0.5 tabular-nums">
                    {formatPrice(plan.priceBdt)}
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Quantity Stepper */}
        <div className="rounded-[22px] bg-white border border-indigo-100 p-4 shadow-xs flex items-center justify-between gap-2">
          <div>
            <p className="text-[12px] font-black text-slate-800">২. কতটি প্যাকেজ নিবেন?</p>
            <p className="text-[10.5px] font-semibold text-slate-500">প্যাকেজের সংখ্যা কমাতে বা বাড়াতে পারবেন</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setQty((q) => Math.max(1, q - 1))}
              className="w-9 h-9 rounded-xl bg-slate-50 border border-indigo-200 text-indigo-700 flex items-center justify-center active:scale-90 transition cursor-pointer"
            >
              <Minus size={15} strokeWidth={2.6} />
            </button>
            <span className="w-8 text-center text-[15px] font-black text-slate-900 tabular-nums">
              {qty}
            </span>
            <button
              type="button"
              onClick={() => setQty((q) => Math.min(20, q + 1))}
              className="w-9 h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center active:scale-90 transition cursor-pointer"
            >
              <Plus size={15} strokeWidth={2.6} />
            </button>
          </div>
        </div>

        {/* TikTok Login Inputs (Required for TikTok Coins) OR Optional Note */}
        {selectedProd.platform === 'tiktok_coin' ? (
          <div className="rounded-[22px] bg-white border border-amber-200 p-4 shadow-xs space-y-3">
            <p className="text-[11px] font-black text-amber-800 uppercase flex items-center gap-1.5">
              <KeyRound size={13} /> ৩. আপনার TikTok অ্যাকাউন্ট তথ্য (বাধ্যতামূলক)
            </p>
            <div>
              <label className="block text-[10.5px] font-extrabold text-slate-600 uppercase mb-1">
                TikTok Username / Email / Phone <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                value={tiktokUsername}
                onChange={(e) => setTiktokUsername(e.target.value)}
                placeholder="@username বা ইমেইল/নাম্বার দিন..."
                className="w-full h-11 px-3.5 rounded-xl bg-slate-50 border border-indigo-200 focus:border-indigo-500 focus:outline-none text-[13px] font-bold text-slate-900"
              />
            </div>
            <div>
              <label className="block text-[10.5px] font-extrabold text-slate-600 uppercase mb-1">
                TikTok Password <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                value={tiktokPassword}
                onChange={(e) => setTiktokPassword(e.target.value)}
                placeholder="আপনার TikTok পাসওয়ার্ড দিন..."
                className="w-full h-11 px-3.5 rounded-xl bg-slate-50 border border-indigo-200 focus:border-indigo-500 focus:outline-none text-[13px] font-bold text-slate-900"
              />
            </div>
          </div>
        ) : (
          <div className="rounded-[22px] bg-white border border-indigo-100 p-4 shadow-xs space-y-1.5">
            <label className="block text-[10.5px] font-extrabold text-slate-600 uppercase">
              নোট / ইমেইল / ইউজারনেম (ঐচ্ছিক)
            </label>
            <input
              type="text"
              value={buyerNote}
              onChange={(e) => setBuyerNote(e.target.value)}
              placeholder="যদি কোনো বিশেষ তথ্য দিতে চান..."
              className="w-full h-11 px-3.5 rounded-xl bg-slate-50 border border-indigo-200 focus:border-indigo-500 focus:outline-none text-[12.5px] font-semibold"
            />
          </div>
        )}

        {/* Total Summary */}
        <div className="rounded-[22px] bg-indigo-50/85 border-2 border-indigo-200 p-4 flex items-center justify-between">
          <div>
            <p className="text-[10.5px] font-extrabold text-indigo-700 uppercase">মোট মূল্য ({qty}×)</p>
            <p className="text-[22px] font-black text-slate-900 tabular-nums">
              {formatPrice(totalChargeBdt)}
            </p>
          </div>
          <div className="text-right">
            <p className="text-[10.5px] font-bold text-slate-500">আপনার ব্যালেন্স</p>
            <p className={`text-[14px] font-black tabular-nums ${balanceBdt >= totalChargeBdt ? 'text-emerald-600' : 'text-rose-600'}`}>
              {formatPrice(balanceBdt)}
            </p>
          </div>
        </div>

        {buyErr && (
          <p className="text-[11.5px] font-bold text-rose-600 bg-rose-50 px-3.5 py-2.5 rounded-xl border border-rose-200">
            {buyErr}
          </p>
        )}

        <button
          type="button"
          disabled={buying || !activePlan}
          onClick={handleConfirmBuy}
          className="w-full h-12 rounded-[18px] text-white font-black text-[14px] flex items-center justify-center gap-2 active:scale-[0.98] transition cursor-pointer disabled:opacity-60"
          style={{
            background: 'linear-gradient(100deg, #4338CA 0%, #6366F1 48%, #0EA5E9 100%)',
            boxShadow: '0 12px 24px -8px rgba(79,70,229,0.6)',
          }}
        >
          <CheckCircle2 size={17} />
          <span>{buying ? 'Processing...' : `Buy Now (${formatPrice(totalChargeBdt)})`}</span>
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Premium Hero Banner */}
      <div
        className="relative overflow-hidden rounded-[24px] p-4 shadow-[0_14px_30px_-10px_rgba(79,70,229,0.5)] flex items-center justify-between gap-3"
        style={{
          background: 'linear-gradient(125deg, #1E1B4B 0%, #4338CA 52%, #0891B2 100%)',
        }}
      >
        <div className="flex items-center gap-3 min-w-0">
          <span className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-300 to-amber-500 text-slate-950 flex items-center justify-center shadow-lg shrink-0">
            <Crown size={24} strokeWidth={2.4} />
          </span>
          <div className="min-w-0">
            <h2 className="text-[17px] font-black text-white leading-tight">প্রিমিয়াম সাবস্ক্রিপশন</h2>
            <p className="text-[11px] font-semibold text-indigo-100/85 mt-0.5 leading-snug">
              YouTube, Telegram, Netflix ও আরও অনেক প্রিমিয়াম প্যাকেজ
            </p>
          </div>
        </div>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-indigo-500" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="YouTube, Telegram, Netflix খুঁজুন..."
          className="w-full h-[46px] pl-10 pr-4 rounded-[16px] bg-white border border-indigo-100 focus:border-indigo-500 focus:outline-none text-[13px] font-semibold text-slate-800 placeholder:text-slate-400 shadow-xs"
        />
      </div>

      {/* 2-Column Premium Subscription Cards */}
      {filteredProducts.length === 0 ? (
        <div className="py-14 text-center space-y-2">
          <Crown size={34} className="mx-auto text-indigo-300" />
          <p className="text-[13.5px] font-extrabold text-slate-500">কোনো প্রিমিয়াম সার্ভিস পাওয়া যায়নি</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3">
          {filteredProducts.map((prod) => {
            const minPrice = prod.plans?.length
              ? Math.min(...prod.plans.map((p) => Number(p.priceBdt) || 0))
              : 0;
            return (
              <button
                key={prod.id}
                type="button"
                onClick={() => openProductModal(prod)}
                className="relative rounded-[22px] bg-white border border-indigo-100/90 p-4 shadow-[0_10px_24px_-12px_rgba(79,70,229,0.22)] flex flex-col items-center text-center gap-2 hover:border-indigo-400 active:scale-95 transition cursor-pointer"
              >
                {prod.badge && (
                  <span className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200 text-[9px] font-black">
                    {prod.badge}
                  </span>
                )}
                <div className="w-14 h-14 rounded-2xl bg-indigo-50/75 flex items-center justify-center mt-1">
                  <PlatformBadgeIcon platform={prod.platform} size={36} />
                </div>
                <p className="text-[13.5px] font-black text-slate-900 leading-tight mt-0.5">
                  {prod.title}
                </p>
                <p className="text-[11.5px] font-black text-indigo-700">
                  {formatPrice(minPrice)} থেকে
                </p>
                <span className="px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-600 text-[10px] font-extrabold">
                  {prod.plans?.length || 0}টি প্যাকেজ
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* Order Processing Success Popup */}
      {successOrder && (
        <ModalPortal onClose={() => setSuccessOrder(null)}>
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[350px] rounded-[28px] bg-white p-6 shadow-2xl border border-indigo-100 text-center space-y-4 max-h-[85dvh] overflow-y-auto"
          >
            <div
              className="w-16 h-16 mx-auto rounded-full text-white flex items-center justify-center shadow-lg"
              style={{ background: 'linear-gradient(135deg, #4F46E5 0%, #0EA5E9 100%)' }}
            >
              <Crown size={30} strokeWidth={2.4} />
            </div>
            <div className="space-y-1">
              <span className="inline-block px-3 py-1 rounded-full bg-cyan-50 border border-cyan-200 text-cyan-700 text-[10.5px] font-black uppercase">
                ORDER PROCESSING
              </span>
              <h3 className="text-[17px] font-black text-slate-900 pt-1">
                প্রিমিয়াম অর্ডার সফল হয়েছে!
              </h3>
              <p className="text-[12px] font-semibold text-slate-500 leading-relaxed">
                অ্যাডমিন আপনার অ্যাকাউন্টের Username ও Password ডেলিভারি করলেই বটে নোটিফিকেশন পাবেন এবং Orders পেজেও দেখতে পারবেন।
              </p>
            </div>
            <div className="rounded-2xl bg-indigo-50/70 border border-indigo-100 p-3 text-left text-[12px] space-y-1 font-bold text-slate-700">
              <div className="flex justify-between">
                <span className="text-slate-500">Order ID:</span>
                <span className="text-indigo-700 font-black">{successOrder.id}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Service:</span>
                <span className="font-black text-slate-900">{successOrder.productTitle}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Package:</span>
                <span>{successOrder.planLabel} (×{successOrder.quantity})</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Paid:</span>
                <span className="text-emerald-600 font-black">{formatPrice(successOrder.chargeBdt)}</span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setSuccessOrder(null);
                onGoToOrders?.();
              }}
              className="w-full h-11 rounded-2xl text-white font-black text-[13px] cursor-pointer active:scale-95 transition"
              style={{ background: 'linear-gradient(100deg, #4338CA 0%, #0EA5E9 100%)' }}
            >
              View in Orders →
            </button>
          </div>
        </ModalPortal>
      )}
    </div>
  );
}

/* ============================================================================
   3. FUNDS PAGE (Video 00:00–00:07 Layout + bKash, Nagad, USDT BEP-20, GRAM)
   ============================================================================ */
export function FundsPage({
  tgUser,
  balanceBdt,
  selectedCurrency,
  formatPrice,
  paymentMethods,
  deposits,
  cryptoRates,
  onSubmitDeposit,
  onAutoDepositSuccess,
}) {
  const [selectedMethodId, setSelectedMethodId] = useState(paymentMethods[0]?.id || 'bkash');
  const [checkoutMethod, setCheckoutMethod] = useState(null);
  const [reviewPopup, setReviewPopup] = useState(null);
  const [autoSuccessPopup, setAutoSuccessPopup] = useState(null);
  const [submittingDep, setSubmittingDep] = useState(false);
  const [amountBdt, setAmountBdt] = useState('');
  const [trxId, setTrxId] = useState('');
  const [senderInfo, setSenderInfo] = useState('');
  const [copiedKey, setCopiedKey] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // TrustPay Auto-Deposit state (GRAM / USDT BEP-20)
  const [tpLoading, setTpLoading] = useState(false);
  const [tpInitData, setTpInitData] = useState(null);
  const [tpError, setTpError] = useState('');
  const [usdtTxHash, setUsdtTxHash] = useState('');
  const [cryptoInputAmt, setCryptoInputAmt] = useState('');
  const [tpVerifying, setTpVerifying] = useState(false);
  const [showManualFallback, setShowManualFallback] = useState(false);

  const activeMethod = paymentMethods.find((m) => m.id === selectedMethodId) || paymentMethods[0];
  const isCryptoAuto = checkoutMethod && (checkoutMethod.id === 'gram_ton' || checkoutMethod.id === 'usdt_bep20');

  const copyVal = (key, val) => {
    if (!val) return;
    navigator.clipboard?.writeText(String(val)).catch(() => {});
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(''), 1800);
  };

  const initTrustPayDeposit = async (method) => {
    const asset = method.id === 'gram_ton' ? 'GRAM' : 'USDT';
    setTpLoading(true);
    setTpError('');
    setTpInitData(null);
    setShowManualFallback(false);
    try {
      const res = await fetch('/api/trustpay/deposit/init', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: tgUser?.id || '8799135330', asset }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || data.success === false) {
        throw new Error(data.error || `Auto-deposit init failed (${res.status})`);
      }
      setTpInitData(data);
    } catch (err) {
      setTpError(err?.message || 'TrustPay Auto-Deposit লোড করা যায়নি।');
    } finally {
      setTpLoading(false);
    }
  };

  useEffect(() => {
    scrollPageTop();
    if (checkoutMethod && (checkoutMethod.id === 'gram_ton' || checkoutMethod.id === 'usdt_bep20')) {
      initTrustPayDeposit(checkoutMethod);
    }
  }, [checkoutMethod?.id]);

  const handleVerifyGram = async () => {
    if (tpVerifying || !tpInitData?.commentCode) return;
    setTpVerifying(true);
    setErrorMsg('');
    try {
      const res = await fetch('/api/trustpay/deposit/verify-gram', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: tgUser?.id || '8799135330',
          userName: tgUser?.name || 'User',
          commentCode: tpInitData.commentCode,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.credited) {
        throw new Error(data.error || 'এখনো GRAM ডিপোজিট ভেরিফাই হয়নি।');
      }
      onAutoDepositSuccess?.(data);
      if (data.nextCommentCode) {
        setTpInitData((prev) => (prev ? { ...prev, commentCode: data.nextCommentCode } : prev));
      }
      setAutoSuccessPopup({
        asset: 'GRAM (TON)',
        cryptoAmount: data.amount,
        amountBdt: data.amountBdt,
        txHash: data.txHash,
      });
      setCheckoutMethod(null);
    } catch (err) {
      setErrorMsg(err?.message || 'GRAM ভেরিফাই ব্যর্থ হয়েছে।');
    } finally {
      setTpVerifying(false);
    }
  };

  const handleVerifyUsdt = async (e) => {
    e.preventDefault();
    if (tpVerifying) return;
    if (!usdtTxHash.trim()) {
      setErrorMsg('অনুগ্রহ করে BEP-20 Transaction Hash (0x...) দিন।');
      return;
    }
    setTpVerifying(true);
    setErrorMsg('');
    try {
      const res = await fetch('/api/trustpay/deposit/verify-usdt', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: tgUser?.id || '8799135330',
          userName: tgUser?.name || 'User',
          txHash: usdtTxHash.trim(),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.credited) {
        throw new Error(data.error || 'USDT BEP-20 ভেরিফাই হয়নি।');
      }
      onAutoDepositSuccess?.(data);
      setUsdtTxHash('');
      if (data.nextReferenceCode) {
        setTpInitData((prev) => (prev ? { ...prev, referenceCode: data.nextReferenceCode } : prev));
      }
      setAutoSuccessPopup({
        asset: 'USDT (BEP-20)',
        cryptoAmount: data.amount,
        amountBdt: data.amountBdt,
        txHash: data.txHash,
      });
      setCheckoutMethod(null);
    } catch (err) {
      setErrorMsg(err?.message || 'USDT ভেরিফাই ব্যর্থ হয়েছে।');
    } finally {
      setTpVerifying(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const targetMethod = checkoutMethod || activeMethod;
    if (submittingDep || !targetMethod) return;
    const num = parseFloat(amountBdt);
    const minDep = targetMethod?.id === 'bkash' || targetMethod?.id === 'nagad' ? 10 : (targetMethod?.minBdt || 50);
    if (!Number.isFinite(num) || num < minDep) {
      setErrorMsg(`ন্যূনতম ডিপোজিট ৳${minDep} হতে হবে।`);
      return;
    }
    if (!trxId.trim()) {
      setErrorMsg('অনুগ্রহ করে TrxID / Transaction Hash দিন।');
      return;
    }
    setSubmittingDep(true);
    try {
      const created = await onSubmitDeposit({
        methodId: targetMethod.id,
        methodName: targetMethod.name,
        amountBdt: num,
        trxId: trxId.trim(),
        senderInfo: senderInfo.trim() || targetMethod.name,
      });
      setAmountBdt('');
      setTrxId('');
      setSenderInfo('');
      setErrorMsg('');
      setCheckoutMethod(null);
      setReviewPopup(created || {
        id: 'PENDING',
        methodName: targetMethod.name,
        amountBdt: num,
        trxId: trxId.trim(),
      });
    } catch (err) {
      setErrorMsg(err?.message || 'ডিপোজিট সাবমিট করতে সমস্যা হয়েছে।');
    } finally {
      setSubmittingDep(false);
    }
  };

  const methodIcon = (m, isGrid = false) => {
    if (m.id === 'bkash') {
      return (
        <span
          className={`${
            isGrid ? 'w-[72px] h-[42px] rounded-xl px-2 py-1' : 'w-12 h-11 rounded-xl p-1'
          } bg-white shadow-xs border border-pink-100/90 flex items-center justify-center shrink-0 overflow-hidden`}
        >
          <img
            src="https://trustpay-bot.com/app/bkash.png"
            alt="bKash"
            className="w-full h-full object-contain"
          />
        </span>
      );
    }
    if (m.id === 'nagad') {
      return (
        <span
          className={`${
            isGrid ? 'w-[72px] h-[42px] rounded-xl px-2 py-1' : 'w-12 h-11 rounded-xl p-1'
          } bg-white shadow-xs border border-orange-100/90 flex items-center justify-center shrink-0 overflow-hidden`}
        >
          <img
            src="https://trustpay-bot.com/app/nagad.png"
            alt="Nagad"
            className="w-full h-full object-contain"
          />
        </span>
      );
    }
    if (m.id === 'usdt_bep20') {
      return (
        <span
          className={`${
            isGrid ? 'w-[42px] h-[42px] rounded-xl' : 'w-11 h-11 rounded-xl'
          } shadow-sm flex items-center justify-center shrink-0 overflow-hidden`}
        >
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 56 56" width="100%" height="100%" aria-label="USDT BEP-20">
            <circle cx="28" cy="28" r="28" fill="#26A17B" />
            <path
              fill="#FFFFFF"
              d="M37.2,16H18.8c-0.4,0-0.8,0.3-0.8,0.8v4.8c0,0.4,0.3,0.8,0.8,0.8h6.4v3.1c-5.7,0.3-10,1.4-10,2.8c0,1.3,4.3,2.5,10,2.8v9.9c0,0.4,0.3,0.8,0.8,0.8h3.6c0.4,0,0.8-0.3,0.8-0.8v-9.9c5.7-0.3,10-1.4,10-2.8c0-1.3-4.3-2.5-10-2.8v-3.1h6.4c0.4,0,0.8-0.3,0.8-0.8v-4.8C38,16.3,37.6,16,37.2,16z M28,29.1c-4.9,0-8.6-0.8-8.6-1.8c0-1,3.7-1.8,8.6-1.8s8.6,0.8,8.6,1.8C36.6,28.3,32.9,29.1,28,29.1z"
            />
          </svg>
        </span>
      );
    }
    return (
      <span
        className={`${
          isGrid ? 'w-[42px] h-[42px] rounded-xl' : 'w-11 h-11 rounded-xl'
        } shadow-sm flex items-center justify-center shrink-0 overflow-hidden`}
      >
        <svg width="100%" height="100%" viewBox="0 0 56 56" fill="none" xmlns="http://www.w3.org/2000/svg" aria-label="GRAM (TON)">
          <circle cx="28" cy="28" r="28" fill="#0098EA" />
          <circle cx="28" cy="28" r="27.25" stroke="white" strokeOpacity="0.22" strokeWidth="1.2" />
          <path
            d="M37.5603 15.6277H18.4386C14.9228 15.6277 12.6944 19.4202 14.4632 22.4861L26.2644 42.9409C27.0345 44.2765 28.9644 44.2765 29.7345 42.9409L41.5381 22.4861C43.3045 19.4251 41.0761 15.6277 37.5627 15.6277H37.5603ZM26.2548 36.8068L23.6847 31.8327L17.4833 20.7414C17.0742 20.0315 17.5795 19.1218 18.4362 19.1218H26.2524V36.8092L26.2548 36.8068ZM38.5108 20.739L32.3118 31.8351L29.7417 36.8068V19.1194H37.5579C38.4146 19.1194 38.9199 20.0291 38.5108 20.739Z"
            fill="white"
          />
        </svg>
      </span>
    );
  };

  /* ==================== FULL-SCREEN DEDICATED ADD MONEY PAGE ==================== */
  if (checkoutMethod) {
    return (
      <div className="space-y-4 pb-10 animate-tab-in">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => {
              setCheckoutMethod(null);
              setErrorMsg('');
              setTpError('');
            }}
            className="w-10 h-10 rounded-2xl bg-white border border-indigo-100 text-slate-700 flex items-center justify-center shadow-xs active:scale-92 transition cursor-pointer shrink-0"
          >
            <ArrowLeft size={18} />
          </button>
          <div className="flex items-center gap-2.5 min-w-0 flex-1">
            {methodIcon(checkoutMethod)}
            <div className="min-w-0">
              <h2 className="text-[16px] font-black text-slate-900 truncate">
                Add Money — {checkoutMethod.name}
              </h2>
              <p className="text-[11px] font-semibold text-slate-500">
                {checkoutMethod.id === 'gram_ton'
                  ? `⚡ Auto-Deposit • 1 GRAM = ৳${tpInitData?.rateBdt || cryptoRates?.gramRateBdt || 2.5}`
                  : checkoutMethod.id === 'usdt_bep20'
                  ? `⚡ Auto-Deposit • 1 USDT = ৳${tpInitData?.rateBdt || cryptoRates?.usdtRateBdt || 125}`
                  : `${checkoutMethod.rateNote} • Min ৳${checkoutMethod.minBdt}`}
              </p>
            </div>
          </div>
        </div>

        {isCryptoAuto && !showManualFallback ? (
          <div className="space-y-3.5">
            <div
              className="rounded-[22px] p-4 text-white shadow-md space-y-1.5"
              style={{
                background:
                  checkoutMethod.id === 'gram_ton'
                    ? 'linear-gradient(135deg, #0369A1 0%, #0098EA 55%, #4F46E5 100%)'
                    : 'linear-gradient(135deg, #065F46 0%, #26A17B 55%, #0EA5E9 100%)',
              }}
            >
              <div className="flex items-center justify-between">
                <span className="px-2.5 py-0.5 rounded-full bg-white/20 text-[10px] font-black uppercase">
                  ⚡ TrustPay Zero-Trust Auto-Deposit
                </span>
                <button
                  type="button"
                  onClick={() => initTrustPayDeposit(checkoutMethod)}
                  className="px-2.5 py-1 rounded-full bg-white/15 text-[10.5px] font-black flex items-center gap-1 cursor-pointer"
                >
                  <RefreshCw size={11} className={tpLoading ? 'animate-spin' : ''} /> Refresh
                </button>
              </div>
              <p className="text-[14px] font-black pt-1">
                {checkoutMethod.id === 'gram_ton'
                  ? 'TON নেটওয়ার্কে GRAM পাঠিয়ে সাথে সাথে অটো ব্যালেন্স নিন'
                  : 'BNB Smart Chain (BEP-20) দিয়ে USDT পাঠিয়ে অটো ভেরিফাই করুন'}
              </p>
            </div>

            {tpLoading ? (
              <div className="rounded-[22px] bg-white border border-indigo-100 p-8 text-center space-y-2.5">
                <Loader2 size={28} className="mx-auto text-indigo-600 animate-spin" />
                <p className="text-[13px] font-black text-slate-700">ডিপোজিট অ্যাড্রেস ও ইউনিক কোড লোড হচ্ছে...</p>
              </div>
            ) : tpError ? (
              <div className="rounded-[22px] bg-white border border-rose-200 p-4 space-y-3">
                <div className="flex items-start gap-2.5 text-rose-700">
                  <AlertTriangle size={18} className="shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <p className="text-[12.5px] font-black">Auto-Deposit সংযোগ পাওয়া যায়নি</p>
                    <p className="text-[11.5px] font-semibold text-rose-600/90 leading-relaxed">{tpError}</p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => initTrustPayDeposit(checkoutMethod)}
                    className="h-10 rounded-xl bg-indigo-600 text-white text-[12px] font-black cursor-pointer"
                  >
                    আবার চেষ্টা করুন
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowManualFallback(true)}
                    className="h-10 rounded-xl bg-slate-100 text-slate-700 text-[12px] font-black cursor-pointer"
                  >
                    Manual Deposit
                  </button>
                </div>
              </div>
            ) : tpInitData ? (
              <div className="space-y-3.5">
                {/* Live Crypto -> BDT Calculator (Admin Rate) */}
                {(() => {
                  const isGram = checkoutMethod.id === 'gram_ton';
                  const liveRate = Number(
                    tpInitData.rateBdt || (isGram ? cryptoRates?.gramRateBdt : cryptoRates?.usdtRateBdt) || (isGram ? 2.5 : 125)
                  );
                  const numIn = parseFloat(cryptoInputAmt);
                  const calcBdt = Number.isFinite(numIn) && numIn > 0 ? numIn * liveRate : 0;
                  return (
                    <div className="rounded-[24px] bg-white/95 border border-indigo-100/90 p-4 shadow-[0_12px_28px_-14px_rgba(79,70,229,0.24)] space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <label className="text-[11px] font-black text-slate-800 flex items-center gap-1.5">
                          <span className="w-5 h-5 rounded-lg bg-indigo-100 text-indigo-700 text-[10px] font-black flex items-center justify-center">৳</span>
                          <span>কত {isGram ? 'GRAM' : 'USDT'} ডিপোজিট করবেন?</span>
                        </label>
                        <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-black border border-emerald-200 shrink-0">
                          1 {isGram ? 'GRAM' : 'USDT'} = ৳{liveRate.toFixed(2)}
                        </span>
                      </div>
                      <input
                        type="number"
                        step="any"
                        min="0"
                        value={cryptoInputAmt}
                        onChange={(e) => setCryptoInputAmt(e.target.value)}
                        placeholder={isGram ? 'পরিমাণ লিখুন (যেমন: 100 GRAM)' : 'পরিমাণ লিখুন (যেমন: 5 USDT)'}
                        className="w-full h-12 px-4 rounded-2xl bg-slate-50/90 border border-indigo-200/80 focus:border-indigo-500 focus:bg-white focus:outline-none text-[15px] font-black text-slate-900 transition"
                      />
                      <div
                        className="rounded-2xl px-4 py-3 flex items-center justify-between border border-emerald-200/80"
                        style={{ background: 'linear-gradient(135deg, #ECFDF5 0%, #F0FDF4 100%)' }}
                      >
                        <span className="text-[11.5px] font-extrabold text-emerald-800">আপনার ব্যালেন্সে যোগ হবে:</span>
                        <span className="text-[18px] font-black text-emerald-700 tabular-nums">
                          ৳{calcBdt.toFixed(2)}
                        </span>
                      </div>
                    </div>
                  );
                })()}

                <div className="rounded-[24px] bg-white/95 border border-indigo-100/90 p-4 shadow-[0_12px_28px_-14px_rgba(79,70,229,0.22)] space-y-2.5">
                  <p className="text-[10.5px] font-black text-indigo-700 uppercase tracking-wide flex items-center gap-1.5">
                    <span className="w-5 h-5 rounded-lg bg-indigo-600 text-white text-[10px] flex items-center justify-center">01</span>
                    <span>{checkoutMethod.id === 'gram_ton' ? 'GRAM (TON) Deposit Address' : 'USDT (BEP-20) Deposit Address'}</span>
                  </p>
                  <div className="rounded-2xl bg-indigo-50/75 border border-indigo-200/80 p-3 flex items-center justify-between gap-2">
                    <code className="text-[11.5px] font-black text-slate-900 break-all">
                      {tpInitData.depositAddress}
                    </code>
                    <button
                      type="button"
                      onClick={() => copyVal('addr', tpInitData.depositAddress)}
                      className="shrink-0 px-3 py-2 rounded-xl bg-indigo-600 text-white text-[11px] font-black flex items-center gap-1 shadow-xs active:scale-95 transition cursor-pointer"
                    >
                      {copiedKey === 'addr' ? <Check size={12} /> : <Copy size={12} />}
                      <span>{copiedKey === 'addr' ? 'Copied' : 'Copy'}</span>
                    </button>
                  </div>
                </div>

                {checkoutMethod.id === 'gram_ton' ? (
                  <>
                    <div className="rounded-[22px] bg-amber-50 border-2 border-amber-300 p-4 space-y-2">
                      <p className="text-[11px] font-black text-amber-800 uppercase flex items-center gap-1.5">
                        <AlertTriangle size={14} /> ২. ইউনিক Comment / Memo Code (বাধ্যতামূলক)
                      </p>
                      <div className="rounded-xl bg-white border border-amber-200 p-3 flex items-center justify-between gap-2">
                        <code className="text-[18px] font-black tracking-widest text-slate-900">
                          {tpInitData.commentCode}
                        </code>
                        <button
                          type="button"
                          onClick={() => copyVal('code', tpInitData.commentCode)}
                          className="shrink-0 px-3 py-1.5 rounded-xl bg-amber-500 text-slate-950 text-[11px] font-black flex items-center gap-1 cursor-pointer"
                        >
                          {copiedKey === 'code' ? <Check size={12} /> : <Copy size={12} />}
                          <span>{copiedKey === 'code' ? 'Copied' : 'Copy'}</span>
                        </button>
                      </div>
                      <p className="text-[11px] font-bold text-amber-900/90 leading-relaxed">
                        ⚠️ GRAM পাঠানোর সময় অবশ্যই Memo/Comment ঘরে উপরের কোডটি বসাবেন। ভেরিফাই হওয়ার সাথে সাথে আপনার ব্যালেন্সে টাকা যোগ হবে এবং নতুন কোড তৈরি হবে।
                      </p>
                    </div>

                    {errorMsg && (
                      <p className="text-[11.5px] font-bold text-rose-600 bg-rose-50 px-3.5 py-2.5 rounded-xl border border-rose-200">
                        {errorMsg}
                      </p>
                    )}

                    <button
                      type="button"
                      disabled={tpVerifying}
                      onClick={handleVerifyGram}
                      className="w-full h-12 rounded-[18px] text-white font-black text-[14px] flex items-center justify-center gap-2 active:scale-[0.98] transition cursor-pointer disabled:opacity-60"
                      style={{
                        background: 'linear-gradient(100deg, #0369A1 0%, #0098EA 50%, #4F46E5 100%)',
                        boxShadow: '0 12px 24px -8px rgba(0,152,234,0.55)',
                      }}
                    >
                      {tpVerifying ? <Loader2 size={17} className="animate-spin" /> : <CheckCircle2 size={17} />}
                      <span>{tpVerifying ? 'Verifying on TON...' : 'I Paid — Verify GRAM Deposit'}</span>
                    </button>
                  </>
                ) : (
                  <form onSubmit={handleVerifyUsdt} className="space-y-3.5">
                    <div className="rounded-[22px] bg-white border border-emerald-200 p-4 space-y-2.5 text-[11.5px]">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-slate-500">Network</span>
                        <span className="px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-700 font-black border border-amber-200">
                          BNB Smart Chain (BEP-20)
                        </span>
                      </div>
                      {tpInitData.referenceCode && (
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-slate-500">Reference Code</span>
                          <code className="font-black text-indigo-700">{tpInitData.referenceCode}</code>
                        </div>
                      )}
                      {tpInitData.tokenContract && (
                        <div className="pt-1 border-t border-slate-100">
                          <p className="text-[10px] font-bold text-slate-400 uppercase">USDT BEP-20 Contract</p>
                          <code className="text-[10.5px] font-bold text-slate-700 break-all">
                            {tpInitData.tokenContract}
                          </code>
                        </div>
                      )}
                    </div>

                    <div className="rounded-[22px] bg-white border border-indigo-100 p-4 space-y-2.5">
                      <label className="block text-[11px] font-extrabold text-slate-700 uppercase">
                        ২. BEP-20 Transaction Hash (TxID) দিন *
                      </label>
                      <input
                        type="text"
                        required
                        value={usdtTxHash}
                        onChange={(e) => setUsdtTxHash(e.target.value)}
                        placeholder="0x..."
                        className="w-full h-11 px-3.5 rounded-xl bg-slate-50 border border-indigo-200 focus:border-emerald-500 focus:outline-none text-[12.5px] font-mono font-bold text-slate-900"
                      />
                      <p className="text-[10.5px] font-semibold text-slate-500">
                        USDT পাঠানোর পর Binance / Trust Wallet থেকে TX Hash কপি করে এখানে পেস্ট করুন।
                      </p>
                    </div>

                    {errorMsg && (
                      <p className="text-[11.5px] font-bold text-rose-600 bg-rose-50 px-3.5 py-2.5 rounded-xl border border-rose-200">
                        {errorMsg}
                      </p>
                    )}

                    <button
                      type="submit"
                      disabled={tpVerifying}
                      className="w-full h-12 rounded-[18px] text-white font-black text-[14px] flex items-center justify-center gap-2 active:scale-[0.98] transition cursor-pointer disabled:opacity-60"
                      style={{
                        background: 'linear-gradient(100deg, #065F46 0%, #26A17B 55%, #0EA5E9 100%)',
                        boxShadow: '0 12px 24px -8px rgba(38,161,123,0.55)',
                      }}
                    >
                      {tpVerifying ? <Loader2 size={17} className="animate-spin" /> : <CheckCircle2 size={17} />}
                      <span>{tpVerifying ? 'Verifying on BSC...' : 'Verify USDT (BEP-20) Auto-Deposit'}</span>
                    </button>
                  </form>
                )}
              </div>
            ) : null}
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3.5">
            <div className="rounded-[22px] bg-white border border-indigo-100 p-4 shadow-xs space-y-2">
              <p className="text-[11.5px] font-black text-indigo-700 uppercase">টাকা পাঠানোর নিয়মাবলী</p>
              <ol className="text-[12px] font-semibold text-slate-600 space-y-1.5 list-decimal pl-4 leading-relaxed">
                <li>নিচের <b>{checkoutMethod.accountLabel}</b> কপি করে <b>Send Money</b> করুন।</li>
                <li>টাকা পাঠানোর পর পাওয়া <b>TrxID</b> এবং পরিমাণ নিচের ঘরে লিখুন।</li>
                <li><b>Submit</b> ক্লিক করলে ১–৫ মিনিটে অ্যাডমিন যাচাই করে ব্যালেন্স অ্যাড করবেন।</li>
              </ol>
            </div>

            <div className="rounded-[22px] bg-indigo-50/85 border-2 border-indigo-200 p-4 space-y-2">
              <p className="text-[10.5px] font-extrabold text-indigo-700 uppercase">
                {checkoutMethod.accountLabel}
              </p>
              <div className="flex items-center justify-between gap-2">
                <code className="text-[15px] font-black text-slate-900 break-all">
                  {checkoutMethod.address}
                </code>
                <button
                  type="button"
                  onClick={() => copyVal('fiat', checkoutMethod.address)}
                  className="shrink-0 px-3.5 py-2 rounded-xl bg-indigo-600 text-white text-[11.5px] font-black flex items-center gap-1.5 shadow-xs cursor-pointer"
                >
                  {copiedKey === 'fiat' ? <Check size={13} /> : <Copy size={13} />}
                  <span>{copiedKey === 'fiat' ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
            </div>

            <div className="rounded-[22px] bg-white border border-indigo-100 p-4 shadow-xs space-y-3">
              <div>
                <label className="block text-[10.5px] font-extrabold text-slate-600 uppercase mb-1.5">
                  Amount (BDT ৳) *
                </label>
                <input
                  type="number"
                  required
                  value={amountBdt}
                  onChange={(e) => setAmountBdt(e.target.value)}
                  placeholder={`ন্যূনতম ৳${checkoutMethod.id === 'bkash' || checkoutMethod.id === 'nagad' ? 10 : checkoutMethod.minBdt}`}
                  className="w-full h-11 px-3.5 rounded-xl bg-slate-50 border border-indigo-200 focus:border-indigo-500 focus:outline-none text-[14px] font-black text-slate-900"
                />
                <div className="grid grid-cols-4 gap-1.5 mt-2">
                  {[10, 100, 500, 1000].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setAmountBdt(String(preset))}
                      className="h-8 rounded-lg bg-indigo-50 text-indigo-700 text-[11px] font-black hover:bg-indigo-100 cursor-pointer"
                    >
                      ৳{preset}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-[10.5px] font-extrabold text-slate-600 uppercase mb-1">
                  {checkoutMethod.type === 'crypto' ? 'Transaction Hash (TxID) *' : 'Transaction ID (TrxID) *'}
                </label>
                <input
                  type="text"
                  required
                  value={trxId}
                  onChange={(e) => setTrxId(e.target.value)}
                  placeholder={checkoutMethod.type === 'crypto' ? 'Paste TX hash...' : 'e.g. BKS9X84KLP'}
                  className="w-full h-11 px-3.5 rounded-xl bg-slate-50 border border-indigo-200 focus:border-indigo-500 focus:outline-none text-[13px] font-mono font-bold text-slate-900"
                />
              </div>

              <div>
                <label className="block text-[10.5px] font-extrabold text-slate-600 uppercase mb-1">
                  {checkoutMethod.type === 'crypto' ? 'Sent Crypto Amount (Optional)' : 'আপনার নাম্বার / Sender Number (Optional)'}
                </label>
                <input
                  type="text"
                  value={senderInfo}
                  onChange={(e) => setSenderInfo(e.target.value)}
                  placeholder={checkoutMethod.type === 'crypto' ? 'e.g. 5 USDT / 100 GRAM' : 'e.g. 017XXXXXXXX'}
                  className="w-full h-11 px-3.5 rounded-xl bg-slate-50 border border-indigo-200 focus:border-indigo-500 focus:outline-none text-[13px] font-bold text-slate-900"
                />
              </div>
            </div>

            {errorMsg && (
              <p className="text-[11.5px] font-bold text-rose-600 bg-rose-50 px-3.5 py-2.5 rounded-xl border border-rose-200">
                {errorMsg}
              </p>
            )}

            <button
              type="submit"
              disabled={submittingDep}
              className="w-full h-12 rounded-[18px] text-white font-black text-[14px] flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98] transition disabled:opacity-60"
              style={{
                background: 'linear-gradient(100deg, #4338CA 0%, #6366F1 48%, #0EA5E9 100%)',
                boxShadow: '0 12px 24px -8px rgba(79,70,229,0.6)',
              }}
            >
              <CheckCircle2 size={17} />
              <span>{submittingDep ? 'Submitting...' : 'Submit Deposit Request'}</span>
            </button>
          </form>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {/* Compact Premium Wallet + Deposit Bonus Card */}
      <div
        className="relative overflow-hidden rounded-[24px] p-4 text-white shadow-[0_16px_34px_-10px_rgba(79,70,229,0.52)]"
        style={{
          background: 'linear-gradient(135deg, #1E1B4B 0%, #4338CA 50%, #0EA5E9 100%)',
        }}
      >
        <div className="pointer-events-none absolute -top-10 -right-10 w-36 h-36 rounded-full bg-cyan-300/25 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-10 -left-8 w-28 h-28 rounded-full bg-indigo-400/20 blur-2xl" />

        <div className="relative flex items-start justify-between gap-2">
          <div>
            <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-cyan-200/90">
              CURRENT BALANCE
            </p>
            <p className="text-[28px] font-black tracking-tight leading-tight mt-0.5 tabular-nums">
              {formatPrice(balanceBdt)}
            </p>
          </div>
          <div className="flex flex-col items-end gap-1.5">
            <span className="px-2.5 py-0.5 rounded-full bg-white/18 backdrop-blur-xs border border-white/25 text-[10.5px] font-black">
              {selectedCurrency.code} 🇧🇩
            </span>
            <span className="text-[9.5px] font-extrabold tracking-wide text-indigo-100/80">
              {BRAND_NAME}
            </span>
          </div>
        </div>

        {/* Inline Deposit Bonus Progress */}
        <div className="relative mt-3 pt-2.5 border-t border-white/15 space-y-1.5">
          <div className="flex items-center justify-between gap-2 text-[10.5px]">
            <span className="font-extrabold text-white/90 flex items-center gap-1">
              <Gift size={12} className="text-amber-300" />
              ডিপোজিট বোনাস
            </span>
            <span className="font-black text-cyan-200">
              {balanceBdt >= 500 ? '🎉 ৫% বোনাস আনলকড!' : '৫০০+ টাকায় ৫% বোনাস!'}
            </span>
          </div>
          <div className="h-1.5 rounded-full bg-white/18 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-amber-300 via-cyan-300 to-emerald-300 transition-all"
              style={{ width: `${Math.min(100, Math.max(6, (balanceBdt / 500) * 100))}%` }}
            />
          </div>
        </div>
      </div>

      {/* Premium 2x2 Payment Method Grid (All 4 Visible Without Scrolling!) */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between px-0.5">
          <div className="flex items-center gap-1.5 text-[10.5px] font-extrabold tracking-wider text-slate-600 uppercase">
            <CreditCard size={13} className="text-indigo-600" />
            <span>SELECT PAYMENT METHOD</span>
          </div>
          <span className="text-[10px] font-extrabold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full">
            {paymentMethods.length} Methods
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          {paymentMethods.map((m) => {
            const isSel = m.id === selectedMethodId;
            const isAuto = m.id === 'usdt_bep20' || m.id === 'gram_ton';
            const badgeStyle =
              m.id === 'bkash'
                ? 'bg-pink-50 text-pink-600 border-pink-200'
                : m.id === 'nagad'
                ? 'bg-orange-50 text-orange-600 border-orange-200'
                : m.id === 'usdt_bep20'
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                : 'bg-sky-50 text-sky-700 border-sky-200';
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => setSelectedMethodId(m.id)}
                className={`relative px-3 py-3.5 rounded-[22px] bg-white border-2 flex flex-col items-center justify-center gap-2 text-center transition-all duration-150 active:scale-[0.97] cursor-pointer ${
                  isSel
                    ? 'border-indigo-500 ring-2 ring-indigo-500/20 shadow-[0_12px_24px_-10px_rgba(79,70,229,0.42)] bg-gradient-to-b from-white to-indigo-50/40'
                    : 'border-indigo-100/90 hover:border-indigo-200 shadow-xs'
                }`}
              >
                {/* Top-right selection check */}
                <span
                  className={`absolute top-2.5 right-2.5 w-5 h-5 rounded-full flex items-center justify-center transition ${
                    isSel
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'border-2 border-slate-200 bg-slate-50'
                  }`}
                >
                  {isSel && <Check size={11} strokeWidth={3} />}
                </span>

                {/* Balanced Centered Official Logo */}
                <div className="flex items-center justify-center h-[44px]">{methodIcon(m, true)}</div>

                {/* Centered Title + Badge */}
                <div className="w-full min-w-0 space-y-1">
                  <p className="text-[13.5px] font-black text-slate-900 truncate leading-tight">
                    {m.name}
                  </p>
                  <div className="flex items-center justify-center gap-1 flex-wrap">
                    <span className={`px-2 py-[2px] rounded-md border text-[9px] font-black leading-none ${badgeStyle}`}>
                      {isAuto ? '⚡ Auto' : m.badge}
                    </span>
                    <span className="text-[9.5px] font-bold text-slate-400">
                      {isAuto ? 'Instant' : 'Manual'}
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Continue to Pay CTA -> Opens Full Dedicated Add Money Page */}
        <button
          type="button"
          onClick={() => {
            setErrorMsg('');
            setTpError('');
            setShowManualFallback(false);
            setCheckoutMethod(activeMethod);
          }}
          className="w-full h-[50px] rounded-[18px] text-white font-black text-[13.5px] flex items-center justify-center gap-2 active:scale-[0.98] transition cursor-pointer"
          style={{
            background: 'linear-gradient(100deg, #4338CA 0%, #6366F1 50%, #0EA5E9 100%)',
            boxShadow: '0 12px 24px -8px rgba(79,70,229,0.6)',
          }}
        >
          <span>Continue to Pay ({activeMethod?.name})</span>
          <ArrowRight size={17} />
        </button>
      </div>

      {/* Recent Deposit History */}
      {deposits.length > 0 && (
        <div className="space-y-2 pt-1">
          <h4 className="px-0.5 text-[11px] font-extrabold tracking-wider text-slate-500 uppercase">
            RECENT DEPOSIT REQUESTS
          </h4>
          {deposits.slice(0, 4).map((dep) => (
            <div
              key={dep.id}
              className="rounded-[18px] bg-white border border-indigo-100 p-3 flex items-center justify-between gap-2"
            >
              <div className="min-w-0">
                <p className="text-[12.5px] font-extrabold text-slate-900 truncate">
                  {dep.methodName} · <span className="text-indigo-600">{dep.trxId}</span>
                </p>
                <p className="text-[10.5px] font-semibold text-slate-400">
                  {dep.id} · {dep.createdAt}
                </p>
              </div>
              <div className="text-right shrink-0">
                <p className="text-[13px] font-black text-slate-900 tabular-nums">
                  {formatPrice(dep.amountBdt)}
                </p>
                <span
                  className={`inline-block text-[9.5px] font-black px-2 py-0.5 rounded-full ${
                    dep.status === 'Approved'
                      ? 'bg-emerald-50 text-emerald-700'
                      : dep.status === 'Rejected'
                      ? 'bg-rose-50 text-rose-700'
                      : 'bg-amber-50 text-amber-700'
                  }`}
                >
                  {dep.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Auto-Deposit Instant Success Popup */}
      {autoSuccessPopup && (
        <ModalPortal onClose={() => setAutoSuccessPopup(null)}>
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[350px] rounded-[28px] bg-white p-6 shadow-2xl border border-emerald-100 text-center space-y-4 max-h-[85dvh] overflow-y-auto"
          >
            <div className="w-16 h-16 mx-auto rounded-full bg-emerald-500 text-white flex items-center justify-center shadow-lg">
              <CheckCircle2 size={32} strokeWidth={2.4} />
            </div>
            <div className="space-y-1">
              <span className="inline-block px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[10.5px] font-black uppercase">
                ⚡ INSTANT AUTO-CREDITED
              </span>
              <h3 className="text-[18px] font-black text-slate-900 pt-1">
                ব্যালেন্স অটো যোগ হয়ে গেছে!
              </h3>
            </div>
            <div className="rounded-2xl bg-emerald-50/70 border border-emerald-100 p-3.5 text-left text-[12px] space-y-1.5 font-bold text-slate-700">
              <div className="flex justify-between">
                <span className="text-slate-500">Asset:</span>
                <span className="font-black text-slate-900">{autoSuccessPopup.asset}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Crypto Amount:</span>
                <span className="font-black text-indigo-700">{autoSuccessPopup.cryptoAmount}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Credited BDT:</span>
                <span className="font-black text-emerald-600">+৳{Number(autoSuccessPopup.amountBdt).toFixed(2)}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-500 shrink-0">TX Hash:</span>
                <span className="truncate font-mono text-indigo-700">{autoSuccessPopup.txHash}</span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setAutoSuccessPopup(null)}
              className="w-full h-11 rounded-2xl bg-emerald-600 text-white font-black text-[13px] cursor-pointer"
            >
              Awesome!
            </button>
          </div>
        </ModalPortal>
      )}

      {/* Beautiful "Wait for Admin Review" Popup Modal */}
      {reviewPopup && (
        <ModalPortal onClose={() => setReviewPopup(null)}>
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[350px] rounded-[28px] bg-white p-6 shadow-2xl border border-indigo-100 text-center space-y-4 max-h-[85dvh] overflow-y-auto"
          >
            <div className="relative w-16 h-16 mx-auto">
              <span className="absolute inset-0 rounded-full bg-amber-400/25 animate-ping" />
              <div
                className="relative w-16 h-16 rounded-full text-white flex items-center justify-center shadow-lg"
                style={{ background: 'linear-gradient(135deg, #4F46E5 0%, #0EA5E9 100%)' }}
              >
                <Clock size={30} strokeWidth={2.4} />
              </div>
            </div>

            <div className="space-y-1">
              <span className="inline-block px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-700 text-[10.5px] font-black uppercase tracking-wider">
                WAIT FOR ADMIN REVIEW
              </span>
              <h3 className="text-[18px] font-black text-slate-900 pt-1">
                ডিপোজিট রিকোয়েস্ট পাঠানো হয়েছে!
              </h3>
              <p className="text-[12px] font-semibold text-slate-500 leading-relaxed">
                আপনার পেমেন্ট তথ্য অ্যাডমিনের কাছে পাঠানো হয়েছে। যাচাই করে অ্যাপ্রুভ করলেই সাথে সাথে আপনার ব্যালেন্সে টাকা যোগ হয়ে যাবে।
              </p>
            </div>

            <div className="rounded-2xl bg-indigo-50/70 border border-indigo-100 p-3.5 text-left text-[12px] space-y-1.5 font-bold text-slate-700">
              <div className="flex justify-between">
                <span className="text-slate-500">Request ID:</span>
                <span className="text-indigo-700 font-black">{reviewPopup.id}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Method:</span>
                <span>{reviewPopup.methodName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Amount:</span>
                <span className="text-emerald-600 font-black">৳{Number(reviewPopup.amountBdt).toFixed(2)}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-500 shrink-0">TrxID:</span>
                <span className="truncate font-mono text-indigo-700">{reviewPopup.trxId}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setReviewPopup(null)}
              className="w-full h-11 rounded-2xl text-white font-black text-[13px] cursor-pointer active:scale-95 transition"
              style={{ background: 'linear-gradient(100deg, #4338CA 0%, #0EA5E9 100%)' }}
            >
              ঠিক আছে (OK)
            </button>
          </div>
        </ModalPortal>
      )}
    </div>
  );
}

/* ============================================================================
   4. SETTINGS PAGE (Video 00:08–00:26 Layout — 3 Red-Marked Reseller Items REMOVED!)
   ============================================================================ */
export function SettingsPage({
  tgUser,
  balanceBdt,
  totalDepositBdt,
  totalSpentBdt,
  orders,
  deposits = [],
  categories = [],
  favorites = {},
  leaderboard = [],
  botStats = null,
  referralData = null,
  formatPrice,
  onNavigate,
  onSelectFavoriteService,
}) {
  const [subPage, setSubPage] = useState(null);
  const [infoPopup, setInfoPopup] = useState(null);
  const savedScrollRef = useRef(0);

  const openSubPage = (key) => {
    savedScrollRef.current = window.scrollY || document.documentElement.scrollTop || 0;
    setSubPage(key);
    requestAnimationFrame(() => scrollPageTop());
  };

  const closeSubPage = () => {
    setSubPage(null);
    const y = savedScrollRef.current || 0;
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        try {
          window.scrollTo(0, y);
          document.documentElement.scrollTop = y;
        } catch (_) {}
      });
    });
  };

  if (subPage) {
    return (
      <SettingsSubPage
        pageKey={subPage}
        onBack={closeSubPage}
        tgUser={tgUser}
        balanceBdt={balanceBdt}
        totalDepositBdt={totalDepositBdt}
        totalSpentBdt={totalSpentBdt}
        orders={orders}
        deposits={deposits}
        categories={categories}
        favorites={favorites}
        leaderboard={leaderboard}
        botStats={botStats}
        referralData={referralData}
        formatPrice={formatPrice}
        onSelectFavoriteService={(srv) => {
          setSubPage(null);
          onSelectFavoriteService?.(srv);
        }}
      />
    );
  }

  const todayOrdersCount = orders.length;
  const vip = getVipTierInfo({ balanceBdt, totalDepositBdt, totalSpentBdt });
  const progressPct = vip.progressPct;

  const menuRow = (icon, title, subtitle, onClick) => (
    <button
      key={title}
      type="button"
      onClick={onClick}
      className="w-full p-3.5 rounded-[18px] bg-white border border-indigo-100/80 shadow-[0_6px_16px_-10px_rgba(79,70,229,0.16)] flex items-center justify-between gap-3 text-left active:scale-[0.99] transition cursor-pointer"
    >
      <div className="flex items-center gap-3 min-w-0">
        <span
          className="w-10 h-10 rounded-2xl text-white flex items-center justify-center shrink-0 shadow-sm"
          style={{ background: 'linear-gradient(135deg, #4F46E5 0%, #0EA5E9 100%)' }}
        >
          {icon}
        </span>
        <div className="min-w-0">
          <p className="text-[13.5px] font-extrabold text-slate-900 truncate">{title}</p>
          {subtitle && (
            <p className="text-[11px] font-semibold text-slate-400 truncate mt-0.5">{subtitle}</p>
          )}
        </div>
      </div>
      <ChevronRight size={17} className="text-slate-400 shrink-0" />
    </button>
  );

  return (
    <div className="space-y-4">
      {/* User Profile Card */}
      <div className="rounded-[24px] bg-white border border-indigo-100 p-4 shadow-[0_10px_28px_-12px_rgba(79,70,229,0.22)] space-y-3.5">
        <div className="flex items-center gap-3.5">
          <img
            src={tgUser?.photoUrl || `/api/user-avatar/${tgUser?.id || '0'}`}
            onError={(e) => { e.currentTarget.src = '/ronuk-logo.jpg'; }}
            alt="Profile"
            className="w-14 h-14 rounded-2xl object-cover ring-2 ring-indigo-500/40 shadow-sm"
          />
          <div className="min-w-0 flex-1">
            <h3 className="text-[16px] font-black text-slate-900 truncate">{tgUser?.name || DEVELOPER_NAME}</h3>
            <p className="text-[11.5px] font-bold text-indigo-600">
              {tgUser?.username ? `@${tgUser.username}` : DEVELOPER_HANDLE}
            </p>
            <p className="text-[11px] font-bold text-slate-500 mt-0.5">ইউআইডি: {tgUser?.id || '8799135330'}</p>
            <p className="text-[11px] font-bold text-amber-600 mt-0.5">
              👑 লেভেল: {vip.current.name} সদস্য ({vip.current.badge})
            </p>
          </div>
        </div>

        {/* VIP Tier Progress Box */}
        <div className="rounded-2xl bg-indigo-50/65 border border-indigo-100 p-3 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className={`w-8 h-8 rounded-xl bg-gradient-to-br ${vip.current.color} text-white flex items-center justify-center`}>
                <Crown size={16} />
              </span>
              <div>
                <p className="text-[12.5px] font-black text-slate-900">{vip.current.name} সদস্য ({vip.current.badge})</p>
                <p className="text-[10px] font-semibold text-slate-500">অ্যাকাউন্ট স্ট্যাটাস</p>
              </div>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-black">
              {vip.current.discount} ডিসকাউন্ট সক্রিয়
            </span>
          </div>
          <div className="flex items-center justify-between text-[10.5px] font-bold text-slate-500">
            <span>অগ্রগতি: {progressPct}%</span>
            <span>
              {vip.next
                ? `পরবর্তী: ${vip.next.name} (${formatPrice(vip.remainingBdt)} বাকি)`
                : '🏆 সর্বোচ্চ VIP লেভেল আনলকড!'}
            </span>
          </div>
          <div className="h-2 rounded-full bg-white overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-indigo-600 to-cyan-400"
              style={{ width: `${Math.max(4, progressPct)}%` }}
            />
          </div>
        </div>
      </div>

      {/* 8 Premium Glass-Accent 2-Column Stat Cards */}
      <div className="grid grid-cols-2 gap-2.5">
        {[
          { label: 'মেইন ব্যালেন্স', val: formatPrice(balanceBdt), icon: <Wallet size={15} />, badgeBg: 'bg-emerald-500/12 text-emerald-600', ring: 'border-emerald-200/80', glow: 'from-emerald-400/20', valColor: 'text-emerald-700' },
          { label: 'মোট ডিপোজিট', val: formatPrice(totalDepositBdt), icon: <PlusCircle size={15} />, badgeBg: 'bg-sky-500/12 text-sky-600', ring: 'border-sky-200/80', glow: 'from-sky-400/20', valColor: 'text-sky-700' },
          { label: 'মোট খরচ', val: formatPrice(totalSpentBdt), icon: <Zap size={15} />, badgeBg: 'bg-amber-500/12 text-amber-600', ring: 'border-amber-200/80', glow: 'from-amber-400/20', valColor: 'text-amber-700' },
          { label: 'মোট অর্ডার', val: `${orders.length} টি`, icon: <ShoppingBag size={15} />, badgeBg: 'bg-indigo-500/12 text-indigo-600', ring: 'border-indigo-200/80', glow: 'from-indigo-400/20', valColor: 'text-indigo-700' },
          { label: 'আজকের অর্ডার', val: `${todayOrdersCount} টি`, icon: <Clock size={15} />, badgeBg: 'bg-blue-500/12 text-blue-600', ring: 'border-blue-200/80', glow: 'from-blue-400/20', valColor: 'text-blue-700' },
          { label: 'আজকের খরচ', val: formatPrice(totalSpentBdt), icon: <CreditCard size={15} />, badgeBg: 'bg-rose-500/12 text-rose-600', ring: 'border-rose-200/80', glow: 'from-rose-400/20', valColor: 'text-rose-700' },
          { label: 'বর্তমান লেভেল', val: `${vip.current.badge} (${vip.current.name})`, icon: <Crown size={15} />, badgeBg: 'bg-teal-500/12 text-teal-600', ring: 'border-teal-200/80', glow: 'from-teal-400/20', valColor: 'text-teal-700' },
          { label: 'পরের লেভেলে', val: vip.next ? formatPrice(vip.remainingBdt) : 'MAX 🏆', icon: <Sparkles size={15} />, badgeBg: 'bg-violet-500/12 text-violet-600', ring: 'border-violet-200/80', glow: 'from-violet-400/20', valColor: 'text-violet-700' },
        ].map((card) => (
          <div
            key={card.label}
            className={`relative overflow-hidden rounded-[20px] p-3.5 bg-white border ${card.ring} shadow-[0_10px_24px_-14px_rgba(79,70,229,0.22)]`}
          >
            <div className={`pointer-events-none absolute -top-6 -right-6 w-20 h-20 rounded-full bg-gradient-to-br ${card.glow} to-transparent blur-xl`} />
            <div className="relative z-10 flex items-center justify-between gap-2">
              <p className="text-[10.5px] font-extrabold text-slate-500">{card.label}</p>
              <span className={`w-7 h-7 rounded-xl flex items-center justify-center shrink-0 ${card.badgeBg}`}>
                {card.icon}
              </span>
            </div>
            <p className={`relative z-10 text-[18px] font-black mt-2 tabular-nums tracking-tight ${card.valColor}`}>
              {card.val}
            </p>
          </div>
        ))}
      </div>

      {/* Section: অ্যাকাউন্ট — প্রতিটি কার্ডের নিজস্ব ডেডিকেটেড পেজ (বট পরিসংখ্যান রিমুভড) */}
      <div className="space-y-2">
        <p className="px-1 text-[11.5px] font-extrabold text-slate-500 flex items-center gap-1.5">
          <User size={13} className="text-indigo-600" /> অ্যাকাউন্ট
        </p>
        {menuRow(<Trophy size={18} />, 'মাসিক লিডারবোর্ড', 'টপ অর্ডারকারীদের তালিকা', () => openSubPage('leaderboard'))}
        {menuRow(<Crown size={18} />, 'ভিআইপি লেভেল ও সুবিধাসমূহ', 'Bronze, Silver, Gold ডিসকাউন্ট', () => openSubPage('vip'))}
        {menuRow(<Users size={18} />, 'আমার টিম', 'রেফার লিংক ও বোনাস', () => openSubPage('team'))}
      </div>

      {/* Section: ওয়ালেট ও অর্ডার */}
      <div className="space-y-2">
        <p className="px-1 text-[11.5px] font-extrabold text-slate-500 flex items-center gap-1.5">
          <Wallet size={13} className="text-indigo-600" /> ওয়ালেট ও অর্ডার
        </p>
        {menuRow(<PlusCircle size={18} />, 'ব্যালেন্স যোগ করুন', 'bKash, Nagad, USDT BEP-20, GRAM', () => onNavigate('funds'))}
        {menuRow(<History size={18} />, 'ব্যালেন্স যোগের ইতিহাস', 'সকল ডিপোজিট রিকোয়েস্ট দেখুন', () => openSubPage('depositHistory'))}
        {menuRow(<ShoppingBag size={18} />, 'আমার অর্ডারসমূহ', 'অর্ডারের লাইভ স্ট্যাটাস চেক করুন', () => onNavigate('orders'))}
      </div>

      {/* Section: সাপোর্ট ও তথ্য (সাপোর্ট বাদে সব কার্ডের আলাদা ডেডিকেটেড পেজ) */}
      <div className="space-y-2">
        <p className="px-1 text-[11.5px] font-extrabold text-slate-500 flex items-center gap-1.5">
          <Headphones size={13} className="text-indigo-600" /> সাপোর্ট ও তথ্য
        </p>
        {menuRow(<Headphones size={18} />, 'সাপোর্ট টিকেট', '২৪/৭ লাইভ হেল্পলাইন', () =>
          setInfoPopup({ title: '২৪/৭ সাপোর্ট', desc: 'সাপোর্ট টেলিগ্রাম আইডি লিংক সেট করার পর এখান থেকে সরাসরি মেসেজ করা যাবে।' })
        )}
        {menuRow(<HelpCircle size={18} />, 'হেল্প কেন্দ্র ও FAQ', 'সাধারণ প্রশ্ন ও উত্তর', () => openSubPage('faq'))}
        {menuRow(<Heart size={18} />, 'ফেভারিট সার্ভিসেস', 'পছন্দের সার্ভিসগুলো দেখুন', () => openSubPage('favorites'))}
        {menuRow(<Code2 size={18} />, 'ডেভেলপার তথ্য', `Developed by ${DEVELOPER_HANDLE}`, () => openSubPage('developer'))}
      </div>

      {/* Generic Info Modal */}
      {infoPopup && (
        <ModalPortal onClose={() => setInfoPopup(null)}>
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[340px] rounded-[24px] bg-white p-5 shadow-2xl border border-indigo-100 space-y-3"
          >
            <div className="flex items-center justify-between">
              <h4 className="text-[15px] font-black text-slate-900">{infoPopup.title}</h4>
              <button
                type="button"
                onClick={() => setInfoPopup(null)}
                className="w-7 h-7 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center cursor-pointer"
              >
                <X size={14} />
              </button>
            </div>
            <p className="text-[12.5px] font-semibold text-slate-600 whitespace-pre-line leading-relaxed">
              {infoPopup.desc}
            </p>
            <button
              type="button"
              onClick={() => setInfoPopup(null)}
              className="w-full h-10 rounded-xl bg-indigo-600 text-white text-[12px] font-black cursor-pointer"
            >
              OK
            </button>
          </div>
        </ModalPortal>
      )}
    </div>
  );
}
