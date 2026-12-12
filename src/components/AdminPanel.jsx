import React, { useState } from 'react';
import {
  LayoutDashboard,
  Layers,
  Wallet,
  ShoppingBag,
  Radio,
  Plus,
  Pencil,
  Trash2,
  CheckCircle2,
  XCircle,
  ArrowLeft,
  Save,
  X,
  ShieldCheck,
  Send,
  Crown,
  KeyRound,
  Lock,
  Users,
  Megaphone,
  Image as ImageIcon,
  AlertTriangle,
  GripVertical,
} from 'lucide-react';
import { BRAND_NAME, PLATFORMS, PREMIUM_PLATFORMS } from '../data/smmData';
import { PlatformBadgeIcon } from './PlatformIcons';
import { AdminUsersView, AdminBroadcastView } from './AdminExtras';
import ModalPortal from './ModalPortal';

export default function AdminPanel({
  categories,
  customPlatforms = [],
  hiddenPlatforms = [],
  onSaveCustomPlatformApi,
  onDeleteCustomPlatformApi,
  onRestorePlatformApi,
  onSaveCategoryApi,
  onDeleteCategoryApi,
  onSaveServiceApi,
  onDeleteServiceApi,
  premiumProducts = [],
  onSavePremiumProductApi,
  onDeletePremiumProductApi,
  onReorderPremiumProductsApi,
  orders,
  onUpdateOrderStatus,
  onDeliverOrderCredentials,
  onSendOrderOtp,
  deposits,
  onApproveDeposit,
  onRejectDeposit,
  paymentMethods,
  onUpdatePaymentMethod,
  cryptoRates,
  onSaveCryptoRates,
  orderChannelId,
  depositChannelId,
  onSaveChannels,
  forceJoinChannels = [],
  onSaveForceJoinChannels,
  adminOtpTelegramId = '8799135330',
  onSaveAdminOtpTgId,
  smmProvider = null,
  onSaveProviderConfig,
  onSyncProviderServices,
  onSyncProviderOrders,
  totalUsers = 0,
  supabaseReady = true,
  supabaseError = '',
  adminHeaders,
  onReloadOverview,
  onExitAdmin,
}) {
  const [adminTab, setAdminTab] = useState('overview');
  const [activePlatformId, setActivePlatformId] = useState(null);
  const [platformFilter, setPlatformFilter] = useState('categories');
  const [serviceCatFilter, setServiceCatFilter] = useState('all');
  const [depositStatusFilter, setDepositStatusFilter] = useState('all');
  const [orderStatusFilter, setOrderStatusFilter] = useState('all');
  const [customPlatModal, setCustomPlatModal] = useState(null); // null | { name, logoUrl }
  const [adminToast, setAdminToast] = useState(null);
  const [savingItem, setSavingItem] = useState(false);

  // Mobile Touch + Mouse Drag-and-Drop state for Premium Products
  const [orderedPremList, setOrderedPremList] = useState(premiumProducts);
  const [draggingPremId, setDraggingPremId] = useState(null);
  const premCardRefs = React.useRef({});
  const orderedPremRef = React.useRef(premiumProducts);
  const draggingPremRef = React.useRef(null);

  React.useEffect(() => {
    if (!draggingPremRef.current) {
      setOrderedPremList(premiumProducts);
      orderedPremRef.current = premiumProducts;
    }
  }, [premiumProducts]);

  const startPremiumDrag = (prodId, e) => {
    if (e?.cancelable) e.preventDefault();
    draggingPremRef.current = prodId;
    setDraggingPremId(prodId);
    try { navigator.vibrate?.(20); } catch (_) {}

    const onMove = (ev) => {
      const clientY = ev.touches ? ev.touches[0]?.clientY : ev.clientY;
      if (typeof clientY !== 'number') return;

      // Auto-scroll smoothly when dragging near top or bottom of viewport
      if (clientY < 110) window.scrollBy(0, -10);
      else if (clientY > window.innerHeight - 110) window.scrollBy(0, 10);

      const list = orderedPremRef.current;
      const curIdx = list.findIndex((p) => p.id === draggingPremRef.current);
      if (curIdx === -1) return;

      for (let i = 0; i < list.length; i++) {
        if (i === curIdx) continue;
        const el = premCardRefs.current[list[i].id];
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        const midY = rect.top + rect.height / 2;
        if ((i < curIdx && clientY < midY) || (i > curIdx && clientY > midY)) {
          const next = [...list];
          const [moved] = next.splice(curIdx, 1);
          next.splice(i, 0, moved);
          orderedPremRef.current = next;
          setOrderedPremList(next);
          break;
        }
      }
    };

    const onEnd = async () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onEnd);
      window.removeEventListener('pointercancel', onEnd);
      window.removeEventListener('touchmove', onMove);
      window.removeEventListener('touchend', onEnd);
      draggingPremRef.current = null;
      setDraggingPremId(null);

      const finalIds = orderedPremRef.current.map((p) => p.id);
      try {
        await onReorderPremiumProductsApi?.(finalIds);
        showAdminToast('success', '✅ প্রিমিয়াম সিরিয়াল অটো সেভ হয়েছে!');
      } catch (err) {
        showAdminToast('error', `❌ ${err?.message || 'সিরিয়াল সেভ ব্যর্থ হয়েছে!'}`);
      }
    };

    window.addEventListener('pointermove', onMove, { passive: false });
    window.addEventListener('pointerup', onEnd);
    window.addEventListener('pointercancel', onEnd);
    window.addEventListener('touchmove', onMove, { passive: false });
    window.addEventListener('touchend', onEnd);
  };

  const showAdminToast = (type, text) => {
    setAdminToast({ type, text });
    setTimeout(() => setAdminToast(null), 3200);
  };

  React.useEffect(() => {
    try {
      window.scrollTo(0, 0);
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
    } catch (_) {}
  }, [adminTab, activePlatformId]);
  const [orderChDraft, setOrderChDraft] = useState(orderChannelId || '');
  const [depositChDraft, setDepositChDraft] = useState(depositChannelId || '');
  const [channelSaved, setChannelSaved] = useState(false);

  // Force-Join Channels Draft & Admin 2FA OTP Telegram ID Draft
  const [fjcDraft, setFjcDraft] = useState(
    Array.isArray(forceJoinChannels) && forceJoinChannels.length > 0 ? forceJoinChannels : []
  );
  const [savingFjc, setSavingFjc] = useState(false);
  const [otpTgDraft, setOtpTgDraft] = useState(String(adminOtpTelegramId || '8799135330'));
  const [savingOtpTg, setSavingOtpTg] = useState(false);

  // SMM Provider API v2 (SMMGen) Draft State
  const [provUrlDraft, setProvUrlDraft] = useState(smmProvider?.apiUrl || 'https://my.smmgen.com/api/v2');
  const [provKeyDraft, setProvKeyDraft] = useState('');
  const [provEnabled, setProvEnabled] = useState(Boolean(smmProvider?.enabled));
  const [provAutoForward, setProvAutoForward] = useState(smmProvider?.autoForwardOrders !== false);
  const [provHideManual, setProvHideManual] = useState(Boolean(smmProvider?.hideManualServices));
  const [provProfitDraft, setProvProfitDraft] = useState(String(smmProvider?.profitPercent ?? 20));
  const [provUsdDraft, setProvUsdDraft] = useState(String(smmProvider?.usdToBdt ?? 125));
  const [provBusy, setProvBusy] = useState(false);

  React.useEffect(() => {
    if (smmProvider) {
      if (smmProvider.apiUrl) setProvUrlDraft(smmProvider.apiUrl);
      setProvEnabled(Boolean(smmProvider.enabled));
      setProvAutoForward(smmProvider.autoForwardOrders !== false);
      setProvHideManual(Boolean(smmProvider.hideManualServices));
      if (smmProvider.profitPercent !== undefined) setProvProfitDraft(String(smmProvider.profitPercent));
      if (smmProvider.usdToBdt !== undefined) setProvUsdDraft(String(smmProvider.usdToBdt));
    }
  }, [smmProvider]);

  React.useEffect(() => {
    setFjcDraft(Array.isArray(forceJoinChannels) ? forceJoinChannels : []);
  }, [forceJoinChannels]);

  React.useEffect(() => {
    if (adminOtpTelegramId) setOtpTgDraft(String(adminOtpTelegramId));
  }, [adminOtpTelegramId]);

  React.useEffect(() => {
    if (orderChannelId) setOrderChDraft(orderChannelId);
  }, [orderChannelId]);

  React.useEffect(() => {
    if (depositChannelId) setDepositChDraft(depositChannelId);
  }, [depositChannelId]);

  // Category Form Modal State
  const [catModal, setCatModal] = useState(null); // null | { mode: 'add'|'edit', data }
  // Service Form Modal State
  const [srvModal, setSrvModal] = useState(null); // null | { mode: 'add'|'edit', categoryId, data }
  // Premium Product Form Modal State
  const [premModal, setPremModal] = useState(null); // null | { mode: 'add'|'edit', data }
  // Deliver Credentials Modal State
  const [deliverModal, setDeliverModal] = useState(null); // null | { order, username, password, otp, note, saving }
  // Quick Set OTP Modal State
  const [otpModal, setOtpModal] = useState(null); // null | { order, otp, saving }

  // Payment address edit state
  const [editingWalletId, setEditingWalletId] = useState(null);
  const [walletDraft, setWalletDraft] = useState('');

  // Crypto Rate edit state (Admin controlled GRAM & USDT BDT rate)
  const [usdtRateDraft, setUsdtRateDraft] = useState(String(cryptoRates?.usdtRateBdt || 125));
  const [gramRateDraft, setGramRateDraft] = useState(String(cryptoRates?.gramRateBdt || 2.5));
  const [rateSaved, setRateSaved] = useState(false);

  React.useEffect(() => {
    if (cryptoRates?.usdtRateBdt) setUsdtRateDraft(String(cryptoRates.usdtRateBdt));
    if (cryptoRates?.gramRateBdt) setGramRateDraft(String(cryptoRates.gramRateBdt));
  }, [cryptoRates?.usdtRateBdt, cryptoRates?.gramRateBdt]);

  const pendingDeposits = deposits.filter((d) => d.status === 'Pending');
  const pendingOrders = orders.filter((o) => o.status === 'Pending' || o.status === 'Processing');
  const totalServicesCount = categories.reduce((acc, c) => acc + c.services.length, 0);
  const totalRevenueBdt = orders
    .filter((o) => o.status !== 'Cancelled')
    .reduce((acc, o) => acc + (Number(o.chargeBdt) || 0), 0);

  const [deletePlatModal, setDeletePlatModal] = useState(null); // null | platform object
  const [deletingPlat, setDeletingPlat] = useState(false);

  const platformList = [
    ...PLATFORMS.filter((p) => p.id !== 'all' && !hiddenPlatforms.includes(p.id)),
    ...(customPlatforms || []).map((c) => ({ ...c, isCustom: true })),
  ];
  const hiddenBuiltInPlatforms = PLATFORMS.filter(
    (p) => p.id !== 'all' && hiddenPlatforms.includes(p.id)
  );
  const activePlatformObj = platformList.find((p) => p.id === activePlatformId) || null;
  const platformCategories = activePlatformId
    ? categories.filter((c) => c.platform === activePlatformId)
    : [];
  const platformServices = platformCategories.flatMap((cat) =>
    (cat.services || []).map((srv) => ({ ...srv, categoryId: cat.id, categoryName: cat.name }))
  );
  const visiblePlatformServices =
    serviceCatFilter === 'all'
      ? platformServices
      : platformServices.filter((s) => s.categoryId === serviceCatFilter);

  const handleSaveCategory = async (e) => {
    e.preventDefault();
    if (savingItem) return;
    if (!catModal?.data?.name?.trim()) {
      showAdminToast('error', 'ক্যাটাগরির নাম লিখুন!');
      return;
    }
    setSavingItem(true);
    try {
      await onSaveCategoryApi(catModal.mode, catModal.data);
      const isAdd = catModal.mode === 'add';
      setCatModal(null);
      showAdminToast('success', isAdd ? '✅ নতুন ক্যাটাগরি সফলভাবে যোগ হয়েছে!' : '✅ ক্যাটাগরি আপডেট হয়েছে!');
    } catch (err) {
      showAdminToast('error', `❌ ${err?.message || 'ক্যাটাগরি সেভ করতে সমস্যা হয়েছে!'}`);
    } finally {
      setSavingItem(false);
    }
  };

  const handleDeleteCategory = async (catId) => {
    try {
      await onDeleteCategoryApi(catId);
      showAdminToast('success', '🗑️ ক্যাটাগরি ডিলিট করা হয়েছে।');
    } catch (err) {
      showAdminToast('error', `❌ ${err?.message || 'ডিলিট ব্যর্থ হয়েছে!'}`);
    }
  };

  const handleSaveService = async (e) => {
    e.preventDefault();
    if (savingItem) return;
    if (!srvModal?.categoryId) {
      showAdminToast('error', 'একটি ক্যাটাগরি সিলেক্ট করুন!');
      return;
    }
    if (!srvModal?.data?.name?.trim()) {
      showAdminToast('error', 'সার্ভিসের নাম লিখুন!');
      return;
    }
    setSavingItem(true);
    try {
      await onSaveServiceApi(srvModal.mode, srvModal.categoryId, srvModal.data);
      const isAdd = srvModal.mode === 'add';
      setSrvModal(null);
      showAdminToast('success', isAdd ? `✅ সার্ভিস #${srvModal.data.id} সফলভাবে যোগ হয়েছে!` : '✅ সার্ভিস আপডেট হয়েছে!');
    } catch (err) {
      showAdminToast('error', `❌ ${err?.message || 'সার্ভিস সেভ করতে সমস্যা হয়েছে!'}`);
    } finally {
      setSavingItem(false);
    }
  };

  const handleDeleteService = async (catId, srvId) => {
    try {
      await onDeleteServiceApi(catId, srvId);
      showAdminToast('success', '🗑️ সার্ভিস ডিলিট করা হয়েছে।');
    } catch (err) {
      showAdminToast('error', `❌ ${err?.message || 'ডিলিট ব্যর্থ হয়েছে!'}`);
    }
  };

  const handleSaveCustomPlatform = async (e) => {
    e.preventDefault();
    if (savingItem) return;
    if (!customPlatModal?.name?.trim()) {
      showAdminToast('error', 'প্ল্যাটফর্মের নাম লিখুন!');
      return;
    }
    setSavingItem(true);
    try {
      await onSaveCustomPlatformApi?.({
        name: customPlatModal.name.trim(),
        logoUrl: String(customPlatModal.logoUrl || '').trim(),
      });
      setCustomPlatModal(null);
      showAdminToast('success', '✅ নতুন প্ল্যাটফর্ম তৈরি হয়েছে!');
    } catch (err) {
      showAdminToast('error', `❌ ${err?.message || 'প্ল্যাটফর্ম তৈরি ব্যর্থ হয়েছে!'}`);
    } finally {
      setSavingItem(false);
    }
  };

  const handleDeleteCustomPlatform = async (platObj) => {
    const platId = typeof platObj === 'string' ? platObj : platObj?.id;
    if (!platId || deletingPlat) return;
    setDeletingPlat(true);
    try {
      await onDeleteCustomPlatformApi?.(platId);
      if (activePlatformId === platId) setActivePlatformId(null);
      setDeletePlatModal(null);
      showAdminToast('success', `🗑️ ${platObj?.name || 'প্ল্যাটফর্ম'} ডিলিট করা হয়েছে।`);
    } catch (err) {
      showAdminToast('error', `❌ ${err?.message || 'ডিলিট ব্যর্থ হয়েছে!'}`);
    } finally {
      setDeletingPlat(false);
    }
  };

  const handleRestorePlatform = async (platObj) => {
    try {
      await onRestorePlatformApi?.(platObj.id);
      showAdminToast('success', `✅ ${platObj.name} আবার ফিরিয়ে আনা হয়েছে!`);
    } catch (err) {
      showAdminToast('error', `❌ ${err?.message || 'Restore ব্যর্থ হয়েছে!'}`);
    }
  };

  const filteredDeposits = deposits.filter(
    (d) => depositStatusFilter === 'all' || d.status === depositStatusFilter
  );
  const filteredAdminOrders = orders.filter(
    (o) => orderStatusFilter === 'all' || o.status === orderStatusFilter
  );

  const handleSavePremiumProduct = async (e) => {
    e.preventDefault();
    if (!premModal?.data?.title?.trim()) return;
    try {
      await onSavePremiumProductApi(premModal.mode, premModal.data);
      const isAdd = premModal.mode === 'add';
      setPremModal(null);
      showAdminToast('success', isAdd ? '✅ নতুন প্রিমিয়াম সার্ভিস যোগ হয়েছে!' : '✅ প্রিমিয়াম সার্ভিস আপডেট হয়েছে!');
    } catch (err) {
      showAdminToast('error', `❌ ${err?.message || 'সেভ ব্যর্থ হয়েছে!'}`);
    }
  };

  const handleSubmitDeliver = async (e) => {
    e.preventDefault();
    if (!deliverModal || deliverModal.saving) return;
    if (!deliverModal.username.trim() || !deliverModal.password.trim()) return;
    setDeliverModal((prev) => ({ ...prev, saving: true }));
    try {
      await onDeliverOrderCredentials(deliverModal.order.id, {
        username: deliverModal.username.trim(),
        password: deliverModal.password.trim(),
        otp: deliverModal.otp.trim(),
        note: deliverModal.note.trim(),
      });
      setDeliverModal(null);
      showAdminToast('success', '✅ Account Credentials ইউজারকে পাঠানো হয়েছে!');
    } catch (err) {
      showAdminToast('error', `❌ ${err?.message || 'ডেলিভারি ব্যর্থ হয়েছে!'}`);
      setDeliverModal((prev) => (prev ? { ...prev, saving: false } : null));
    }
  };

  const handleSubmitOtp = async (e) => {
    e.preventDefault();
    if (!otpModal || otpModal.saving || !otpModal.otp.trim()) return;
    setOtpModal((prev) => ({ ...prev, saving: true }));
    try {
      await onSendOrderOtp(otpModal.order.id, otpModal.otp.trim());
      setOtpModal(null);
      showAdminToast('success', '🔐 Login OTP ইউজারকে পাঠানো হয়েছে!');
    } catch (err) {
      showAdminToast('error', `❌ ${err?.message || 'OTP পাঠাতে সমস্যা হয়েছে!'}`);
      setOtpModal((prev) => (prev ? { ...prev, saving: false } : null));
    }
  };

  return (
    <div className="min-h-screen w-full flex justify-center bg-gradient-to-b from-[#0B1120] via-[#111827] to-[#0F172A]">
      <div className="relative w-full max-w-[430px] min-h-screen bg-[#F3F6FD] flex flex-col shadow-2xl overflow-x-hidden">
        {/* ==================== MOBILE-NATIVE ADMIN HEADER ==================== */}
        <header
          className="sticky top-0 z-40 px-3.5 pt-3 pb-3.5 rounded-b-[24px] text-white shadow-lg"
          style={{
            background: 'linear-gradient(135deg, #0F172A 0%, #1E1B4B 52%, #0E7490 100%)',
          }}
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="w-9 h-9 rounded-xl bg-cyan-400/20 border border-cyan-300/40 flex items-center justify-center shrink-0">
                <ShieldCheck size={19} className="text-cyan-300" />
              </span>
              <div className="min-w-0">
                <p className="text-[13px] font-black truncate">{BRAND_NAME}</p>
                <p className="text-[10px] font-bold text-cyan-200 uppercase tracking-wider">
                  Mobile Admin Panel
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onExitAdmin}
              className="h-9 px-3 rounded-full bg-white/15 hover:bg-white/25 border border-white/25 text-white text-[11px] font-extrabold flex items-center gap-1.5 active:scale-95 transition cursor-pointer shrink-0"
            >
              <ArrowLeft size={13} />
              <span>Logout</span>
            </button>
          </div>
        </header>

        {/* ==================== ADMIN LIVE TOAST BANNER ==================== */}
        {adminToast && (
          <div className="fixed top-[72px] left-1/2 -translate-x-1/2 z-50 w-[calc(100%-28px)] max-w-[396px]">
            <div
              className={`rounded-2xl px-4 py-3 text-[12px] font-black shadow-xl border flex items-center justify-between gap-2 ${
                adminToast.type === 'success'
                  ? 'bg-emerald-600 text-white border-emerald-400'
                  : 'bg-rose-600 text-white border-rose-400'
              }`}
            >
              <span>{adminToast.text}</span>
              <button type="button" onClick={() => setAdminToast(null)} className="cursor-pointer opacity-80">
                <X size={14} />
              </button>
            </div>
          </div>
        )}

        {/* ==================== ADMIN MAIN BODY ==================== */}
        <main className="flex-1 px-3.5 pt-4 pb-24 space-y-4">
          {/* 1. OVERVIEW TAB */}
          {adminTab === 'overview' && (
            <>
              {!supabaseReady && (
                <div className="rounded-[20px] bg-rose-50 border-2 border-rose-300 p-3.5 text-rose-800 space-y-1">
                  <p className="text-[12px] font-black flex items-center gap-1.5">
                    <AlertTriangle size={15} className="shrink-0" />
                    Supabase ডাটাবেজ কানেক্ট হয়নি! (রিস্টার্টে ডেটা রিসেট হবে)
                  </p>
                  <p className="text-[10.5px] font-semibold leading-relaxed">
                    কারণ: {supabaseError || 'SUPABASE_URL / SUPABASE_SECRET_KEY অথবা ronuk_docs টেবিল তৈরি হয়নি।'}
                  </p>
                </div>
              )}

              {/* Clickable Total Users & Broadcast Action Cards */}
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setAdminTab('users')}
                  className="rounded-[20px] p-4 bg-gradient-to-br from-slate-900 via-indigo-950 to-indigo-800 text-white shadow-md text-left active:scale-95 transition cursor-pointer border border-indigo-400/30"
                >
                  <div className="flex items-center justify-between">
                    <p className="text-[10.5px] font-bold text-cyan-200">মোট ইউজার</p>
                    <Users size={16} className="text-cyan-300" />
                  </div>
                  <p className="text-[22px] font-black mt-1 tabular-nums">{totalUsers} জন</p>
                  <p className="text-[9.5px] font-bold text-indigo-200 mt-0.5">Tap to manage →</p>
                </button>
                <button
                  type="button"
                  onClick={() => setAdminTab('broadcast')}
                  className="rounded-[20px] p-4 bg-gradient-to-br from-rose-600 via-pink-600 to-indigo-600 text-white shadow-md text-left active:scale-95 transition cursor-pointer"
                >
                  <div className="flex items-center justify-between">
                    <p className="text-[10.5px] font-bold text-rose-100">ব্রডকাস্ট</p>
                    <Megaphone size={16} className="text-amber-200" />
                  </div>
                  <p className="text-[17px] font-black mt-1.5">Send Notice</p>
                  <p className="text-[9.5px] font-bold text-rose-100/90 mt-0.5">Photo + Fast BG →</p>
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div className="rounded-[20px] p-4 bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-md">
                  <p className="text-[10.5px] font-bold text-indigo-100">মোট অর্ডার আয়</p>
                  <p className="text-[20px] font-black mt-1 tabular-nums">৳{totalRevenueBdt.toFixed(2)}</p>
                </div>
                <div className="rounded-[20px] p-4 bg-gradient-to-br from-amber-500 to-orange-500 text-white shadow-md">
                  <p className="text-[10.5px] font-bold text-amber-100">পেন্ডিং ডিপোজিট</p>
                  <p className="text-[20px] font-black mt-1">{pendingDeposits.length} টি</p>
                </div>
                <div className="rounded-[20px] p-4 bg-gradient-to-br from-cyan-500 to-blue-600 text-white shadow-md">
                  <p className="text-[10.5px] font-bold text-cyan-100">অ্যাক্টিভ অর্ডার</p>
                  <p className="text-[20px] font-black mt-1">{pendingOrders.length} টি</p>
                </div>
                <div className="rounded-[20px] p-4 bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-md">
                  <p className="text-[10.5px] font-bold text-emerald-100">ক্যাটাগরি / সার্ভিস</p>
                  <p className="text-[20px] font-black mt-1">
                    {categories.length} / {totalServicesCount}
                  </p>
                </div>
              </div>

              {/* Admin Live GRAM & USDT BDT Rate Control */}
              <section className="rounded-[22px] bg-white border border-emerald-200/80 p-4 shadow-xs space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-[13.5px] font-black text-slate-900">
                      💱 GRAM ও USDT লাইভ রেট সেটিংস (BDT)
                    </h3>
                    <p className="text-[10.5px] font-semibold text-slate-500">
                      ইউজার যত GRAM/USDT ডিপোজিট করবে, এই রেট অনুযায়ী ৳ যোগ হবে
                    </p>
                  </div>
                  <span className="text-[10px] font-extrabold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                    AUTO
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[10px] font-extrabold text-slate-500 uppercase mb-1">
                      1 USDT (BEP-20) = ৳
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      min="0.01"
                      value={usdtRateDraft}
                      onChange={(e) => setUsdtRateDraft(e.target.value)}
                      className="w-full h-10 px-3 rounded-xl bg-slate-50 border border-emerald-200 focus:border-emerald-500 focus:outline-none text-[13.5px] font-black text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-extrabold text-slate-500 uppercase mb-1">
                      1 GRAM (TON) = ৳
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      min="0.01"
                      value={gramRateDraft}
                      onChange={(e) => setGramRateDraft(e.target.value)}
                      className="w-full h-10 px-3 rounded-xl bg-slate-50 border border-sky-200 focus:border-sky-500 focus:outline-none text-[13.5px] font-black text-slate-900"
                    />
                  </div>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    const u = parseFloat(usdtRateDraft);
                    const g = parseFloat(gramRateDraft);
                    if (!Number.isFinite(u) || u <= 0 || !Number.isFinite(g) || g <= 0) return;
                    await onSaveCryptoRates?.({ usdtRateBdt: u, gramRateBdt: g });
                    setRateSaved(true);
                    setTimeout(() => setRateSaved(false), 2000);
                  }}
                  className="w-full h-10 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-500 text-white text-[12px] font-black flex items-center justify-center gap-1.5 active:scale-[0.98] transition cursor-pointer"
                >
                  <Save size={14} />
                  <span>{rateSaved ? '✓ Live Rates Saved!' : 'Save GRAM & USDT Rates'}</span>
                </button>
              </section>

              {/* Admin Payment Numbers & Crypto Wallets Control */}
              <section className="rounded-[22px] bg-white border border-indigo-100 p-4 shadow-xs space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-[13.5px] font-black text-slate-900">
                    পেমেন্ট নাম্বার ও ক্রিপ্টো ওয়ালেট সেটিংস
                  </h3>
                  <span className="text-[10px] font-extrabold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full">
                    LIVE
                  </span>
                </div>
                <div className="space-y-2.5">
                  {paymentMethods.map((m) => {
                    const isLockedCrypto = m.id === 'usdt_bep20' || m.id === 'gram_ton';
                    const isEditing = !isLockedCrypto && editingWalletId === m.id;
                    return (
                      <div
                        key={m.id}
                        className="p-3 rounded-2xl bg-slate-50 border border-indigo-100/80 space-y-1.5"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-[12px] font-black text-slate-900">{m.name}</span>
                          {isLockedCrypto ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[9.5px] font-black">
                              <Lock size={10} /> TrustPay Auto
                            </span>
                          ) : !isEditing ? (
                            <button
                              type="button"
                              onClick={() => {
                                setEditingWalletId(m.id);
                                setWalletDraft(m.address);
                              }}
                              className="text-[11px] font-extrabold text-indigo-600 flex items-center gap-1 cursor-pointer"
                            >
                              <Pencil size={11} /> Edit
                            </button>
                          ) : (
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => {
                                  onUpdatePaymentMethod(m.id, walletDraft.trim() || m.address);
                                  setEditingWalletId(null);
                                }}
                                className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white text-[10.5px] font-black flex items-center gap-1 cursor-pointer"
                              >
                                <Save size={11} /> Save
                              </button>
                              <button
                                type="button"
                                onClick={() => setEditingWalletId(null)}
                                className="px-2 py-1 rounded-lg bg-slate-200 text-slate-700 text-[10.5px] font-bold cursor-pointer"
                              >
                                Cancel
                              </button>
                            </div>
                          )}
                        </div>
                        {isEditing ? (
                          <input
                            type="text"
                            value={walletDraft}
                            onChange={(e) => setWalletDraft(e.target.value)}
                            className="w-full h-9 px-3 rounded-xl bg-white border border-indigo-300 text-[12px] font-bold text-slate-900 focus:outline-none"
                          />
                        ) : (
                          <p className="text-[11.5px] font-mono font-bold text-slate-600 break-all">
                            {m.address}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>
            </>
          )}

          {/* USERS MANAGEMENT SUB-VIEW */}
          {adminTab === 'users' && (
            <AdminUsersView
              adminHeaders={adminHeaders}
              onBack={() => setAdminTab('overview')}
              onUsersChanged={onReloadOverview}
            />
          )}

          {/* FAST BACKGROUND BROADCAST SUB-VIEW */}
          {adminTab === 'broadcast' && (
            <AdminBroadcastView
              adminHeaders={adminHeaders}
              onBack={() => setAdminTab('overview')}
            />
          )}

          {/* 2. SERVICES & CATEGORIES TAB — LIVE API MODE OR MANUAL */}
          {adminTab === 'services' && (
            smmProvider?.enabled ? (
              <div className="space-y-3.5">
                <div className="rounded-[24px] bg-gradient-to-br from-[#312E81] via-[#4F46E5] to-[#0EA5E9] text-white p-5 shadow-lg space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2.5 py-1 rounded-full bg-white/15 border border-white/25 text-[10px] font-black uppercase tracking-wider">
                      ⚡ 100% AUTO API MODE
                    </span>
                    <span className="text-[11px] font-black text-cyan-200">
                      Profit: +{smmProvider.profitPercent || 0}%
                    </span>
                  </div>
                  <div>
                    <h3 className="text-[17px] font-black">
                      SMM সার্ভিস সম্পূর্ণ API থেকে চলছে
                    </h3>
                    <p className="text-[11.5px] font-semibold text-indigo-100/90 mt-1 leading-relaxed">
                      অ্যাডমিনকে আলাদা করে কোনো SMM ক্যাটাগরি বা সার্ভিস বানাতে হবে না। সব <b>{smmProvider.syncedCategoriesCount || 0}টি ক্যাটাগরি</b> ও <b>{smmProvider.syncedCount || 0}টি সার্ভিস</b> অটোমেটিক API থেকে ইউজার প্যানেলে দেখানো হচ্ছে এবং অর্ডার ডাইরেক্ট API-তে চলে যাচ্ছে।
                    </p>
                  </div>
                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <button
                      type="button"
                      disabled={provBusy}
                      onClick={async () => {
                        setProvBusy(true);
                        try {
                          const out = await onSyncProviderServices?.();
                          showAdminToast('success', `✅ ${out?.servicesCount || 0}টি লাইভ সার্ভিস রি-সিঙ্ক হয়েছে!`);
                        } catch (err) {
                          showAdminToast('error', `❌ ${err?.message || 'সিঙ্ক ব্যর্থ!'}`);
                        } finally {
                          setProvBusy(false);
                        }
                      }}
                      className="h-10 rounded-xl bg-white text-indigo-700 text-[11.5px] font-black cursor-pointer active:scale-95 transition disabled:opacity-60"
                    >
                      {provBusy ? 'Syncing...' : '🔄 Re-Sync API Services'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setAdminTab('channel')}
                      className="h-10 rounded-xl bg-white/15 border border-white/30 text-white text-[11.5px] font-black cursor-pointer active:scale-95 transition"
                    >
                      ⚙️ API Settings
                    </button>
                  </div>
                </div>

                <div className="rounded-[20px] bg-white border border-indigo-100 p-4 space-y-2 text-[12px] font-semibold text-slate-600">
                  <p className="font-black text-slate-900">📌 কীভাবে কাজ করছে:</p>
                  <p>• <b>SMM অর্ডার:</b> সম্পূর্ণ অটোমেটিক API থেকে ক্যাটাগরি ও সার্ভিস লোড হয় এবং অর্ডার করলে <b>Admin → ORDERS</b> ও <b>API Provider</b> দুই জায়গাতেই চলে যায়।</p>
                  <p>• <b>Premium সেকশন:</b> YouTube, Telegram, TikTok Coins ইত্যাদি আগের মতোই <b>PREMIUM</b> ট্যাব থেকে অ্যাডমিন নিজে ম্যানেজ করবেন।</p>
                </div>
              </div>
            ) : !activePlatformId ? (
              <div className="space-y-3.5">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <h3 className="text-[15px] font-black text-slate-900">
                      Social Media Platforms
                    </h3>
                    <p className="text-[11px] font-semibold text-slate-500">
                      যেকোনো প্ল্যাটফর্মে ক্লিক করে Category ও Service ম্যানেজ করুন
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setCustomPlatModal({ name: '', logoUrl: '' })}
                    className="h-9 px-3 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-500 text-white text-[11px] font-black flex items-center gap-1 shadow-sm active:scale-95 transition cursor-pointer shrink-0"
                  >
                    <Plus size={14} /> New Platform
                  </button>
                </div>

                {/* Clean Serial Grid of Social Media Platforms ONLY (Default + Custom) */}
                <div className="grid grid-cols-2 gap-2.5">
                  {platformList.map((p) => {
                    const pCats = categories.filter((c) => c.platform === p.id);
                    const pSrvs = pCats.reduce((acc, c) => acc + (c.services?.length || 0), 0);
                    return (
                      <div
                        key={p.id}
                        onClick={() => {
                          setActivePlatformId(p.id);
                          setPlatformFilter('categories');
                          setServiceCatFilter('all');
                        }}
                        className="relative rounded-[22px] bg-white border border-indigo-100 p-4 shadow-xs flex flex-col items-center text-center gap-2 hover:border-indigo-400 active:scale-95 transition cursor-pointer"
                      >
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setDeletePlatModal(p);
                          }}
                          aria-label={`Delete ${p.name}`}
                          className="absolute top-2.5 right-2.5 w-7 h-7 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200/80 text-rose-600 flex items-center justify-center active:scale-90 transition cursor-pointer"
                        >
                          <Trash2 size={12} />
                        </button>
                        <div className="w-13 h-13 rounded-2xl bg-indigo-50/75 flex items-center justify-center">
                          <PlatformBadgeIcon platform={p.id} logoUrl={p.logoUrl} size={32} />
                        </div>
                        <p className="text-[13.5px] font-black text-slate-900 leading-tight">{p.name}</p>
                        <div className="flex items-center gap-1.5 text-[10px] font-extrabold">
                          <span className="px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700">
                            {pCats.length} Cat
                          </span>
                          <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700">
                            {pSrvs} Srv
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {hiddenBuiltInPlatforms.length > 0 && (
                  <div className="rounded-[20px] bg-white border border-slate-200 p-3.5 space-y-2.5">
                    <p className="text-[11px] font-black text-slate-500 uppercase tracking-wider">
                      ডিলিট করা প্ল্যাটফর্ম ({hiddenBuiltInPlatforms.length}) — ক্লিক করে ফিরিয়ে আনুন
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {hiddenBuiltInPlatforms.map((hp) => (
                        <button
                          key={hp.id}
                          type="button"
                          onClick={() => handleRestorePlatform(hp)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 text-indigo-700 text-[11px] font-black active:scale-95 transition cursor-pointer"
                        >
                          <Plus size={12} />
                          <span>{hp.name}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Confirm Delete Platform Modal */}
                {deletePlatModal && (
                  <ModalPortal onClose={() => !deletingPlat && setDeletePlatModal(null)}>
                    <div
                      className="w-full max-w-[340px] rounded-[26px] bg-white border border-rose-100 p-5 shadow-2xl space-y-4 text-center"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="w-14 h-14 mx-auto rounded-2xl bg-rose-50 border border-rose-200 flex items-center justify-center text-rose-600">
                        <Trash2 size={24} />
                      </div>
                      <div className="space-y-1">
                        <h4 className="text-[16px] font-black text-slate-900">
                          প্ল্যাটফর্ম ডিলিট করবেন?
                        </h4>
                        <p className="text-[12px] font-semibold text-slate-500 leading-relaxed">
                          <b className="text-slate-900">{deletePlatModal.name}</b> প্ল্যাটফর্মটি ইউজার ও অ্যাডমিন প্যানেল থেকে মুছে ফেলা হবে।
                        </p>
                      </div>
                      <div className="grid grid-cols-2 gap-2.5">
                        <button
                          type="button"
                          disabled={deletingPlat}
                          onClick={() => setDeletePlatModal(null)}
                          className="h-11 rounded-2xl bg-slate-100 text-slate-700 text-[12px] font-black cursor-pointer disabled:opacity-60"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          disabled={deletingPlat}
                          onClick={() => handleDeleteCustomPlatform(deletePlatModal)}
                          className="h-11 rounded-2xl bg-rose-600 hover:bg-rose-700 text-white text-[12px] font-black cursor-pointer disabled:opacity-60"
                        >
                          {deletingPlat ? 'Deleting...' : 'হ্যাঁ, Delete করুন'}
                        </button>
                      </div>
                    </div>
                  </ModalPortal>
                )}
              </div>
            ) : (
              <div className="space-y-3.5 pb-16">
                {/* Platform Dedicated Page Header */}
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setActivePlatformId(null)}
                    className="w-10 h-10 rounded-2xl bg-white border border-indigo-100 text-slate-700 flex items-center justify-center shadow-xs active:scale-92 transition cursor-pointer shrink-0"
                  >
                    <ArrowLeft size={17} />
                  </button>
                  <div className="w-10 h-10 rounded-2xl bg-white border border-indigo-100 flex items-center justify-center shadow-xs shrink-0">
                    <PlatformBadgeIcon platform={activePlatformId} logoUrl={activePlatformObj?.logoUrl} size={26} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="text-[15.5px] font-black text-slate-900 truncate">
                      {activePlatformObj?.name || activePlatformId}
                    </h3>
                    <p className="text-[10.5px] font-bold text-slate-500">
                      {platformCategories.length} ক্যাটাগরি · {platformServices.length} সার্ভিস
                    </p>
                  </div>
                </div>

                {/* Top Filter Switch: Category Selection vs Service Selection */}
                <div className="grid grid-cols-2 gap-2 p-1.5 rounded-2xl bg-white border border-indigo-100 shadow-xs">
                  <button
                    type="button"
                    onClick={() => setPlatformFilter('categories')}
                    className={`h-10 rounded-xl text-[12px] font-black transition cursor-pointer ${
                      platformFilter === 'categories'
                        ? 'bg-gradient-to-r from-indigo-600 to-cyan-500 text-white shadow-sm'
                        : 'text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    📁 Category Selection ({platformCategories.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setPlatformFilter('services')}
                    className={`h-10 rounded-xl text-[12px] font-black transition cursor-pointer ${
                      platformFilter === 'services'
                        ? 'bg-gradient-to-r from-indigo-600 to-cyan-500 text-white shadow-sm'
                        : 'text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    ⚡ Service Selection ({platformServices.length})
                  </button>
                </div>

                {/* CATEGORY SELECTION VIEW */}
                {platformFilter === 'categories' && (
                  <div className="space-y-2.5">
                    {platformCategories.length === 0 ? (
                      <div className="py-12 px-4 text-center bg-white rounded-[22px] border border-indigo-100 space-y-1.5">
                        <p className="text-[13.5px] font-black text-slate-700">কোনো ক্যাটাগরি নেই</p>
                        <p className="text-[11.5px] font-semibold text-slate-400">
                          নিচের ফ্লোটিং <b>+</b> বাটনে ক্লিক করে নতুন ক্যাটাগরি যোগ করুন!
                        </p>
                      </div>
                    ) : (
                      platformCategories.map((cat) => (
                        <div
                          key={cat.id}
                          className="rounded-[20px] bg-white border border-indigo-100 p-3.5 shadow-xs flex items-center justify-between gap-2.5"
                        >
                          <div className="min-w-0">
                            <p className="text-[13px] font-black text-slate-900 leading-snug">{cat.name}</p>
                            <p className="text-[10.5px] font-bold text-indigo-600 mt-0.5">
                              {cat.services?.length || 0} টি সার্ভিস {cat.isNew ? '• NEW' : ''} {cat.isPremium ? '• ⭐ Premium' : ''}
                            </p>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => setCatModal({ mode: 'edit', data: { ...cat } })}
                              className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center cursor-pointer"
                            >
                              <Pencil size={13} />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteCategory(cat.id)}
                              className="w-8 h-8 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center cursor-pointer"
                            >
                              <Trash2 size={13} />
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                )}

                {/* SERVICE SELECTION VIEW */}
                {platformFilter === 'services' && (
                  <div className="space-y-3">
                    {platformCategories.length > 0 && (
                      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
                        <button
                          type="button"
                          onClick={() => setServiceCatFilter('all')}
                          className={`shrink-0 h-8 px-3 rounded-full text-[11px] font-black border cursor-pointer ${
                            serviceCatFilter === 'all'
                              ? 'bg-indigo-600 text-white border-indigo-600'
                              : 'bg-white text-slate-600 border-indigo-100'
                          }`}
                        >
                          All ({platformServices.length})
                        </button>
                        {platformCategories.map((cat) => (
                          <button
                            key={cat.id}
                            type="button"
                            onClick={() => setServiceCatFilter(cat.id)}
                            className={`shrink-0 h-8 px-3 rounded-full text-[11px] font-extrabold border cursor-pointer max-w-[180px] truncate ${
                              serviceCatFilter === cat.id
                                ? 'bg-indigo-600 text-white border-indigo-600'
                                : 'bg-white text-slate-600 border-indigo-100'
                            }`}
                          >
                            {cat.name}
                          </button>
                        ))}
                      </div>
                    )}

                    {visiblePlatformServices.length === 0 ? (
                      <div className="py-12 px-4 text-center bg-white rounded-[22px] border border-indigo-100 space-y-1.5">
                        <p className="text-[13.5px] font-black text-slate-700">কোনো সার্ভিস নেই</p>
                        <p className="text-[11.5px] font-semibold text-slate-400">
                          নিচের ফ্লোটিং <b>+</b> বাটনে ক্লিক করে নতুন সার্ভিস যোগ করুন!
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-2.5">
                        {visiblePlatformServices.map((srv) => (
                          <div
                            key={`${srv.categoryId}-${srv.id}`}
                            className="rounded-[20px] bg-white border border-indigo-100 p-3.5 shadow-xs flex items-start justify-between gap-2.5"
                          >
                            <div className="min-w-0 space-y-1">
                              <span className="inline-block px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 text-[9.5px] font-black max-w-full truncate">
                                📁 {srv.categoryName}
                              </span>
                              <p className="text-[12.5px] font-black text-slate-900 leading-snug">
                                <span className="text-indigo-600">#{srv.id}</span> · {srv.name || '(Unnamed)'}
                              </p>
                              <p className="text-[10.5px] font-bold text-slate-500">
                                ৳{srv.rateBdt}/1k • Min {srv.min} – Max {srv.max} • {srv.avgTime}
                              </p>
                            </div>
                            <div className="flex items-center gap-1.5 shrink-0">
                              <button
                                type="button"
                                onClick={() =>
                                  setSrvModal({
                                    mode: 'edit',
                                    categoryId: srv.categoryId,
                                    data: { ...srv, originalId: srv.id },
                                  })
                                }
                                className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center cursor-pointer"
                              >
                                <Pencil size={13} />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteService(srv.categoryId, srv.id)}
                                className="w-8 h-8 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center cursor-pointer"
                              >
                                <Trash2 size={13} />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* FLOATING PLUS (+) BUTTON — ADDS CATEGORY OR SERVICE BASED ON ACTIVE FILTER */}
                <button
                  type="button"
                  aria-label="Add Category or Service"
                  onClick={() => {
                    if (platformFilter === 'categories') {
                      setCatModal({
                        mode: 'add',
                        data: {
                          platform: activePlatformId,
                          name: '',
                          isNew: true,
                          isPremium: false,
                        },
                      });
                    } else {
                      if (platformCategories.length === 0) {
                        showAdminToast('error', 'আগে একটি Category যোগ করুন, তারপর Service যোগ করতে পারবেন!');
                        setPlatformFilter('categories');
                        return;
                      }
                      const defaultCatId =
                        serviceCatFilter !== 'all' ? serviceCatFilter : platformCategories[0].id;
                      setSrvModal({
                        mode: 'add',
                        categoryId: defaultCatId,
                        data: {
                          id: Math.floor(700 + Math.random() * 299),
                          name: '',
                          rateBdt: '15.00',
                          min: 50,
                          max: 50000,
                          avgTime: 'Instant ⚡',
                          isInstant: true,
                        },
                      });
                    }
                  }}
                  className="fixed bottom-[82px] right-[max(16px,calc(50%-199px))] z-40 w-14 h-14 rounded-full text-white flex items-center justify-center shadow-2xl active:scale-90 transition cursor-pointer border-2 border-white/80"
                  style={{
                    background: 'linear-gradient(135deg, #4338CA 0%, #0EA5E9 100%)',
                    boxShadow: '0 12px 26px -6px rgba(79,70,229,0.75)',
                  }}
                >
                  <Plus size={26} strokeWidth={2.8} />
                </button>
              </div>
            )
          )}

          {/* 3. DEPOSITS APPROVAL TAB WITH STATUS FILTERS */}
          {adminTab === 'deposits' && (
            <div className="space-y-3">
              <h3 className="text-[14px] font-black text-slate-900">
                Deposit Requests ({deposits.length})
              </h3>
              <div className="grid grid-cols-4 gap-1.5">
                {[
                  { k: 'all', l: `All (${deposits.length})`, act: 'bg-indigo-600 text-white border-indigo-600' },
                  { k: 'Pending', l: `Pending (${deposits.filter((d) => d.status === 'Pending').length})`, act: 'bg-amber-500 text-white border-amber-500' },
                  { k: 'Approved', l: `Accepted (${deposits.filter((d) => d.status === 'Approved').length})`, act: 'bg-emerald-600 text-white border-emerald-600' },
                  { k: 'Rejected', l: `Rejected (${deposits.filter((d) => d.status === 'Rejected').length})`, act: 'bg-rose-600 text-white border-rose-600' },
                ].map((f) => (
                  <button
                    key={f.k}
                    type="button"
                    onClick={() => setDepositStatusFilter(f.k)}
                    className={`h-9 rounded-xl text-[9.5px] font-black border transition cursor-pointer ${
                      depositStatusFilter === f.k ? f.act : 'bg-white text-slate-600 border-indigo-100'
                    }`}
                  >
                    {f.l}
                  </button>
                ))}
              </div>
              {filteredDeposits.length === 0 ? (
                <div className="py-10 text-center bg-white rounded-[20px] border border-indigo-100 text-[12.5px] font-bold text-slate-400">
                  এই ফিল্টারে কোনো ডিপোজিট নেই
                </div>
              ) : filteredDeposits.map((dep) => (
                <div
                  key={dep.id}
                  className="rounded-[20px] bg-white border border-indigo-100 p-3.5 shadow-xs space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <span className="text-[11px] font-black text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded-full">
                        {dep.methodName}
                      </span>
                      <p className="text-[13px] font-black text-slate-900 mt-1">
                        {dep.userName} <span className="text-[11px] text-slate-400">({dep.userId})</span>
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-[17px] font-black text-emerald-600 tabular-nums">
                        ৳{dep.amountBdt}
                      </p>
                      <span
                        className={`text-[10px] font-black px-2 py-0.5 rounded-full ${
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

                  <div className="rounded-xl bg-slate-50 px-3 py-2 text-[11px] font-bold text-slate-600 space-y-0.5">
                    <p>TrxID / Hash: <code className="text-indigo-700">{dep.trxId}</code></p>
                    <p>Sender / Note: {dep.senderInfo} · {dep.createdAt}</p>
                  </div>

                  {dep.status === 'Pending' && (
                    <div className="grid grid-cols-2 gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => onApproveDeposit(dep.id)}
                        className="h-10 rounded-xl bg-emerald-600 text-white text-[12px] font-black flex items-center justify-center gap-1 active:scale-95 transition cursor-pointer"
                      >
                        <CheckCircle2 size={14} /> Approve (+৳{dep.amountBdt})
                      </button>
                      <button
                        type="button"
                        onClick={() => onRejectDeposit(dep.id)}
                        className="h-10 rounded-xl bg-rose-50 text-rose-600 border border-rose-200 text-[12px] font-black flex items-center justify-center gap-1 active:scale-95 transition cursor-pointer"
                      >
                        <XCircle size={14} /> Reject
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* 3. PREMIUM SUBSCRIPTION PRODUCTS TAB */}
          {adminTab === 'premium' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-[14px] font-black text-slate-900 flex items-center gap-1.5">
                  <Crown size={16} className="text-amber-500" />
                  Premium Store ({premiumProducts.length})
                </h3>
                <button
                  type="button"
                  onClick={() =>
                    setPremModal({
                      mode: 'add',
                      data: {
                        platform: 'youtube',
                        title: '',
                        subtitle: 'Instant Delivery • Full Warranty',
                        badge: 'Popular',
                        plans: [
                          { id: `plan-${Date.now()}-1`, label: '1 Month', priceBdt: 150 },
                          { id: `plan-${Date.now()}-2`, label: '3 Months', priceBdt: 400 },
                        ],
                      },
                    })
                  }
                  className="h-9 px-3 rounded-xl bg-indigo-600 text-white text-[11.5px] font-black flex items-center gap-1 shadow-sm active:scale-95 transition cursor-pointer"
                >
                  <Plus size={14} /> Add Premium
                </button>
              </div>

              <p className="text-[11px] font-bold text-indigo-600 bg-indigo-50/80 border border-indigo-100 rounded-xl px-3 py-2">
                ↕️ যেকোনো কার্ডের বাম পাশের <b>⋮⋮</b> হ্যান্ডেলে চেপে ধরে উপরে বা নিচে টেনে ছেড়ে দিলেই সিরিয়াল অটো সেভ হবে!
              </p>

              {orderedPremList.map((prod, idx) => {
                const isDragging = draggingPremId === prod.id;
                return (
                <div
                  key={prod.id}
                  ref={(el) => { premCardRefs.current[prod.id] = el; }}
                  className={`rounded-[20px] bg-white border p-3.5 space-y-2.5 transition-all duration-150 select-none ${
                    isDragging
                      ? 'border-indigo-500 ring-2 ring-indigo-500/35 shadow-2xl scale-[1.02] relative z-20 bg-indigo-50/40'
                      : 'border-indigo-100 shadow-xs'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <button
                        type="button"
                        aria-label="Drag to reorder"
                        onPointerDown={(e) => startPremiumDrag(prod.id, e)}
                        onTouchStart={(e) => startPremiumDrag(prod.id, e)}
                        className="w-8 h-10 rounded-xl bg-slate-50 hover:bg-indigo-50 border border-indigo-100 text-indigo-500 flex flex-col items-center justify-center shrink-0 touch-none cursor-grab active:cursor-grabbing"
                      >
                        <GripVertical size={16} />
                        <span className="text-[8px] font-black leading-none text-slate-400">#{idx + 1}</span>
                      </button>
                      <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center shrink-0">
                        <PlatformBadgeIcon platform={prod.platform} size={26} />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <p className="text-[13px] font-black text-slate-900 truncate">{prod.title}</p>
                          {prod.badge && (
                            <span className="px-1.5 py-0.5 rounded-full bg-amber-50 text-amber-700 text-[9px] font-black">
                              {prod.badge}
                            </span>
                          )}
                        </div>
                        <p className="text-[10.5px] font-semibold text-slate-400 truncate">
                          {prod.subtitle}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          setPremModal({
                            mode: 'edit',
                            data: {
                              ...prod,
                              plans: (prod.plans || []).map((pl) => ({ ...pl })),
                            },
                          })
                        }
                        className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center cursor-pointer"
                      >
                        <Pencil size={13} />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeletePremiumProductApi(prod.id)}
                        className="w-8 h-8 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center cursor-pointer"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {(prod.plans || []).map((pl) => (
                      <span
                        key={pl.id}
                        className="px-2.5 py-1 rounded-xl bg-slate-50 border border-indigo-100 text-[11px] font-extrabold text-slate-700"
                      >
                        {pl.label}: <b className="text-indigo-700">৳{pl.priceBdt}</b>
                      </span>
                    ))}
                  </div>
                </div>
                );
              })}
            </div>
          )}

          {/* 4. ORDERS CONTROL TAB WITH STATUS FILTERS */}
          {adminTab === 'orders' && (
            <div className="space-y-3">
              <h3 className="text-[14px] font-black text-slate-900">
                All Incoming Orders ({orders.length})
              </h3>
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
                {[
                  { k: 'all', l: `All (${orders.length})`, act: 'bg-indigo-600 text-white border-indigo-600' },
                  { k: 'Pending', l: `Pending (${orders.filter((o) => o.status === 'Pending').length})`, act: 'bg-amber-500 text-white border-amber-500' },
                  { k: 'Processing', l: `Processing (${orders.filter((o) => o.status === 'Processing').length})`, act: 'bg-cyan-600 text-white border-cyan-600' },
                  { k: 'Completed', l: `Accepted (${orders.filter((o) => o.status === 'Completed').length})`, act: 'bg-emerald-600 text-white border-emerald-600' },
                  { k: 'Cancelled', l: `Rejected (${orders.filter((o) => o.status === 'Cancelled').length})`, act: 'bg-rose-600 text-white border-rose-600' },
                ].map((f) => (
                  <button
                    key={f.k}
                    type="button"
                    onClick={() => setOrderStatusFilter(f.k)}
                    className={`shrink-0 h-8 px-3 rounded-full text-[10.5px] font-black border transition cursor-pointer ${
                      orderStatusFilter === f.k ? f.act : 'bg-white text-slate-600 border-indigo-100'
                    }`}
                  >
                    {f.l}
                  </button>
                ))}
              </div>
              {filteredAdminOrders.length === 0 ? (
                <div className="py-10 text-center bg-white rounded-[20px] border border-indigo-100 text-[12.5px] font-bold text-slate-400">
                  এই ফিল্টারে কোনো অর্ডার নেই
                </div>
              ) : filteredAdminOrders.map((ord) => {
                const isPremium = ord.orderType === 'premium';
                const hasCreds = Boolean(ord.credentials && (ord.credentials.username || ord.credentials.password));
                return (
                  <div
                    key={ord.id}
                    className={`rounded-[20px] bg-white border p-3.5 shadow-xs space-y-2.5 ${
                      isPremium ? 'border-amber-200/90' : 'border-indigo-100'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span className="px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 text-[11px] font-black truncate">
                          {ord.id} • {ord.userName}
                        </span>
                        {isPremium && (
                          <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[9.5px] font-black shrink-0 flex items-center gap-0.5">
                            <Crown size={10} /> PREMIUM
                          </span>
                        )}
                        {ord.providerOrderId && (
                          <span className="px-2 py-0.5 rounded-full bg-cyan-50 border border-cyan-200 text-cyan-700 text-[9.5px] font-black shrink-0">
                            ⚡ API #{ord.providerOrderId}
                          </span>
                        )}
                      </div>
                      <span className="text-[13px] font-black text-slate-900 shrink-0">
                        ৳{Number(ord.chargeBdt).toFixed(2)}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <PlatformBadgeIcon platform={ord.platform || 'facebook'} size={22} />
                      <p className="text-[12px] font-extrabold text-slate-900">
                        {isPremium
                          ? `${ord.productTitle || ord.serviceName} (${ord.planLabel || '-'}) × ${ord.quantity}`
                          : `#${ord.serviceId} · ${ord.serviceName}`}
                      </p>
                    </div>

                    {isPremium ? (
                      <>
                        {(ord.tiktokUsername || ord.tiktokPassword) && (
                          <div className="rounded-xl bg-amber-50 border border-amber-200 px-3 py-2 text-[11px] font-bold text-amber-950 space-y-0.5">
                            <p className="text-[10px] font-black text-amber-700 uppercase">🎵 Customer TikTok Login</p>
                            <p>👤 User: <code className="text-indigo-700">{ord.tiktokUsername || '-'}</code></p>
                            <p>🔑 Pass: <code className="text-indigo-700">{ord.tiktokPassword || '-'}</code></p>
                          </div>
                        )}
                        {ord.buyerNote && (
                          <p className="text-[11px] font-semibold text-slate-600 bg-slate-50 px-2.5 py-1 rounded-lg">
                            📝 Note: {ord.buyerNote}
                          </p>
                        )}
                        {hasCreds && (
                          <div className="rounded-xl bg-emerald-50/75 border border-emerald-200 px-3 py-2 text-[11px] font-bold text-slate-700 space-y-0.5">
                            <p>👤 User: <code className="text-indigo-700">{ord.credentials.username}</code></p>
                            <p>🔑 Pass: <code className="text-indigo-700">{ord.credentials.password}</code></p>
                            {ord.credentials.otp && (
                              <p>🔐 OTP: <code className="text-emerald-700 font-black">{ord.credentials.otp}</code></p>
                            )}
                          </div>
                        )}
                        <div className="grid grid-cols-2 gap-2 pt-0.5">
                          <button
                            type="button"
                            onClick={() =>
                              setDeliverModal({
                                order: ord,
                                username: ord.credentials?.username || '',
                                password: ord.credentials?.password || '',
                                otp: ord.credentials?.otp || '',
                                note: ord.credentials?.note || '',
                                saving: false,
                              })
                            }
                            className="h-9 rounded-xl bg-indigo-600 text-white text-[11px] font-black flex items-center justify-center gap-1 active:scale-95 transition cursor-pointer"
                          >
                            <KeyRound size={13} />
                            <span>{hasCreds ? 'Edit Credentials' : 'Deliver Account'}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setOtpModal({
                                order: ord,
                                otp: ord.credentials?.otp || '',
                                saving: false,
                              })
                            }
                            className="h-9 rounded-xl bg-emerald-600 text-white text-[11px] font-black flex items-center justify-center gap-1 active:scale-95 transition cursor-pointer"
                          >
                            <Lock size={13} />
                            <span>Set OTP</span>
                          </button>
                        </div>
                      </>
                    ) : (
                      <p className="text-[11px] font-semibold text-indigo-600 truncate bg-indigo-50/50 px-2.5 py-1 rounded-lg">
                        🔗 {ord.link} (Qty: {ord.quantity})
                      </p>
                    )}

                    {ord.providerOrderId ? (
                      <div className="space-y-2 pt-1">
                        <div className="rounded-xl bg-cyan-50/80 border border-cyan-200 px-3 py-2 flex items-center justify-between gap-2 text-[10.5px]">
                          <div className="flex items-center gap-1.5 min-w-0">
                            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shrink-0" />
                            <span className="font-black text-cyan-900 truncate">
                              Auto API Status: {ord.providerStatus || ord.status}
                            </span>
                          </div>
                          {(ord.startCount !== undefined || ord.remains !== undefined) && (
                            <span className="font-bold text-cyan-700 shrink-0">
                              {ord.startCount !== undefined ? `Start: ${ord.startCount}` : ''}
                              {ord.startCount !== undefined && ord.remains !== undefined ? ' · ' : ''}
                              {ord.remains !== undefined ? `Rem: ${ord.remains}` : ''}
                            </span>
                          )}
                        </div>
                        <div className="grid grid-cols-3 gap-1.5">
                          <button
                            type="button"
                            onClick={async () => {
                              try {
                                const out = await onSyncProviderOrders?.();
                                showAdminToast('success', `🔄 লাইভ API স্ট্যাটাস সিঙ্ক হয়েছে (${out?.updated || 0}টি আপডেট)`);
                              } catch (e) {
                                showAdminToast('error', `❌ ${e.message}`);
                              }
                            }}
                            className="h-8 rounded-lg bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 text-indigo-700 text-[10px] font-black cursor-pointer"
                          >
                            🔄 Live Check
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              try {
                                const r = await fetch(`/api/admin/orders/${encodeURIComponent(ord.id)}/refill`, {
                                  method: 'POST',
                                  headers: { 'Content-Type': 'application/json', ...(adminHeaders ? adminHeaders() : {}) },
                                });
                                const j = await r.json().catch(() => ({}));
                                if (!r.ok) throw new Error(j.error || 'Refill failed');
                                showAdminToast('success', `♻️ Refill রিকোয়েস্ট পাঠানো হয়েছে! (#${j.refillId || ''})`);
                                onReloadOverview?.();
                              } catch (e) {
                                showAdminToast('error', `❌ ${e.message}`);
                              }
                            }}
                            className="h-8 rounded-lg bg-cyan-50 hover:bg-cyan-100 border border-cyan-200 text-cyan-700 text-[10px] font-black cursor-pointer"
                          >
                            ♻️ Refill {ord.refillId ? '✓' : ''}
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              try {
                                const r = await fetch(`/api/admin/orders/${encodeURIComponent(ord.id)}/provider-cancel`, {
                                  method: 'POST',
                                  headers: { 'Content-Type': 'application/json', ...(adminHeaders ? adminHeaders() : {}) },
                                });
                                const j = await r.json().catch(() => ({}));
                                if (!r.ok) throw new Error(j.error || 'API Cancel failed');
                                showAdminToast('success', '🚫 API Cancel রিকোয়েস্ট পাঠানো হয়েছে!');
                                onReloadOverview?.();
                              } catch (e) {
                                showAdminToast('error', `❌ ${e.message}`);
                              }
                            }}
                            className="h-8 rounded-lg bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 text-[10px] font-black cursor-pointer"
                          >
                            🚫 API Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="grid grid-cols-4 gap-1.5 pt-1">
                        {['Pending', 'Processing', 'Completed', 'Cancelled'].map((st) => (
                          <button
                            key={st}
                            type="button"
                            onClick={() => onUpdateOrderStatus(ord.id, st)}
                            className={`h-8 rounded-lg text-[10px] font-black transition cursor-pointer border ${
                              ord.status === st
                                ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                                : 'bg-slate-50 text-slate-600 border-slate-200'
                            }`}
                          >
                            {st}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* 5. SMM API PROVIDER, FORCE-JOIN CHANNELS, ADMIN 2FA OTP & PRIVATE CHANNELS */}
          {adminTab === 'channel' && (
            <div className="space-y-3.5">
              {/* SMM API v2 PROVIDER (DISNEYSMM AUTO-SYNC & AUTO-ORDER) */}
              <div className="rounded-[22px] bg-white border border-cyan-200/90 p-4 shadow-xs space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <h3 className="text-[14.5px] font-black text-slate-900">
                      🔌 SMM API Provider (Auto Order)
                    </h3>
                    <p className="text-[10.5px] font-semibold text-slate-500">
                      API থেকে সব সার্ভিস অটো দেখাবে ও অর্ডার ডাইরেক্ট API-তে চলে যাবে
                    </p>
                  </div>
                  <span
                    className={`px-2.5 py-1 rounded-full text-[9.5px] font-black border shrink-0 ${
                      smmProvider?.enabled
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : 'bg-slate-100 text-slate-500 border-slate-200'
                    }`}
                  >
                    {smmProvider?.enabled ? 'LIVE AUTO' : 'OFF'}
                  </span>
                </div>

                {/* Live Provider Stats */}
                <div className="grid grid-cols-3 gap-2">
                  <div className="rounded-xl bg-slate-50 border border-indigo-100 p-2.5 text-center">
                    <p className="text-[9.5px] font-extrabold text-slate-400 uppercase">API Balance</p>
                    <p className="text-[13px] font-black text-emerald-600 tabular-nums mt-0.5">
                      {smmProvider?.lastBalance !== null && smmProvider?.lastBalance !== undefined
                        ? `${smmProvider.currency === 'BDT' ? '৳' : '$'}${Number(smmProvider.lastBalance).toFixed(2)}`
                        : '—'}
                    </p>
                  </div>
                  <div className="rounded-xl bg-slate-50 border border-indigo-100 p-2.5 text-center">
                    <p className="text-[9.5px] font-extrabold text-slate-400 uppercase">Categories</p>
                    <p className="text-[13px] font-black text-indigo-700 tabular-nums mt-0.5">
                      {smmProvider?.syncedCategoriesCount || 0}
                    </p>
                  </div>
                  <div className="rounded-xl bg-slate-50 border border-indigo-100 p-2.5 text-center">
                    <p className="text-[9.5px] font-extrabold text-slate-400 uppercase">Services</p>
                    <p className="text-[13px] font-black text-cyan-700 tabular-nums mt-0.5">
                      {smmProvider?.syncedCount || 0}
                    </p>
                  </div>
                </div>

                <div className="space-y-2">
                  <div>
                    <label className="block text-[10px] font-extrabold text-slate-500 uppercase mb-1">
                      API v2 Endpoint URL
                    </label>
                    <input
                      type="text"
                      value={provUrlDraft}
                      onChange={(e) => setProvUrlDraft(e.target.value)}
                      placeholder="https://my.smmgen.com/api/v2"
                      className="w-full h-10 px-3 rounded-xl bg-slate-50 border border-indigo-200 text-[12px] font-mono font-bold text-slate-900 focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-extrabold text-slate-500 uppercase mb-1">
                      Private API Token {smmProvider?.hasApiKey ? `(Saved: ${smmProvider.maskedApiKey})` : ''}
                    </label>
                    <input
                      type="password"
                      value={provKeyDraft}
                      onChange={(e) => setProvKeyDraft(e.target.value)}
                      placeholder={smmProvider?.hasApiKey ? 'নতুন Key দিতে চাইলে এখানে বসান (খালি রাখলে আগেরটাই থাকবে)' : 'SMMGen API Key এখানে পেস্ট করুন'}
                      className="w-full h-10 px-3 rounded-xl bg-slate-50 border border-indigo-200 text-[12px] font-mono font-bold text-slate-900 focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-[10px] font-extrabold text-slate-500 uppercase mb-1">
                        আপনার লাভ / Profit (%)
                      </label>
                      <input
                        type="number"
                        min="0"
                        max="500"
                        step="1"
                        value={provProfitDraft}
                        onChange={(e) => setProvProfitDraft(e.target.value)}
                        className="w-full h-10 px-3 rounded-xl bg-slate-50 border border-emerald-200 text-[13px] font-black text-slate-900 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-extrabold text-slate-500 uppercase mb-1">
                        USD → BDT (USD হলে)
                      </label>
                      <input
                        type="number"
                        min="1"
                        step="0.5"
                        value={provUsdDraft}
                        onChange={(e) => setProvUsdDraft(e.target.value)}
                        className="w-full h-10 px-3 rounded-xl bg-slate-50 border border-slate-200 text-[13px] font-black text-slate-900 focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* Toggles */}
                  <div className="space-y-1.5 pt-1">
                    <label className="flex items-center justify-between px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 cursor-pointer">
                      <span className="text-[11.5px] font-extrabold text-slate-800">Enable Live API Services</span>
                      <input
                        type="checkbox"
                        checked={provEnabled}
                        onChange={(e) => setProvEnabled(e.target.checked)}
                        className="w-4 h-4 accent-indigo-600"
                      />
                    </label>
                    <label className="flex items-center justify-between px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 cursor-pointer">
                      <span className="text-[11.5px] font-extrabold text-slate-800">Auto-Forward Orders to API</span>
                      <input
                        type="checkbox"
                        checked={provAutoForward}
                        onChange={(e) => setProvAutoForward(e.target.checked)}
                        className="w-4 h-4 accent-emerald-600"
                      />
                    </label>
                    <label className="flex items-center justify-between px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 cursor-pointer">
                      <span className="text-[11.5px] font-extrabold text-slate-800">শুধু API সার্ভিস দেখাবে (Manual হাইড)</span>
                      <input
                        type="checkbox"
                        checked={provHideManual}
                        onChange={(e) => setProvHideManual(e.target.checked)}
                        className="w-4 h-4 accent-cyan-600"
                      />
                    </label>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    disabled={provBusy}
                    onClick={async () => {
                      setProvBusy(true);
                      try {
                        const out = await onSaveProviderConfig?.({
                          apiUrl: provUrlDraft.trim(),
                          apiKey: provKeyDraft.trim(),
                          enabled: provEnabled,
                          autoForwardOrders: provAutoForward,
                          hideManualServices: provHideManual,
                          profitPercent: parseFloat(provProfitDraft) || 0,
                          usdToBdt: parseFloat(provUsdDraft) || 125,
                          syncNow: true,
                        });
                        setProvKeyDraft('');
                        showAdminToast(
                          'success',
                          `✅ সেভ ও সিঙ্ক সফল! ${out?.servicesCount || 0}টি সার্ভিস লোড হয়েছে।`
                        );
                      } catch (err) {
                        showAdminToast('error', `❌ ${err?.message || 'API সেভ ব্যর্থ হয়েছে!'}`);
                      } finally {
                        setProvBusy(false);
                      }
                    }}
                    className="h-10 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-500 text-white text-[11.5px] font-black flex items-center justify-center gap-1 cursor-pointer disabled:opacity-60"
                  >
                    <Save size={13} />
                    <span>{provBusy ? 'Syncing...' : 'Save & Sync Services'}</span>
                  </button>
                  <button
                    type="button"
                    disabled={provBusy}
                    onClick={async () => {
                      setProvBusy(true);
                      try {
                        const out = await onSyncProviderOrders?.();
                        showAdminToast(
                          'success',
                          `🔄 ${out?.checked || 0}টি অর্ডার চেক করা হয়েছে (${out?.updated || 0}টি আপডেট)।`
                        );
                      } catch (err) {
                        showAdminToast('error', `❌ ${err?.message || 'অর্ডার সিঙ্ক ব্যর্থ!'}`);
                      } finally {
                        setProvBusy(false);
                      }
                    }}
                    className="h-10 rounded-xl bg-emerald-600 text-white text-[11.5px] font-black flex items-center justify-center gap-1 cursor-pointer disabled:opacity-60"
                  >
                    <span>🔄 Sync Orders</span>
                  </button>
                </div>

                {smmProvider?.lastSyncAt && (
                  <p className="text-[10px] font-bold text-slate-400 text-center">
                    Last Synced: {smmProvider.lastSyncAt} · Currency: {smmProvider.currency || 'BDT'}
                  </p>
                )}
              </div>

              {/* FORCE-JOIN CHANNELS MANAGER */}
              <div className="rounded-[22px] bg-white border border-indigo-200/80 p-4 shadow-xs space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <h3 className="text-[14px] font-black text-slate-900">
                      📢 Force-Join Channels ({fjcDraft.length})
                    </h3>
                    <p className="text-[10.5px] font-semibold text-slate-500">
                      নতুন/পুরাতন ইউজার লোডিংয়ের সময় এই চ্যানেলগুলো ভেরিফাই হবে
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setFjcDraft((prev) => [
                        ...prev,
                        {
                          id: `fjc-${Date.now()}-${prev.length}`,
                          title: `Official Channel ${prev.length + 1}`,
                          url: '',
                          chatId: '',
                        },
                      ])
                    }
                    className="h-9 px-3 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-500 text-white text-[11px] font-black flex items-center gap-1 shadow-sm active:scale-95 transition cursor-pointer shrink-0"
                  >
                    <Plus size={14} /> Add Channel
                  </button>
                </div>

                {fjcDraft.length === 0 ? (
                  <div className="rounded-2xl bg-slate-50 border border-dashed border-indigo-200 p-4 text-center space-y-1">
                    <p className="text-[12px] font-black text-slate-700">কোনো Force-Join চ্যানেল যোগ করা হয়নি</p>
                    <p className="text-[10.5px] font-semibold text-slate-500">
                      ওপরের <b>+ Add Channel</b> বাটনে ক্লিক করে ২টা, ৩টা বা যত খুশি চ্যানেল যোগ করুন।
                    </p>
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {fjcDraft.map((ch, idx) => (
                      <div
                        key={ch.id || idx}
                        className="rounded-2xl bg-slate-50 border border-indigo-100 p-3 space-y-2"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[10.5px] font-black text-indigo-700 uppercase">
                            Channel #{idx + 1}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              setFjcDraft((prev) => prev.filter((_, i) => i !== idx))
                            }
                            className="w-7 h-7 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center cursor-pointer"
                            aria-label="Remove channel"
                          >
                            <Trash2 size={12} />
                          </button>
                        </div>
                        <input
                          type="text"
                          value={ch.title || ''}
                          onChange={(e) =>
                            setFjcDraft((prev) =>
                              prev.map((item, i) => (i === idx ? { ...item, title: e.target.value } : item))
                            )
                          }
                          placeholder="চ্যানেলের নাম (যেমন: Official Update Channel)"
                          className="w-full h-9 px-3 rounded-xl bg-white border border-indigo-200 text-[12px] font-bold text-slate-900 focus:outline-none focus:border-indigo-500"
                        />
                        <input
                          type="text"
                          value={ch.url || ''}
                          onChange={(e) =>
                            setFjcDraft((prev) =>
                              prev.map((item, i) => (i === idx ? { ...item, url: e.target.value } : item))
                            )
                          }
                          placeholder="চ্যানেল লিংক (যেমন: https://t.me/YourChannel)"
                          className="w-full h-9 px-3 rounded-xl bg-white border border-indigo-200 text-[12px] font-bold text-slate-900 focus:outline-none focus:border-indigo-500"
                        />
                        <input
                          type="text"
                          value={ch.chatId || ''}
                          onChange={(e) =>
                            setFjcDraft((prev) =>
                              prev.map((item, i) => (i === idx ? { ...item, chatId: e.target.value } : item))
                            )
                          }
                          placeholder="প্রাইভেট চ্যানেল হলে Chat ID (-100...) | পাবলিক হলে খালি রাখুন"
                          className="w-full h-9 px-3 rounded-xl bg-white border border-slate-200 text-[11px] font-mono font-bold text-slate-700 focus:outline-none focus:border-indigo-500"
                        />
                      </div>
                    ))}
                  </div>
                )}

                <button
                  type="button"
                  disabled={savingFjc}
                  onClick={async () => {
                    setSavingFjc(true);
                    try {
                      await onSaveForceJoinChannels?.(fjcDraft);
                      showAdminToast('success', '✅ Force-Join চ্যানেলগুলো সফলভাবে সেভ হয়েছে!');
                    } catch (err) {
                      showAdminToast('error', `❌ ${err?.message || 'সেভ করতে সমস্যা হয়েছে!'}`);
                    } finally {
                      setSavingFjc(false);
                    }
                  }}
                  className="w-full h-10 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-500 text-white text-[12px] font-black flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
                >
                  <Save size={13} />
                  <span>{savingFjc ? 'Saving...' : 'Save Force-Join Channels'}</span>
                </button>
                <p className="text-[10.5px] font-semibold text-amber-700 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2 leading-relaxed">
                  ⚠️ গুরুত্বপূর্ণ: বটকে অবশ্যই প্রতিটি Force-Join চ্যানেলের <b>Admin</b> বানিয়ে রাখবেন, নাহলে Telegram মেম্বারশিপ ভেরিফাই করতে পারবে না।
                </p>
              </div>

              {/* ADMIN 2FA TELEGRAM OTP SECURITY CARD */}
              <div className="rounded-[22px] bg-white border border-emerald-200/80 p-4 shadow-xs space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <h3 className="text-[14px] font-black text-slate-900">
                      🔐 Admin Login 6-Digit OTP (2FA)
                    </h3>
                    <p className="text-[10.5px] font-semibold text-slate-500">
                      অ্যাডমিন লগইন করলে শুধুমাত্র এই Telegram ID-তে ৬ ডিজিটের কোড যাবে
                    </p>
                  </div>
                  <span className="px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[9.5px] font-black">
                    ACTIVE
                  </span>
                </div>
                <div>
                  <label className="block text-[10.5px] font-extrabold text-slate-500 uppercase mb-1">
                    Admin OTP Telegram User ID
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={otpTgDraft}
                    onChange={(e) => setOtpTgDraft(e.target.value.replace(/\D/g, ''))}
                    placeholder="যেমন: 8799135330"
                    className="w-full h-10 px-3 rounded-xl bg-slate-50 border border-emerald-200 text-[13px] font-mono font-black text-slate-900 focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <button
                  type="button"
                  disabled={savingOtpTg}
                  onClick={async () => {
                    if (!/^\d{5,15}$/.test(otpTgDraft.trim())) {
                      showAdminToast('error', 'সঠিক সংখ্যার Telegram ID দিন!');
                      return;
                    }
                    setSavingOtpTg(true);
                    try {
                      await onSaveAdminOtpTgId?.(otpTgDraft.trim());
                      showAdminToast('success', '✅ Admin OTP Telegram ID আপডেট হয়েছে!');
                    } catch (err) {
                      showAdminToast('error', `❌ ${err?.message || 'আপডেট ব্যর্থ হয়েছে!'}`);
                    } finally {
                      setSavingOtpTg(false);
                    }
                  }}
                  className="w-full h-10 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-500 text-white text-[12px] font-black flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
                >
                  <ShieldCheck size={14} />
                  <span>{savingOtpTg ? 'Saving...' : 'Save Admin OTP Telegram ID'}</span>
                </button>
              </div>

              <div className="rounded-[20px] bg-white border border-indigo-100 p-4 space-y-3">
                <p className="text-[12px] font-black text-indigo-700 uppercase flex items-center gap-1.5">
                  <Send size={13} /> Private Telegram Channels Setup
                </p>
                <div className="space-y-2">
                  <div>
                    <label className="block text-[10.5px] font-extrabold text-slate-500 uppercase mb-1">
                      1. Order Request Private Channel ID
                    </label>
                    <input
                      type="text"
                      value={orderChDraft}
                      onChange={(e) => setOrderChDraft(e.target.value)}
                      placeholder="-100xxxxxxxxxx (বা চ্যানেলে /setorderchannel লিখুন)"
                      className="w-full h-10 px-3 rounded-xl bg-slate-50 border border-indigo-200 text-[12px] font-bold text-slate-900 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[10.5px] font-extrabold text-slate-500 uppercase mb-1">
                      2. Deposit Request Private Channel ID
                    </label>
                    <input
                      type="text"
                      value={depositChDraft}
                      onChange={(e) => setDepositChDraft(e.target.value)}
                      placeholder="-100xxxxxxxxxx (বা চ্যানেলে /setdepositchannel লিখুন)"
                      className="w-full h-10 px-3 rounded-xl bg-slate-50 border border-indigo-200 text-[12px] font-bold text-slate-900 focus:outline-none"
                    />
                  </div>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    await onSaveChannels({ orderChannelId: orderChDraft, depositChannelId: depositChDraft });
                    setChannelSaved(true);
                    setTimeout(() => setChannelSaved(false), 2000);
                  }}
                  className="w-full h-10 rounded-xl bg-indigo-600 text-white text-[12px] font-black flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Save size={13} /> {channelSaved ? 'Saved ✓' : 'Save Private Channels'}
                </button>
                <p className="text-[10.5px] font-semibold text-slate-500 leading-relaxed">
                  টিপস: আপনার ২টা প্রাইভেট চ্যানেলে <b>@RounukSmmPanel_Bot</b>-কে Admin বানিয়ে অর্ডার চ্যানেলে <code>/setorderchannel</code> এবং ডিপোজিট চ্যানেলে <code>/setdepositchannel</code> পাঠালেই অটো লিংক হয়ে যাবে!
                </p>
              </div>

              {/* Telegram Channel Live Preview Cards */}
              <div className="space-y-2.5">
                {orders.slice(0, 5).map((ord) => (
                  <div
                    key={ord.id}
                    className="rounded-[20px] bg-[#0F172A] text-slate-100 p-4 border border-cyan-500/30 shadow-lg font-mono text-[11.5px] space-y-1.5"
                  >
                    <div className="flex items-center justify-between text-cyan-300 font-bold border-b border-white/10 pb-1.5">
                      <span>📢 Order Channel ({orderChDraft || 'Not linked'})</span>
                      <span className="text-[10px] text-emerald-400">{ord.status}</span>
                    </div>
                    <p className="font-sans font-black text-white text-[13px]">
                      🛒 NEW ORDER — {BRAND_NAME}
                    </p>
                    <p>🆔 Order ID: <span className="text-cyan-300">{ord.id}</span></p>
                    <p>👤 User: {ord.userName} ({ord.userId})</p>
                    <p>⚡ Service: #{ord.serviceId} — {ord.serviceName}</p>
                    <p className="truncate">🔗 Link: <span className="text-sky-300">{ord.link}</span></p>
                    <p>📦 Qty: <span className="text-amber-300">{ord.quantity}</span> • 💰 ৳{Number(ord.chargeBdt).toFixed(2)}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </main>

        {/* ==================== ADMIN BOTTOM NAV ==================== */}
        <nav className="fixed bottom-2.5 left-1/2 -translate-x-1/2 z-40 w-[calc(100%-18px)] max-w-[412px]">
          <div className="h-[62px] px-1.5 rounded-[24px] bg-[#0F172A] border border-cyan-400/25 shadow-2xl grid grid-cols-6 items-center">
            {[
              { id: 'overview', label: 'HOME', icon: LayoutDashboard },
              { id: 'services', label: 'SMM', icon: Layers },
              { id: 'premium', label: 'PREMIUM', icon: Crown },
              { id: 'deposits', label: 'FUNDS', icon: Wallet, badge: pendingDeposits.length },
              { id: 'orders', label: 'ORDERS', icon: ShoppingBag, badge: pendingOrders.length },
              { id: 'channel', label: 'BOT', icon: Radio },
            ].map((item) => {
              const Icon = item.icon;
              const isAct = adminTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setAdminTab(item.id)}
                  className={`relative flex flex-col items-center justify-center gap-1 py-1.5 rounded-2xl transition cursor-pointer ${
                    isAct ? 'text-cyan-300' : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Icon size={18} strokeWidth={isAct ? 2.6 : 2} />
                  <span className="text-[8.5px] font-black tracking-wider">{item.label}</span>
                  {item.badge > 0 && (
                    <span className="absolute top-0.5 right-3 min-w-[16px] h-4 px-1 rounded-full bg-rose-500 text-white text-[9px] font-black flex items-center justify-center">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </nav>

        {/* ==================== ADD / EDIT CATEGORY MODAL ==================== */}
        {catModal && (
          <ModalPortal onClose={() => setCatModal(null)}>
            <form
              onSubmit={handleSaveCategory}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-[360px] rounded-[24px] bg-white p-5 shadow-2xl space-y-3 max-h-[85dvh] overflow-y-auto"
            >
              <div className="flex items-center justify-between">
                <h4 className="text-[15px] font-black text-slate-900">
                  {catModal.mode === 'add' ? 'Add New Category' : 'Edit Category'}
                </h4>
                <button type="button" onClick={() => setCatModal(null)} className="cursor-pointer">
                  <X size={16} />
                </button>
              </div>
              <div>
                <label className="block text-[10.5px] font-extrabold text-slate-500 uppercase mb-1">
                  Platform
                </label>
                <select
                  value={catModal.data.platform}
                  onChange={(e) =>
                    setCatModal({ ...catModal, data: { ...catModal.data, platform: e.target.value } })
                  }
                  className="w-full h-10 px-3 rounded-xl bg-slate-50 border border-indigo-200 text-[12.5px] font-bold"
                >
                  {platformList.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[10.5px] font-extrabold text-slate-500 uppercase mb-1">
                  Category Name *
                </label>
                <input
                  type="text"
                  required
                  value={catModal.data.name}
                  onChange={(e) =>
                    setCatModal({ ...catModal, data: { ...catModal.data, name: e.target.value } })
                  }
                  placeholder="e.g. Facebook Followers [ Fast ]"
                  className="w-full h-10 px-3 rounded-xl bg-slate-50 border border-indigo-200 text-[12.5px] font-bold"
                />
              </div>
              <div className="flex items-center gap-4 text-[12px] font-bold text-slate-700 pt-1">
                <label className="flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(catModal.data.isNew)}
                    onChange={(e) =>
                      setCatModal({ ...catModal, data: { ...catModal.data, isNew: e.target.checked } })
                    }
                  />
                  NEW Badge
                </label>
                <label className="flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(catModal.data.isPremium)}
                    onChange={(e) =>
                      setCatModal({ ...catModal, data: { ...catModal.data, isPremium: e.target.checked } })
                    }
                  />
                  Show in Premium
                </label>
              </div>
              <button
                type="submit"
                className="w-full h-11 rounded-xl bg-indigo-600 text-white text-[13px] font-black cursor-pointer"
              >
                Save Category
              </button>
            </form>
          </ModalPortal>
        )}

        {/* ==================== ADD / EDIT SERVICE MODAL ==================== */}
        {srvModal && (
          <ModalPortal onClose={() => setSrvModal(null)}>
            <form
              onSubmit={handleSaveService}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-[360px] rounded-[24px] bg-white p-5 shadow-2xl space-y-2.5 max-h-[85dvh] overflow-y-auto"
            >
              <div className="flex items-center justify-between">
                <h4 className="text-[15px] font-black text-slate-900">
                  {srvModal.mode === 'add' ? 'Add New Service' : 'Edit Service'}
                </h4>
                <button type="button" onClick={() => setSrvModal(null)} className="cursor-pointer">
                  <X size={16} />
                </button>
              </div>
              {srvModal.mode === 'add' && platformCategories.length > 0 && (
                <div>
                  <label className="block text-[10px] font-extrabold text-slate-500 uppercase mb-1">
                    Select Category *
                  </label>
                  <select
                    value={srvModal.categoryId}
                    onChange={(e) => setSrvModal({ ...srvModal, categoryId: e.target.value })}
                    className="w-full h-10 px-3 rounded-xl bg-slate-50 border border-indigo-200 text-[12px] font-bold"
                  >
                    {platformCategories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] font-extrabold text-slate-500 uppercase mb-1">
                    Service ID
                  </label>
                  <input
                    type="number"
                    required
                    value={srvModal.data.id}
                    onChange={(e) =>
                      setSrvModal({ ...srvModal, data: { ...srvModal.data, id: e.target.value } })
                    }
                    className="w-full h-10 px-3 rounded-xl bg-slate-50 border border-indigo-200 text-[12px] font-bold"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-extrabold text-slate-500 uppercase mb-1">
                    Rate / 1000 (৳)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={srvModal.data.rateBdt}
                    onChange={(e) =>
                      setSrvModal({ ...srvModal, data: { ...srvModal.data, rateBdt: e.target.value } })
                    }
                    className="w-full h-10 px-3 rounded-xl bg-slate-50 border border-indigo-200 text-[12px] font-bold"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[10px] font-extrabold text-slate-500 uppercase mb-1">
                  Service Name *
                </label>
                <input
                  type="text"
                  required
                  value={srvModal.data.name}
                  onChange={(e) =>
                    setSrvModal({ ...srvModal, data: { ...srvModal.data, name: e.target.value } })
                  }
                  placeholder="e.g. Facebook Followers | Max 100K | Fast"
                  className="w-full h-10 px-3 rounded-xl bg-slate-50 border border-indigo-200 text-[12px] font-bold"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] font-extrabold text-slate-500 uppercase mb-1">
                    Min Qty
                  </label>
                  <input
                    type="number"
                    value={srvModal.data.min}
                    onChange={(e) =>
                      setSrvModal({ ...srvModal, data: { ...srvModal.data, min: e.target.value } })
                    }
                    className="w-full h-10 px-3 rounded-xl bg-slate-50 border border-indigo-200 text-[12px] font-bold"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-extrabold text-slate-500 uppercase mb-1">
                    Max Qty
                  </label>
                  <input
                    type="number"
                    value={srvModal.data.max}
                    onChange={(e) =>
                      setSrvModal({ ...srvModal, data: { ...srvModal.data, max: e.target.value } })
                    }
                    className="w-full h-10 px-3 rounded-xl bg-slate-50 border border-indigo-200 text-[12px] font-bold"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[10px] font-extrabold text-slate-500 uppercase mb-1">
                  Average Time
                </label>
                <input
                  type="text"
                  value={srvModal.data.avgTime}
                  onChange={(e) =>
                    setSrvModal({ ...srvModal, data: { ...srvModal.data, avgTime: e.target.value } })
                  }
                  placeholder="Instant ⚡ or 5 মিনিট"
                  className="w-full h-10 px-3 rounded-xl bg-slate-50 border border-indigo-200 text-[12px] font-bold"
                />
              </div>
              <button
                type="submit"
                className="w-full h-11 rounded-xl bg-indigo-600 text-white text-[13px] font-black cursor-pointer mt-1"
              >
                Save Service
              </button>
            </form>
          </ModalPortal>
        )}

        {/* ==================== ADD / EDIT PREMIUM PRODUCT MODAL ==================== */}
        {premModal && (
          <ModalPortal onClose={() => setPremModal(null)}>
            <form
              onSubmit={handleSavePremiumProduct}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-[375px] rounded-[24px] bg-white p-5 shadow-2xl space-y-3 max-h-[85dvh] overflow-y-auto"
            >
              <div className="flex items-center justify-between">
                <h4 className="text-[15px] font-black text-slate-900 flex items-center gap-1.5">
                  <Crown size={16} className="text-amber-500" />
                  {premModal.mode === 'add' ? 'Add Premium Service' : 'Edit Premium Service'}
                </h4>
                <button type="button" onClick={() => setPremModal(null)} className="cursor-pointer">
                  <X size={16} />
                </button>
              </div>

              <div className="flex items-center gap-2.5">
                <div className="w-11 h-11 rounded-2xl bg-indigo-50 flex items-center justify-center shrink-0">
                  <PlatformBadgeIcon platform={premModal.data.platform} size={28} />
                </div>
                <div className="flex-1">
                  <label className="block text-[10px] font-extrabold text-slate-500 uppercase mb-1">
                    Platform Logo
                  </label>
                  <select
                    value={premModal.data.platform}
                    onChange={(e) =>
                      setPremModal({ ...premModal, data: { ...premModal.data, platform: e.target.value } })
                    }
                    className="w-full h-10 px-3 rounded-xl bg-slate-50 border border-indigo-200 text-[12px] font-bold"
                  >
                    {PREMIUM_PLATFORMS.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-extrabold text-slate-500 uppercase mb-1">
                  Title *
                </label>
                <input
                  type="text"
                  required
                  value={premModal.data.title}
                  onChange={(e) =>
                    setPremModal({ ...premModal, data: { ...premModal.data, title: e.target.value } })
                  }
                  placeholder="e.g. YouTube Premium / Telegram Premium"
                  className="w-full h-10 px-3 rounded-xl bg-slate-50 border border-indigo-200 text-[12.5px] font-bold"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] font-extrabold text-slate-500 uppercase mb-1">
                    Subtitle
                  </label>
                  <input
                    type="text"
                    value={premModal.data.subtitle || ''}
                    onChange={(e) =>
                      setPremModal({ ...premModal, data: { ...premModal.data, subtitle: e.target.value } })
                    }
                    placeholder="Ad-Free • Instant"
                    className="w-full h-10 px-3 rounded-xl bg-slate-50 border border-indigo-200 text-[11.5px] font-bold"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-extrabold text-slate-500 uppercase mb-1">
                    Badge
                  </label>
                  <input
                    type="text"
                    value={premModal.data.badge || ''}
                    onChange={(e) =>
                      setPremModal({ ...premModal, data: { ...premModal.data, badge: e.target.value } })
                    }
                    placeholder="Popular / Hot"
                    className="w-full h-10 px-3 rounded-xl bg-slate-50 border border-indigo-200 text-[11.5px] font-bold"
                  />
                </div>
              </div>

              {/* Dynamic Duration Plans */}
              <div className="space-y-2 pt-1">
                <div className="flex items-center justify-between">
                  <label className="text-[10.5px] font-extrabold text-slate-600 uppercase">
                    Duration Packages & Price (৳)
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      setPremModal({
                        ...premModal,
                        data: {
                          ...premModal.data,
                          plans: [
                            ...(premModal.data.plans || []),
                            { id: `plan-${Date.now()}`, label: '1 Month', priceBdt: 100 },
                          ],
                        },
                      })
                    }
                    className="px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-700 text-[10.5px] font-black flex items-center gap-1 cursor-pointer"
                  >
                    <Plus size={12} /> Add Plan
                  </button>
                </div>

                {(premModal.data.plans || []).map((pl, idx) => (
                  <div key={pl.id || idx} className="flex items-center gap-1.5">
                    <input
                      type="text"
                      required
                      value={pl.label}
                      onChange={(e) => {
                        const next = premModal.data.plans.map((x, i) =>
                          i === idx ? { ...x, label: e.target.value } : x
                        );
                        setPremModal({ ...premModal, data: { ...premModal.data, plans: next } });
                      }}
                      placeholder="e.g. 1 Month"
                      className="flex-1 h-9 px-2.5 rounded-xl bg-slate-50 border border-indigo-200 text-[12px] font-bold"
                    />
                    <input
                      type="number"
                      required
                      min="1"
                      step="0.01"
                      value={pl.priceBdt}
                      onChange={(e) => {
                        const next = premModal.data.plans.map((x, i) =>
                          i === idx ? { ...x, priceBdt: parseFloat(e.target.value) || 0 } : x
                        );
                        setPremModal({ ...premModal, data: { ...premModal.data, plans: next } });
                      }}
                      placeholder="৳ Price"
                      className="w-24 h-9 px-2.5 rounded-xl bg-slate-50 border border-indigo-200 text-[12px] font-bold"
                    />
                    {premModal.data.plans.length > 1 && (
                      <button
                        type="button"
                        onClick={() => {
                          const next = premModal.data.plans.filter((_, i) => i !== idx);
                          setPremModal({ ...premModal, data: { ...premModal.data, plans: next } });
                        }}
                        className="w-8 h-9 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center cursor-pointer shrink-0"
                      >
                        <Trash2 size={13} />
                      </button>
                    )}
                  </div>
                ))}
              </div>

              <button
                type="submit"
                className="w-full h-11 rounded-xl bg-indigo-600 text-white text-[13px] font-black cursor-pointer mt-1"
              >
                Save Premium Service
              </button>
            </form>
          </ModalPortal>
        )}

        {/* ==================== DELIVER PREMIUM CREDENTIALS MODAL ==================== */}
        {deliverModal && (
          <ModalPortal onClose={() => setDeliverModal(null)}>
            <form
              onSubmit={handleSubmitDeliver}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-[370px] rounded-[24px] bg-white p-5 shadow-2xl space-y-3 max-h-[85dvh] overflow-y-auto"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-[15px] font-black text-slate-900 flex items-center gap-1.5">
                    <KeyRound size={16} className="text-indigo-600" />
                    Deliver Account Details
                  </h4>
                  <p className="text-[11px] font-bold text-slate-500">
                    {deliverModal.order.id} · {deliverModal.order.productTitle || deliverModal.order.serviceName}
                  </p>
                </div>
                <button type="button" onClick={() => setDeliverModal(null)} className="cursor-pointer">
                  <X size={16} />
                </button>
              </div>

              <div>
                <label className="block text-[10.5px] font-extrabold text-slate-500 uppercase mb-1">
                  Username / Email *
                </label>
                <input
                  type="text"
                  required
                  value={deliverModal.username}
                  onChange={(e) => setDeliverModal({ ...deliverModal, username: e.target.value })}
                  placeholder="account@gmail.com"
                  className="w-full h-10 px-3 rounded-xl bg-slate-50 border border-indigo-200 text-[12.5px] font-bold"
                />
              </div>

              <div>
                <label className="block text-[10.5px] font-extrabold text-slate-500 uppercase mb-1">
                  Password *
                </label>
                <input
                  type="text"
                  required
                  value={deliverModal.password}
                  onChange={(e) => setDeliverModal({ ...deliverModal, password: e.target.value })}
                  placeholder="Enter password..."
                  className="w-full h-10 px-3 rounded-xl bg-slate-50 border border-indigo-200 text-[12.5px] font-bold"
                />
              </div>

              <div>
                <label className="block text-[10.5px] font-extrabold text-slate-500 uppercase mb-1">
                  Login OTP (Optional — চাইলে সাথেই দিতে পারবেন)
                </label>
                <input
                  type="text"
                  value={deliverModal.otp}
                  onChange={(e) => setDeliverModal({ ...deliverModal, otp: e.target.value })}
                  placeholder="e.g. 482910 (না থাকলে ফাঁকা রাখুন)"
                  className="w-full h-10 px-3 rounded-xl bg-emerald-50/50 border border-emerald-200 text-[12.5px] font-bold"
                />
              </div>

              <div>
                <label className="block text-[10.5px] font-extrabold text-slate-500 uppercase mb-1">
                  Extra Note (Optional)
                </label>
                <input
                  type="text"
                  value={deliverModal.note}
                  onChange={(e) => setDeliverModal({ ...deliverModal, note: e.target.value })}
                  placeholder="Profile name / PIN / instructions..."
                  className="w-full h-10 px-3 rounded-xl bg-slate-50 border border-indigo-200 text-[12px] font-bold"
                />
              </div>

              <button
                type="submit"
                disabled={deliverModal.saving}
                className="w-full h-11 rounded-xl bg-indigo-600 text-white text-[13px] font-black flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
              >
                <Send size={14} />
                <span>{deliverModal.saving ? 'Sending...' : 'Send Credentials to User'}</span>
              </button>
            </form>
          </ModalPortal>
        )}

        {/* ==================== SET & SEND OTP ONLY MODAL ==================== */}
        {otpModal && (
          <ModalPortal onClose={() => setOtpModal(null)}>
            <form
              onSubmit={handleSubmitOtp}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-[350px] rounded-[24px] bg-white p-5 shadow-2xl space-y-3 max-h-[85dvh] overflow-y-auto"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-[15px] font-black text-slate-900 flex items-center gap-1.5">
                    <Lock size={16} className="text-emerald-600" />
                    Send Login OTP
                  </h4>
                  <p className="text-[11px] font-bold text-emerald-700">
                    {otpModal.order.productTitle || otpModal.order.serviceName} Login OTP
                  </p>
                </div>
                <button type="button" onClick={() => setOtpModal(null)} className="cursor-pointer">
                  <X size={16} />
                </button>
              </div>

              <p className="text-[11.5px] font-semibold text-slate-500">
                OTP লিখে Send করলে বট সরাসরি ইউজারকে শুধু <b>{otpModal.order.productTitle || otpModal.order.serviceName} Login OTP</b> নোটিফিকেশন পাঠাবে।
              </p>

              <div>
                <label className="block text-[10.5px] font-extrabold text-slate-500 uppercase mb-1">
                  OTP Code *
                </label>
                <input
                  type="text"
                  required
                  autoFocus
                  value={otpModal.otp}
                  onChange={(e) => setOtpModal({ ...otpModal, otp: e.target.value })}
                  placeholder="e.g. 582914"
                  className="w-full h-11 px-3.5 rounded-xl bg-emerald-50/60 border-2 border-emerald-300 focus:border-emerald-500 focus:outline-none text-[16px] font-black tracking-widest text-slate-900"
                />
              </div>

              <button
                type="submit"
                disabled={otpModal.saving}
                className="w-full h-11 rounded-xl bg-emerald-600 text-white text-[13px] font-black flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
              >
                <Send size={14} />
                <span>{otpModal.saving ? 'Sending OTP...' : 'Send OTP to User'}</span>
              </button>
            </form>
          </ModalPortal>
        )}

        {/* ==================== CREATE CUSTOM PLATFORM MODAL ==================== */}
        {customPlatModal && (
          <ModalPortal onClose={() => setCustomPlatModal(null)}>
            <form
              onSubmit={handleSaveCustomPlatform}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-[360px] rounded-[24px] bg-white p-5 shadow-2xl space-y-3 max-h-[85dvh] overflow-y-auto"
            >
              <div className="flex items-center justify-between">
                <h4 className="text-[15px] font-black text-slate-900">Create New Platform</h4>
                <button type="button" onClick={() => setCustomPlatModal(null)} className="cursor-pointer">
                  <X size={16} />
                </button>
              </div>
              <div>
                <label className="block text-[10.5px] font-extrabold text-slate-500 uppercase mb-1">
                  Platform Name *
                </label>
                <input
                  type="text"
                  required
                  value={customPlatModal.name}
                  onChange={(e) => setCustomPlatModal({ ...customPlatModal, name: e.target.value })}
                  placeholder="e.g. Snapchat, Threads, PUBG, Twitch"
                  className="w-full h-10 px-3 rounded-xl bg-slate-50 border border-indigo-200 text-[12.5px] font-bold"
                />
              </div>
              <div className="space-y-2">
                <label className="block text-[10.5px] font-extrabold text-slate-500 uppercase">
                  Platform Logo (Upload বা URL)
                </label>
                <div className="flex items-center gap-2">
                  <label className="h-10 px-3 rounded-xl bg-indigo-50 text-indigo-700 border border-indigo-200 text-[11px] font-black flex items-center gap-1 cursor-pointer shrink-0">
                    <ImageIcon size={13} /> Upload
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        const reader = new FileReader();
                        reader.onload = () =>
                          setCustomPlatModal((prev) => ({ ...prev, logoUrl: String(reader.result || '') }));
                        reader.readAsDataURL(file);
                      }}
                      className="hidden"
                    />
                  </label>
                  <input
                    type="text"
                    value={customPlatModal.logoUrl?.startsWith('data:') ? '' : (customPlatModal.logoUrl || '')}
                    onChange={(e) => setCustomPlatModal({ ...customPlatModal, logoUrl: e.target.value })}
                    placeholder="অথবা Logo URL..."
                    className="flex-1 h-10 px-3 rounded-xl bg-slate-50 border border-indigo-200 text-[11.5px] font-semibold min-w-0"
                  />
                </div>
                {customPlatModal.logoUrl && (
                  <div className="flex items-center gap-2.5 p-2 rounded-xl bg-indigo-50/60 border border-indigo-100">
                    <img
                      src={customPlatModal.logoUrl}
                      alt="Logo preview"
                      className="w-10 h-10 rounded-xl object-contain bg-white p-1"
                    />
                    <span className="text-[11px] font-bold text-indigo-700">Logo Ready ✓</span>
                  </div>
                )}
              </div>
              <button
                type="submit"
                disabled={savingItem}
                className="w-full h-11 rounded-xl bg-indigo-600 text-white text-[13px] font-black cursor-pointer disabled:opacity-60"
              >
                {savingItem ? 'Creating...' : 'Create Platform'}
              </button>
            </form>
          </ModalPortal>
        )}
      </div>
    </div>
  );
}
