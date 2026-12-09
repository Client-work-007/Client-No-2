import React, { useState, useMemo } from 'react';
import {
  Search,
  RefreshCw,
  PackageOpen,
  Crown,
  Zap,
  Gift,
  CreditCard,
  ArrowRight,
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
} from 'lucide-react';
import {
  BRAND_NAME,
  DEVELOPER_PROFILE_URL,
  DEVELOPER_HANDLE,
  DEVELOPER_NAME,
} from '../data/smmData';
import { PlatformBadgeIcon } from './PlatformIcons';

/* ============================================================================
   1. ORDERS PAGE (Video 00:27–00:29 Layout + Custom Indigo/Cyan Palette)
   ============================================================================ */
export function OrdersPage({ orders, formatPrice, onRefreshToast }) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [copiedField, setCopiedField] = useState('');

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

  const statusPillStyle = (st) => {
    if (st === 'Completed') return 'bg-emerald-50 text-emerald-700 border-emerald-200';
    if (st === 'Processing') return 'bg-cyan-50 text-cyan-700 border-cyan-200';
    if (st === 'Cancelled') return 'bg-rose-50 text-rose-700 border-rose-200';
    return 'bg-amber-50 text-amber-700 border-amber-200';
  };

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
                  <span className={`px-2.5 py-0.5 rounded-full text-[10.5px] font-black border ${statusPillStyle(ord.status)}`}>
                    {ord.status}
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
                  <p className="text-[11px] font-semibold text-indigo-600/90 truncate bg-indigo-50/50 px-2.5 py-1 rounded-lg">
                    🔗 {ord.link}
                  </p>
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

      {/* Order Details & Premium Credentials Modal */}
      {liveSelectedOrder && (
        <div
          onClick={() => setSelectedOrder(null)}
          className="fixed inset-0 z-50 bg-slate-950/55 backdrop-blur-xs flex items-end sm:items-center justify-center p-3"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[390px] rounded-[26px] bg-white p-5 shadow-2xl border border-indigo-100 space-y-3.5 max-h-[85vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-11 h-11 rounded-2xl bg-indigo-50 flex items-center justify-center shrink-0">
                  <PlatformBadgeIcon platform={liveSelectedOrder.platform || 'youtube'} size={28} />
                </div>
                <div className="min-w-0">
                  <h3 className="text-[14.5px] font-black text-slate-900 truncate">
                    {liveSelectedOrder.productTitle || liveSelectedOrder.serviceName}
                  </h3>
                  <p className="text-[11px] font-bold text-slate-500">
                    {liveSelectedOrder.id} · {liveSelectedOrder.createdAt}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="w-8 h-8 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center cursor-pointer shrink-0"
              >
                <X size={16} />
              </button>
            </div>

            <div className="rounded-2xl bg-slate-50 border border-slate-200/80 p-3 space-y-1.5 text-[12px] font-bold">
              <div className="flex justify-between">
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
                <div className="space-y-2.5">
                  <p className="text-[11px] font-black text-emerald-700 uppercase tracking-wider flex items-center gap-1.5">
                    <KeyRound size={13} /> Account Login Credentials
                  </p>

                  {liveSelectedOrder.credentials.username && (
                    <div className="rounded-2xl bg-indigo-50/75 border border-indigo-200/80 p-3">
                      <p className="text-[10px] font-extrabold text-indigo-700 uppercase">Username / Email</p>
                      <div className="flex items-center justify-between gap-2 mt-1">
                        <code className="text-[12.5px] font-black text-slate-900 break-all">
                          {liveSelectedOrder.credentials.username}
                        </code>
                        <button
                          type="button"
                          onClick={() => copyVal('username', liveSelectedOrder.credentials.username)}
                          className="shrink-0 px-2.5 py-1 rounded-xl bg-indigo-600 text-white text-[10.5px] font-black flex items-center gap-1 cursor-pointer"
                        >
                          {copiedField === 'username' ? <Check size={11} /> : <Copy size={11} />}
                          <span>{copiedField === 'username' ? 'Copied' : 'Copy'}</span>
                        </button>
                      </div>
                    </div>
                  )}

                  {liveSelectedOrder.credentials.password && (
                    <div className="rounded-2xl bg-indigo-50/75 border border-indigo-200/80 p-3">
                      <p className="text-[10px] font-extrabold text-indigo-700 uppercase">Password</p>
                      <div className="flex items-center justify-between gap-2 mt-1">
                        <code className="text-[12.5px] font-black text-slate-900 break-all">
                          {liveSelectedOrder.credentials.password}
                        </code>
                        <button
                          type="button"
                          onClick={() => copyVal('password', liveSelectedOrder.credentials.password)}
                          className="shrink-0 px-2.5 py-1 rounded-xl bg-indigo-600 text-white text-[10.5px] font-black flex items-center gap-1 cursor-pointer"
                        >
                          {copiedField === 'password' ? <Check size={11} /> : <Copy size={11} />}
                          <span>{copiedField === 'password' ? 'Copied' : 'Copy'}</span>
                        </button>
                      </div>
                    </div>
                  )}

                  {liveSelectedOrder.credentials.otp && (
                    <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-3">
                      <div className="flex items-center justify-between">
                        <p className="text-[10px] font-extrabold text-emerald-700 uppercase">
                          🔐 {liveSelectedOrder.productTitle || 'Service'} Login OTP
                        </p>
                        {liveSelectedOrder.credentials.otpUpdatedAt && (
                          <span className="text-[9.5px] font-bold text-emerald-600">
                            {liveSelectedOrder.credentials.otpUpdatedAt}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center justify-between gap-2 mt-1">
                        <code className="text-[16px] font-black tracking-widest text-emerald-900">
                          {liveSelectedOrder.credentials.otp}
                        </code>
                        <button
                          type="button"
                          onClick={() => copyVal('otp', liveSelectedOrder.credentials.otp)}
                          className="shrink-0 px-2.5 py-1 rounded-xl bg-emerald-600 text-white text-[10.5px] font-black flex items-center gap-1 cursor-pointer"
                        >
                          {copiedField === 'otp' ? <Check size={11} /> : <Copy size={11} />}
                          <span>{copiedField === 'otp' ? 'Copied' : 'Copy'}</span>
                        </button>
                      </div>
                    </div>
                  )}

                  {liveSelectedOrder.credentials.note && (
                    <div className="rounded-xl bg-amber-50 border border-amber-200 p-2.5 text-[11.5px] font-semibold text-amber-900">
                      📝 {liveSelectedOrder.credentials.note}
                    </div>
                  )}
                </div>
              ) : (
                <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4 text-center space-y-1.5">
                  <Clock size={22} className="mx-auto text-amber-600" />
                  <p className="text-[12.5px] font-black text-amber-900">Order Processing...</p>
                  <p className="text-[11px] font-semibold text-amber-800/90 leading-relaxed">
                    অ্যাডমিন আপনার প্রিমিয়াম অ্যাকাউন্টের Username ও Password ডেলিভারি করলেই বটে নোটিফিকেশন পাবেন এবং এখানে দেখতে পারবেন।
                  </p>
                </div>
              )
            ) : (
              <div className="rounded-2xl bg-indigo-50/70 border border-indigo-100 p-3">
                <p className="text-[10px] font-extrabold text-indigo-700 uppercase">Target Link</p>
                <code className="block text-[11.5px] font-bold text-slate-800 break-all mt-1">
                  {liveSelectedOrder.link}
                </code>
              </div>
            )}

            <button
              type="button"
              onClick={() => setSelectedOrder(null)}
              className="w-full h-11 rounded-2xl text-white font-black text-[13px] cursor-pointer active:scale-95 transition"
              style={{ background: 'linear-gradient(100deg, #4338CA 0%, #0EA5E9 100%)' }}
            >
              Close
            </button>
          </div>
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

  const openProductModal = (prod) => {
    setSelectedProd(prod);
    setSelectedPlanId(prod.plans?.[0]?.id || '');
    setQty(1);
    setBuyerNote('');
    setBuyErr('');
  };

  const activePlan = useMemo(() => {
    if (!selectedProd) return null;
    return (selectedProd.plans || []).find((p) => p.id === selectedPlanId) || selectedProd.plans?.[0] || null;
  }, [selectedProd, selectedPlanId]);

  const totalChargeBdt = activePlan ? Number(activePlan.priceBdt) * qty : 0;

  const handleConfirmBuy = async () => {
    if (!selectedProd || !activePlan || buying) return;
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
      });
      setSelectedProd(null);
      setSuccessOrder(created);
    } catch (err) {
      setBuyErr(err?.message || 'অর্ডার করতে সমস্যা হয়েছে।');
    } finally {
      setBuying(false);
    }
  };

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

      {/* Buy Premium Package Modal */}
      {selectedProd && (
        <div
          onClick={() => setSelectedProd(null)}
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-end sm:items-center justify-center p-3"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[395px] rounded-[26px] bg-white p-5 shadow-2xl border border-indigo-100 space-y-4 max-h-[88vh] overflow-y-auto"
          >
            {/* Header */}
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-12 h-12 rounded-2xl bg-indigo-50 flex items-center justify-center shrink-0">
                  <PlatformBadgeIcon platform={selectedProd.platform} size={32} />
                </div>
                <div className="min-w-0">
                  <h3 className="text-[16px] font-black text-slate-900 truncate">{selectedProd.title}</h3>
                  <p className="text-[11px] font-semibold text-slate-500 truncate">
                    {selectedProd.subtitle || 'Instant Delivery • Full Warranty'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedProd(null)}
                className="w-8 h-8 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center cursor-pointer shrink-0"
              >
                <X size={16} />
              </button>
            </div>

            {/* Duration / Package Selector */}
            <div className="space-y-2">
              <p className="text-[10.5px] font-extrabold text-slate-600 uppercase tracking-wider">
                ১. প্যাকেজ / মেয়াদ সিলেক্ট করুন
              </p>
              <div className="grid grid-cols-2 gap-2">
                {(selectedProd.plans || []).map((plan) => {
                  const isSel = plan.id === activePlan?.id;
                  return (
                    <button
                      key={plan.id}
                      type="button"
                      onClick={() => setSelectedPlanId(plan.id)}
                      className={`p-3 rounded-2xl border-2 text-left transition cursor-pointer ${
                        isSel
                          ? 'border-indigo-600 bg-indigo-50/70 shadow-xs'
                          : 'border-slate-200 bg-white hover:border-indigo-200'
                      }`}
                    >
                      <p className="text-[12px] font-black text-slate-900">{plan.label}</p>
                      <p className="text-[14px] font-black text-indigo-700 mt-0.5 tabular-nums">
                        {formatPrice(plan.priceBdt)}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Quantity Stepper */}
            <div className="flex items-center justify-between rounded-2xl bg-slate-50 border border-indigo-100 p-3">
              <div>
                <p className="text-[11.5px] font-black text-slate-800">২. কতটি প্যাকেজ নিবেন?</p>
                <p className="text-[10px] font-semibold text-slate-500">প্যাকেজের সংখ্যা কমাতে বা বাড়াতে পারবেন</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="w-9 h-9 rounded-xl bg-white border border-indigo-200 text-indigo-700 flex items-center justify-center active:scale-90 transition cursor-pointer"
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

            {/* Optional Note */}
            <div>
              <label className="block text-[10.5px] font-extrabold text-slate-600 uppercase mb-1">
                নোট / ইমেইল / ইউজারনেম (ঐচ্ছিক)
              </label>
              <input
                type="text"
                value={buyerNote}
                onChange={(e) => setBuyerNote(e.target.value)}
                placeholder="যদি কোনো বিশেষ তথ্য দিতে চান..."
                className="w-full h-10 px-3.5 rounded-xl bg-slate-50 border border-indigo-100 focus:border-indigo-500 focus:outline-none text-[12.5px] font-semibold"
              />
            </div>

            {/* Total Summary */}
            <div className="rounded-2xl bg-indigo-50/80 border border-indigo-200/80 p-3.5 flex items-center justify-between">
              <div>
                <p className="text-[10px] font-extrabold text-indigo-700 uppercase">মোট মূল্য ({qty}×)</p>
                <p className="text-[20px] font-black text-slate-900 tabular-nums">
                  {formatPrice(totalChargeBdt)}
                </p>
              </div>
              <div className="text-right">
                <p className="text-[10px] font-bold text-slate-500">আপনার ব্যালেন্স</p>
                <p className={`text-[13px] font-black tabular-nums ${balanceBdt >= totalChargeBdt ? 'text-emerald-600' : 'text-rose-600'}`}>
                  {formatPrice(balanceBdt)}
                </p>
              </div>
            </div>

            {buyErr && (
              <p className="text-[11.5px] font-bold text-rose-600 bg-rose-50 px-3 py-2 rounded-xl border border-rose-200">
                {buyErr}
              </p>
            )}

            <button
              type="button"
              disabled={buying || !activePlan}
              onClick={handleConfirmBuy}
              className="w-full h-12 rounded-2xl text-white font-black text-[14px] flex items-center justify-center gap-2 active:scale-[0.98] transition cursor-pointer disabled:opacity-60"
              style={{
                background: 'linear-gradient(100deg, #4338CA 0%, #6366F1 48%, #0EA5E9 100%)',
                boxShadow: '0 12px 24px -8px rgba(79,70,229,0.6)',
              }}
            >
              <CheckCircle2 size={17} />
              <span>{buying ? 'Processing...' : `Buy Now (${formatPrice(totalChargeBdt)})`}</span>
            </button>
          </div>
        </div>
      )}

      {/* Order Processing Success Popup */}
      {successOrder && (
        <div
          onClick={() => setSuccessOrder(null)}
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[350px] rounded-[28px] bg-white p-6 shadow-2xl border border-indigo-100 text-center space-y-4"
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
        </div>
      )}
    </div>
  );
}

/* ============================================================================
   3. FUNDS PAGE (Video 00:00–00:07 Layout + bKash, Nagad, USDT BEP-20, GRAM)
   ============================================================================ */
export function FundsPage({
  balanceBdt,
  selectedCurrency,
  formatPrice,
  paymentMethods,
  deposits,
  onSubmitDeposit,
}) {
  const [selectedMethodId, setSelectedMethodId] = useState(paymentMethods[0]?.id || 'bkash');
  const [showPayModal, setShowPayModal] = useState(false);
  const [reviewPopup, setReviewPopup] = useState(null);
  const [submittingDep, setSubmittingDep] = useState(false);
  const [amountBdt, setAmountBdt] = useState('');
  const [trxId, setTrxId] = useState('');
  const [senderInfo, setSenderInfo] = useState('');
  const [copied, setCopied] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const activeMethod = paymentMethods.find((m) => m.id === selectedMethodId) || paymentMethods[0];

  const handleCopy = () => {
    if (!activeMethod?.address) return;
    navigator.clipboard?.writeText(activeMethod.address).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submittingDep) return;
    const num = parseFloat(amountBdt);
    if (!Number.isFinite(num) || num < (activeMethod?.minBdt || 50)) {
      setErrorMsg(`ন্যূনতম ডিপোজিট ৳${activeMethod?.minBdt || 50} হতে হবে।`);
      return;
    }
    if (!trxId.trim()) {
      setErrorMsg('অনুগ্রহ করে TrxID / Transaction Hash দিন।');
      return;
    }
    setSubmittingDep(true);
    try {
      const created = await onSubmitDeposit({
        methodId: activeMethod.id,
        methodName: activeMethod.name,
        amountBdt: num,
        trxId: trxId.trim(),
        senderInfo: senderInfo.trim() || activeMethod.name,
      });
      setAmountBdt('');
      setTrxId('');
      setSenderInfo('');
      setErrorMsg('');
      setShowPayModal(false);
      setReviewPopup(created || {
        id: 'PENDING',
        methodName: activeMethod.name,
        amountBdt: num,
        trxId: trxId.trim(),
      });
    } catch (err) {
      setErrorMsg(err?.message || 'ডিপোজিট সাবমিট করতে সমস্যা হয়েছে।');
    } finally {
      setSubmittingDep(false);
    }
  };

  const methodIcon = (m) => {
    if (m.id === 'bkash') {
      return (
        <span className="w-11 h-11 bg-white rounded-xl p-1.5 shadow-sm border border-slate-100 flex items-center justify-center shrink-0">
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
        <span className="w-11 h-11 bg-white rounded-xl p-1.5 shadow-sm border border-slate-100 flex items-center justify-center shrink-0">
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
        <span className="w-11 h-11 rounded-xl shadow-sm flex items-center justify-center shrink-0 overflow-hidden">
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
      <span className="w-11 h-11 rounded-xl shadow-sm flex items-center justify-center shrink-0 overflow-hidden">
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

  return (
    <div className="space-y-4">
      {/* Deposit Bonus Level Bar */}
      <div className="rounded-[20px] bg-white border border-indigo-100 p-3.5 shadow-xs space-y-2">
        <div className="flex items-center justify-between gap-2 text-[11.5px]">
          <span className="font-extrabold text-slate-800 flex items-center gap-1.5">
            <Gift size={15} className="text-rose-500" />
            ডিপোজিট বোনাস লেভেল
          </span>
          <span className="font-extrabold text-indigo-700 text-right">
            ৫০০+ টাকায় ৫% বোনাস শুরু!
          </span>
        </div>
        <div className="h-2 rounded-full bg-indigo-50 overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-indigo-600 to-cyan-400 transition-all"
            style={{ width: `${Math.min(100, (balanceBdt / 500) * 100)}%` }}
          />
        </div>
      </div>

      {/* Glossy Indigo-Cyan Wallet Card */}
      <div
        className="relative overflow-hidden rounded-[24px] p-5 text-white shadow-[0_16px_34px_-10px_rgba(79,70,229,0.55)]"
        style={{
          background: 'linear-gradient(135deg, #1E1B4B 0%, #4338CA 48%, #0EA5E9 100%)',
        }}
      >
        <div className="pointer-events-none absolute -top-8 -right-8 w-36 h-36 rounded-full bg-cyan-300/25 blur-2xl" />
        <div className="flex items-center justify-between mb-4">
          <div className="w-10 h-7 rounded-lg bg-gradient-to-br from-amber-300 to-yellow-500 shadow-inner" />
          <span className="text-[12px] font-black tracking-wide text-white/95">
            {BRAND_NAME} 🇧🇩
          </span>
        </div>
        <p className="text-[10.5px] font-bold uppercase tracking-widest text-indigo-100/80">
          CURRENT BALANCE
        </p>
        <p className="text-[30px] font-black tracking-tight leading-tight mt-0.5 tabular-nums">
          {formatPrice(balanceBdt)}
        </p>
        <div className="flex items-center justify-between mt-4 pt-3 border-t border-white/15">
          <span className="text-[10px] font-extrabold tracking-widest uppercase text-indigo-100/75">
            WALLET CARD
          </span>
          <span className="px-3 py-1 rounded-full bg-white/18 backdrop-blur-xs text-[11px] font-black">
            {selectedCurrency.code}
          </span>
        </div>
      </div>

      {/* Select Payment Method */}
      <div className="space-y-2.5">
        <div className="flex items-center gap-1.5 px-0.5 text-[11px] font-extrabold tracking-wider text-slate-600 uppercase">
          <CreditCard size={14} className="text-indigo-600" />
          <span>SELECT PAYMENT METHOD (ADMIN APPROVAL)</span>
        </div>

        <div className="space-y-2.5">
          {paymentMethods.map((m) => {
            const isSel = m.id === selectedMethodId;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => setSelectedMethodId(m.id)}
                className={`w-full p-3.5 rounded-[20px] bg-white border-2 flex items-center justify-between gap-3 text-left transition cursor-pointer ${
                  isSel
                    ? 'border-indigo-500 shadow-[0_10px_24px_-10px_rgba(79,70,229,0.38)]'
                    : 'border-indigo-100/80 hover:border-indigo-200'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  {methodIcon(m)}
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[14px] font-black text-slate-900">{m.name}</span>
                      <span className="px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 text-[9.5px] font-black">
                        {m.badge}
                      </span>
                    </div>
                    <p className="text-[11px] font-semibold text-slate-500 truncate mt-0.5">
                      {m.subtitle}
                    </p>
                  </div>
                </div>
                <span
                  className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                    isSel ? 'border-indigo-600' : 'border-slate-300'
                  }`}
                >
                  {isSel && <span className="w-2.5 h-2.5 rounded-full bg-indigo-600" />}
                </span>
              </button>
            );
          })}
        </div>

        {/* Continue to Pay CTA */}
        <button
          type="button"
          onClick={() => {
            setErrorMsg('');
            setShowPayModal(true);
          }}
          className="w-full h-[50px] rounded-[18px] text-white font-black text-[14px] flex items-center justify-center gap-2 active:scale-[0.98] transition cursor-pointer mt-2"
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

      {/* Manual Deposit Submission Modal */}
      {showPayModal && activeMethod && (
        <div
          onClick={() => setShowPayModal(false)}
          className="fixed inset-0 z-50 bg-slate-950/55 backdrop-blur-xs flex items-end sm:items-center justify-center p-3"
        >
          <form
            onSubmit={handleSubmit}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[390px] rounded-[26px] bg-white p-5 shadow-2xl border border-indigo-100 space-y-3.5"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-3 min-w-0">
                {methodIcon(activeMethod)}
                <div className="min-w-0">
                  <h3 className="text-[15px] font-black text-slate-900 truncate">
                    Add Funds via {activeMethod.name}
                  </h3>
                  <p className="text-[11px] font-semibold text-slate-500">
                    {activeMethod.rateNote} • Min ৳{activeMethod.minBdt}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowPayModal(false)}
                className="w-8 h-8 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            {/* Admin Payment Address Box */}
            <div className="rounded-2xl bg-indigo-50/75 border border-indigo-200/80 p-3 space-y-1.5">
              <p className="text-[10.5px] font-extrabold text-indigo-700 uppercase">
                {activeMethod.accountLabel}
              </p>
              <div className="flex items-center justify-between gap-2">
                <code className="text-[12px] font-black text-slate-900 break-all">
                  {activeMethod.address}
                </code>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="shrink-0 px-2.5 py-1.5 rounded-xl bg-indigo-600 text-white text-[11px] font-black flex items-center gap-1 cursor-pointer"
                >
                  {copied ? <Check size={12} /> : <Copy size={12} />}
                  <span>{copied ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
            </div>

            <div className="space-y-2.5">
              <div>
                <label className="block text-[10.5px] font-extrabold text-slate-600 uppercase mb-1">
                  Amount (BDT ৳) *
                </label>
                <input
                  type="number"
                  value={amountBdt}
                  onChange={(e) => setAmountBdt(e.target.value)}
                  placeholder={`Min ${activeMethod.minBdt}`}
                  className="w-full h-11 px-3.5 rounded-xl bg-slate-50 border border-indigo-100 focus:border-indigo-500 focus:outline-none text-[13px] font-bold"
                />
              </div>
              <div>
                <label className="block text-[10.5px] font-extrabold text-slate-600 uppercase mb-1">
                  {activeMethod.type === 'crypto' ? 'Transaction Hash (TxID) *' : 'TrxID *'}
                </label>
                <input
                  type="text"
                  value={trxId}
                  onChange={(e) => setTrxId(e.target.value)}
                  placeholder={activeMethod.type === 'crypto' ? 'Paste TX hash...' : 'e.g. BKS9X84KLP'}
                  className="w-full h-11 px-3.5 rounded-xl bg-slate-50 border border-indigo-100 focus:border-indigo-500 focus:outline-none text-[13px] font-bold"
                />
              </div>
              <div>
                <label className="block text-[10.5px] font-extrabold text-slate-600 uppercase mb-1">
                  {activeMethod.type === 'crypto' ? 'Sent Crypto Amount (Optional)' : 'Sender Number (Optional)'}
                </label>
                <input
                  type="text"
                  value={senderInfo}
                  onChange={(e) => setSenderInfo(e.target.value)}
                  placeholder={activeMethod.type === 'crypto' ? 'e.g. 5 USDT / 1 GRAM' : 'e.g. 017XXXXXXXX'}
                  className="w-full h-11 px-3.5 rounded-xl bg-slate-50 border border-indigo-100 focus:border-indigo-500 focus:outline-none text-[13px] font-bold"
                />
              </div>
            </div>

            {errorMsg && (
              <p className="text-[11.5px] font-bold text-rose-600 bg-rose-50 px-3 py-2 rounded-xl border border-rose-200">
                {errorMsg}
              </p>
            )}

            <button
              type="submit"
              disabled={submittingDep}
              className="w-full h-12 rounded-2xl text-white font-black text-[13.5px] cursor-pointer active:scale-[0.98] transition disabled:opacity-60"
              style={{
                background: 'linear-gradient(100deg, #4338CA 0%, #0EA5E9 100%)',
              }}
            >
              {submittingDep ? 'Submitting...' : 'Submit Deposit for Admin Approval'}
            </button>
          </form>
        </div>
      )}

      {/* Beautiful "Wait for Admin Review" Popup Modal */}
      {reviewPopup && (
        <div
          onClick={() => setReviewPopup(null)}
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[350px] rounded-[28px] bg-white p-6 shadow-2xl border border-indigo-100 text-center space-y-4"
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
        </div>
      )}
    </div>
  );
}

/* ============================================================================
   4. SETTINGS PAGE (Video 00:08–00:26 Layout — 3 Red-Marked Reseller Items REMOVED!)
   ============================================================================ */
export function SettingsPage({
  balanceBdt,
  totalDepositBdt,
  totalSpentBdt,
  orders,
  formatPrice,
  onNavigate,
  onOpenAdmin,
}) {
  const [showDevModal, setShowDevModal] = useState(false);
  const [infoPopup, setInfoPopup] = useState(null);

  const todayOrdersCount = orders.length;
  const progressPct = Math.min(100, Math.round((totalSpentBdt / 500) * 100));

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
            src="/ronuk-logo.jpg"
            alt="Profile"
            className="w-14 h-14 rounded-2xl object-cover ring-2 ring-indigo-500/40 shadow-sm"
          />
          <div className="min-w-0 flex-1">
            <h3 className="text-[16px] font-black text-slate-900 truncate">{DEVELOPER_NAME}</h3>
            <p className="text-[11.5px] font-bold text-indigo-600">{DEVELOPER_HANDLE}</p>
            <p className="text-[11px] font-bold text-slate-500 mt-0.5">ইউআইডি: 8799135330</p>
            <p className="text-[11px] font-bold text-amber-600 mt-0.5">
              👑 লেভেল: Starter সদস্য
            </p>
          </div>
        </div>

        {/* VIP Tier Progress Box */}
        <div className="rounded-2xl bg-indigo-50/65 border border-indigo-100 p-3 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="w-8 h-8 rounded-xl bg-indigo-600 text-white flex items-center justify-center">
                <Crown size={16} />
              </span>
              <div>
                <p className="text-[12.5px] font-black text-slate-900">Starter সদস্য</p>
                <p className="text-[10px] font-semibold text-slate-500">অ্যাকাউন্ট স্ট্যাটাস</p>
              </div>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-black">
              0% ডিসকাউন্ট সক্রিয়
            </span>
          </div>
          <div className="flex items-center justify-between text-[10.5px] font-bold text-slate-500">
            <span>অগ্রগতি: {progressPct}%</span>
            <span>পরবর্তী: Bronze (৳500 প্রয়োজন)</span>
          </div>
          <div className="h-2 rounded-full bg-white overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-indigo-600 to-cyan-400"
              style={{ width: `${Math.max(4, progressPct)}%` }}
            />
          </div>
        </div>
      </div>

      {/* 8 Colorful 2-Column Stat Cards (Video 00:08–00:11) */}
      <div className="grid grid-cols-2 gap-2.5">
        {[
          { label: 'মেইন ব্যালেন্স', val: formatPrice(balanceBdt), grad: 'from-emerald-500 to-teal-500' },
          { label: 'মোট ডিপোজিট', val: formatPrice(totalDepositBdt), grad: 'from-cyan-500 to-blue-600' },
          { label: 'মোট খরচ', val: formatPrice(totalSpentBdt), grad: 'from-orange-500 to-amber-500' },
          { label: 'মোট অর্ডার', val: `${orders.length} টি`, grad: 'from-indigo-600 to-violet-600' },
          { label: 'আজকের অর্ডার', val: `${todayOrdersCount} টি`, grad: 'from-blue-600 to-indigo-600' },
          { label: 'আজকের খরচ', val: formatPrice(totalSpentBdt), grad: 'from-pink-500 to-rose-500' },
          { label: 'বর্তমান লেভেল', val: 'Lv.1', grad: 'from-teal-500 to-emerald-600' },
          { label: 'পরের লেভেলে', val: formatPrice(Math.max(0, 500 - totalSpentBdt)), grad: 'from-sky-500 to-indigo-600' },
        ].map((card) => (
          <div
            key={card.label}
            className={`rounded-[18px] p-3.5 text-white bg-gradient-to-br ${card.grad} shadow-md`}
          >
            <p className="text-[10.5px] font-bold text-white/90">{card.label}</p>
            <p className="text-[17px] font-black mt-1 tabular-nums">{card.val}</p>
          </div>
        ))}
      </div>

      {/* Section: অ্যাকাউন্ট (3 Red-Marked Reseller Items REMOVED!) */}
      <div className="space-y-2">
        <p className="px-1 text-[11.5px] font-extrabold text-slate-500 flex items-center gap-1.5">
          <User size={13} className="text-indigo-600" /> অ্যাকাউন্ট
        </p>
        {menuRow(<Trophy size={18} />, 'মাসিক লিডারবোর্ড', 'টপ অর্ডারকারীদের তালিকা', () =>
          setInfoPopup({ title: 'মাসিক লিডারবোর্ড', desc: 'এই মাসের শীর্ষ অর্ডারকারীরা প্রতি মাসে এক্সট্রা বোনাস পাবেন।' })
        )}
        {menuRow(<Crown size={18} />, 'ভিআইপি লেভেল ও সুবিধাসমূহ', 'Bronze, Silver, Gold ডিসকাউন্ট', () =>
          setInfoPopup({ title: 'ভিআইপি লেভেল', desc: '৳500+ অর্ডারে Bronze (2% ডিসকাউন্ট), ৳2,000+ অর্ডারে Silver (4% ডিসকাউন্ট) অটোমেটিক আনলক হবে।' })
        )}
        {menuRow(<Users size={18} />, 'আমার টিম', 'রেফার লিংক ও বোনাস', () =>
          setInfoPopup({ title: 'আমার টিম ও রেফারেল', desc: 'বন্ধুদের ইনভাইট করুন এবং তাদের প্রতিটি ডিপোজিটে ৫% রেফার বোনাস পান।' })
        )}
        {menuRow(<BarChart3 size={18} />, 'বট পরিসংখ্যান', 'লাইভ সার্ভিস ও অর্ডার স্ট্যাটাস', () =>
          setInfoPopup({ title: 'বট পরিসংখ্যান', desc: `মোট অর্ডার সম্পন্ন: ${orders.length} টি • সার্ভার স্ট্যাটাস: 100% Online ⚡` })
        )}
      </div>

      {/* Section: ওয়ালেট ও অর্ডার */}
      <div className="space-y-2">
        <p className="px-1 text-[11.5px] font-extrabold text-slate-500 flex items-center gap-1.5">
          <Wallet size={13} className="text-indigo-600" /> ওয়ালেট ও অর্ডার
        </p>
        {menuRow(<PlusCircle size={18} />, 'ব্যালেন্স যোগ করুন', 'bKash, Nagad, USDT BEP-20, GRAM', () => onNavigate('funds'))}
        {menuRow(<History size={18} />, 'ব্যালেন্স যোগের ইতিহাস', 'সকল ডিপোজিট রিকোয়েস্ট দেখুন', () => onNavigate('funds'))}
        {menuRow(<ShoppingBag size={18} />, 'আমার অর্ডারসমূহ', 'অর্ডারের লাইভ স্ট্যাটাস চেক করুন', () => onNavigate('orders'))}
      </div>

      {/* Section: সাপোর্ট ও তথ্য (Developer Info -> Opens our Profile!) */}
      <div className="space-y-2">
        <p className="px-1 text-[11.5px] font-extrabold text-slate-500 flex items-center gap-1.5">
          <Headphones size={13} className="text-indigo-600" /> সাপোর্ট ও তথ্য
        </p>
        {menuRow(<Headphones size={18} />, 'সাপোর্ট টিকেট', '২৪/৭ লাইভ হেল্পলাইন', () =>
          setInfoPopup({ title: '২৪/৭ সাপোর্ট', desc: 'যেকোনো অর্ডার বা পেমেন্ট সংক্রান্ত সাহায্যের জন্য আমাদের অফিশিয়াল সাপোর্টে মেসেজ দিন।' })
        )}
        {menuRow(<HelpCircle size={18} />, 'হেল্প কেন্দ্র ও FAQ', 'সাধারণ প্রশ্ন ও উত্তর', () =>
          setInfoPopup({ title: 'হেল্প কেন্দ্র ও FAQ', desc: '১. ডিপোজিট অ্যাপ্রুভ হতে ১–৫ মিনিট সময় লাগে।\n২. অর্ডার করার আগে লিংক পাবলিক আছে কিনা নিশ্চিত করুন।' })
        )}
        {menuRow(<Heart size={18} />, 'ফেভারিট সার্ভিসেস', 'পছন্দের সার্ভিসগুলো দেখুন', () => onNavigate('home'))}
        {menuRow(<Code2 size={18} />, 'ডেভেলপার তথ্য', `Developed by ${DEVELOPER_HANDLE}`, () => setShowDevModal(true))}
      </div>

      {/* Developer Profile Modal (Clicking opens https://t.me/DevByMaruf!) */}
      {showDevModal && (
        <div
          onClick={() => setShowDevModal(false)}
          className="fixed inset-0 z-50 bg-slate-950/55 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[350px] rounded-[26px] bg-white p-5 shadow-2xl border border-indigo-100 text-center space-y-3.5"
          >
            <div className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br from-indigo-600 to-cyan-500 text-white flex items-center justify-center shadow-lg">
              <Code2 size={30} />
            </div>
            <div>
              <h4 className="text-[17px] font-black text-slate-900">{DEVELOPER_NAME}</h4>
              <p className="text-[12.5px] font-bold text-indigo-600">{DEVELOPER_HANDLE}</p>
              <p className="text-[11.5px] font-semibold text-slate-500 mt-1.5 leading-relaxed">
                Full-Stack Telegram Mini App, SMM Panel & Crypto Bot Developer.
              </p>
            </div>
            <a
              href={DEVELOPER_PROFILE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full h-11 rounded-2xl text-white font-black text-[13px] flex items-center justify-center gap-2 shadow-md"
              style={{ background: 'linear-gradient(100deg, #4338CA 0%, #0EA5E9 100%)' }}
            >
              <span>Open Developer Profile ({DEVELOPER_HANDLE})</span>
              <ExternalLink size={14} />
            </a>
            <button
              type="button"
              onClick={() => setShowDevModal(false)}
              className="w-full h-10 rounded-xl bg-slate-100 text-slate-600 text-[12px] font-extrabold cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* Generic Info Modal */}
      {infoPopup && (
        <div
          onClick={() => setInfoPopup(null)}
          className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-xs flex items-center justify-center p-4"
        >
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
        </div>
      )}
    </div>
  );
}
