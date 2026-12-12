import React, { useState, useMemo, useEffect, useRef } from 'react';
import {
  Bell,
  ChevronDown,
  ChevronUp,
  Search,
  ShoppingCart,
  Tag,
  ArrowLeftRight,
  Clock,
  CheckCircle2,
  Heart,
  FileText,
  Crown,
  Home,
  Wallet,
  Settings,
  Zap,
  X,
  Sparkles,
  Check,
  Loader2,
  ShieldCheck,
} from 'lucide-react';
import {
  BRAND_NAME,
  CURRENCIES,
  PLATFORMS,
  INITIAL_CATEGORIES,
  INITIAL_PREMIUM_PRODUCTS,
  INITIAL_PAYMENT_METHODS,
  INITIAL_ORDERS,
  INITIAL_DEPOSITS,
  DEVELOPER_NAME,
} from './data/smmData';
import FloatingLeaves from './components/FloatingLeaves';
import { PlatformBadgeIcon, RonukHeroBanner } from './components/PlatformIcons';
import {
  OrdersPage,
  PremiumPage,
  FundsPage,
  SettingsPage,
} from './components/UserPages';
import AdminPanel from './components/AdminPanel';
import ModalPortal from './components/ModalPortal';

const ADMIN_SECRET_PATH = '/rnk-admin-vault-99x';

function resolveTelegramUser() {
  try {
    const tg = window?.Telegram?.WebApp;
    if (tg) {
      tg.ready?.();
      tg.expand?.();
      const u = tg.initDataUnsafe?.user;
      if (u && u.id) {
        return {
          id: String(u.id),
          name: [u.first_name, u.last_name].filter(Boolean).join(' ') || 'User',
          username: u.username || '',
          photoUrl: u.photo_url || '',
        };
      }
    }
  } catch (_) {}
  return { id: '8799135330', name: DEVELOPER_NAME, username: 'DevByMaruf' };
}

async function apiJson(url, options = {}) {
  const res = await fetch(url, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
  return data;
}

export default function App() {
  const tgUser = useMemo(() => resolveTelegramUser(), []);
  const isSecretAdminRoute = useMemo(() => {
    try {
      return window.location.pathname.replace(/\/+$/, '') === ADMIN_SECRET_PATH;
    } catch (_) {
      return false;
    }
  }, []);
  const [adminToken, setAdminToken] = useState(() => {
    try {
      return localStorage.getItem('rnk_admin_token') || '';
    } catch (_) {
      return '';
    }
  });
  const [loginUser, setLoginUser] = useState('');
  const [loginPass, setLoginPass] = useState('');
  const [loginErr, setLoginErr] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);

  const [activeTab, setActiveTab] = useState('home');
  const [selectedCurrency, setSelectedCurrency] = useState(CURRENCIES[0]);
  const [showCurrencyMenu, setShowCurrencyMenu] = useState(false);

  // Live Backend-Synced State (Supabase via Express API + safe initial fallback)
  const [categories, setCategories] = useState(INITIAL_CATEGORIES);
  const [customPlatforms, setCustomPlatforms] = useState([]);
  const [hiddenPlatforms, setHiddenPlatforms] = useState([]);
  const [showCustomPlatforms, setShowCustomPlatforms] = useState(false);
  const [premiumProducts, setPremiumProducts] = useState(INITIAL_PREMIUM_PRODUCTS);
  const [orders, setOrders] = useState(INITIAL_ORDERS);
  const [deposits, setDeposits] = useState(INITIAL_DEPOSITS);
  const [adminOrders, setAdminOrders] = useState(INITIAL_ORDERS);
  const [adminDeposits, setAdminDeposits] = useState(INITIAL_DEPOSITS);
  const [paymentMethods, setPaymentMethods] = useState(INITIAL_PAYMENT_METHODS);
  const [balanceBdt, setBalanceBdt] = useState(0);
  const [totalDepositBdt, setTotalDepositBdt] = useState(0);
  const [totalSpentBdt, setTotalSpentBdt] = useState(0);
  const [orderChannelId, setOrderChannelId] = useState('');
  const [depositChannelId, setDepositChannelId] = useState('');
  const [leaderboard, setLeaderboard] = useState([]);
  const [botStats, setBotStats] = useState(null);
  const [referralData, setReferralData] = useState(null);
  const [totalUsers, setTotalUsers] = useState(0);
  const [supabaseReady, setSupabaseReady] = useState(true);
  const [supabaseError, setSupabaseError] = useState('');
  const [isBanned, setIsBanned] = useState(false);
  const [initialLoading, setInitialLoading] = useState(!isSecretAdminRoute);
  const [loadingStage, setLoadingStage] = useState('সার্ভার ও ওয়ালেট সিঙ্ক হচ্ছে...');
  const [forceJoin, setForceJoin] = useState({ required: false, allJoined: true, channels: [] });
  const [verifyingForceJoin, setVerifyingForceJoin] = useState(false);
  const [forceJoinErr, setForceJoinErr] = useState('');
  const [forceJoinChannels, setForceJoinChannels] = useState([]);
  const [adminOtpTelegramId, setAdminOtpTelegramId] = useState('8799135330');
  const [smmProvider, setSmmProvider] = useState(null);
  const [otpStep, setOtpStep] = useState(null); // null | { challengeId, maskedTgId }
  const [otpCode, setOtpCode] = useState('');
  const [cryptoRates, setCryptoRates] = useState({ usdtRateBdt: 125, gramRateBdt: 2.5, trustpayEnabled: false });

  const adminHeaders = () => (adminToken ? { Authorization: `Bearer ${adminToken}` } : {});

  const loadBootstrap = async () => {
    const startedAt = Date.now();
    try {
      setLoadingStage('চ্যানেল মেম্বারশিপ ও ওয়ালেট যাচাই হচ্ছে...');
      const urlParams = new URLSearchParams(window.location.search || '');
      const tgStartParam = window?.Telegram?.WebApp?.initDataUnsafe?.start_param || '';
      const refParam = tgStartParam || urlParams.get('ref') || urlParams.get('startapp') || '';
      const qs = new URLSearchParams({
        userId: tgUser.id,
        name: tgUser.name,
        username: tgUser.username,
        ...(tgUser.photoUrl ? { photoUrl: tgUser.photoUrl } : {}),
        ...(refParam ? { ref: refParam } : {}),
      }).toString();
      const data = await apiJson(`/api/bootstrap?${qs}`);
      if (data?.success) {
        if (Array.isArray(data.categories) && data.categories.length > 0) {
          setCategories(data.categories);
          setSelectedCategoryId((prevId) => {
            const exists = data.categories.some((c) => c.id === prevId);
            return exists ? prevId : data.categories[0].id;
          });
          setSelectedServiceId((prevSrvId) => {
            const firstCat = data.categories[0];
            const exists = data.categories.some((c) => (c.services || []).some((s) => s.id === prevSrvId));
            return exists ? prevSrvId : (firstCat?.services?.[0]?.id || null);
          });
        }
        if (Array.isArray(data.customPlatforms)) setCustomPlatforms(data.customPlatforms);
        if (Array.isArray(data.hiddenPlatforms)) setHiddenPlatforms(data.hiddenPlatforms);
        if (Array.isArray(data.premiumProducts)) setPremiumProducts(data.premiumProducts);
        if (Array.isArray(data.orders)) setOrders(data.orders);
        if (Array.isArray(data.deposits)) setDeposits(data.deposits);
        if (Array.isArray(data.paymentMethods) && data.paymentMethods.length > 0) setPaymentMethods(data.paymentMethods);
        if (data.user) {
          setBalanceBdt(Number(data.user.balanceBdt || 0));
          setTotalDepositBdt(Number(data.user.totalDepositBdt || 0));
          setTotalSpentBdt(Number(data.user.totalSpentBdt || 0));
          setIsBanned(Boolean(data.user.banned));
        }
        if (Array.isArray(data.leaderboard)) setLeaderboard(data.leaderboard);
        if (data.botStats) setBotStats(data.botStats);
        if (data.referralData) setReferralData(data.referralData);
        if (data.cryptoRates) setCryptoRates(data.cryptoRates);
        if (data.forceJoin) setForceJoin(data.forceJoin);
      }
    } catch (_) {
      // Offline preview fallback keeps starter UI working
    } finally {
      const elapsed = Date.now() - startedAt;
      const waitMs = Math.max(0, 750 - elapsed);
      if (waitMs > 0) {
        await new Promise((r) => setTimeout(r, waitMs));
      }
      setInitialLoading(false);
    }
  };

  const handleVerifyForceJoin = async () => {
    if (verifyingForceJoin) return;
    setVerifyingForceJoin(true);
    setForceJoinErr('');
    try {
      const res = await apiJson('/api/force-join/verify', {
        method: 'POST',
        body: JSON.stringify({ userId: tgUser.id }),
      });
      if (res?.success) {
        setForceJoin({
          required: Boolean(res.required),
          allJoined: Boolean(res.allJoined),
          channels: Array.isArray(res.channels) ? res.channels : [],
        });
        if (res.allJoined) {
          try {
            window?.Telegram?.WebApp?.HapticFeedback?.notificationOccurred?.('success');
          } catch (_) {}
          showToast('success', '✅ ভেরিফিকেশন সফল! স্বাগতম Ꮢᴏɴᴜᴋ Sᴍᴍ Ꮲᴀɴᴇʟ-এ।');
        } else {
          try {
            window?.Telegram?.WebApp?.HapticFeedback?.notificationOccurred?.('error');
          } catch (_) {}
          setForceJoinErr('এখনো সবগুলো চ্যানেলে জয়েন করা হয়নি! বাকি চ্যানেলগুলোতে জয়েন করে আবার Verify ক্লিক করুন।');
        }
      }
    } catch (err) {
      setForceJoinErr(err?.message || 'ভেরিফাই করতে সমস্যা হয়েছে, আবার চেষ্টা করুন।');
    } finally {
      setVerifyingForceJoin(false);
    }
  };

  const openTelegramChannelLink = (url) => {
    const clean = String(url || '').trim();
    if (!clean) return;
    try {
      const tg = window?.Telegram?.WebApp;
      if (tg?.openTelegramLink && clean.includes('t.me/')) {
        tg.openTelegramLink(clean);
        return;
      }
      if (tg?.openLink) {
        tg.openLink(clean);
        return;
      }
    } catch (_) {}
    window.open(clean, '_blank', 'noopener,noreferrer');
  };

  const loadAdminOverview = async (overrideToken) => {
    const tk = overrideToken || adminToken;
    if (!tk) return;
    try {
      const data = await apiJson('/api/admin/overview', {
        headers: { Authorization: `Bearer ${tk}` },
      });
      if (data?.success) {
        if (Array.isArray(data.categories)) setCategories(data.categories);
        if (Array.isArray(data.customPlatforms)) setCustomPlatforms(data.customPlatforms);
        if (Array.isArray(data.hiddenPlatforms)) setHiddenPlatforms(data.hiddenPlatforms);
        if (Array.isArray(data.premiumProducts)) setPremiumProducts(data.premiumProducts);
        if (Array.isArray(data.orders)) setAdminOrders(data.orders);
        if (Array.isArray(data.deposits)) setAdminDeposits(data.deposits);
        if (Array.isArray(data.paymentMethods)) setPaymentMethods(data.paymentMethods);
        setOrderChannelId(data.orderChannelId || '');
        setDepositChannelId(data.depositChannelId || '');
        if (Array.isArray(data.forceJoinChannels)) setForceJoinChannels(data.forceJoinChannels);
        if (data.adminOtpTelegramId) setAdminOtpTelegramId(String(data.adminOtpTelegramId));
        if (data.smmProvider) setSmmProvider(data.smmProvider);
        if (Array.isArray(data.leaderboard)) setLeaderboard(data.leaderboard);
        if (data.botStats) setBotStats(data.botStats);
        if (data.referralData) setReferralData(data.referralData);
        if (data.cryptoRates) setCryptoRates(data.cryptoRates);
        if (typeof data.totalUsers === 'number') setTotalUsers(data.totalUsers);
        if (typeof data.supabaseReady === 'boolean') setSupabaseReady(data.supabaseReady);
        setSupabaseError(data.supabaseError || '');
      }
    } catch (err) {
      if (String(err?.message || '').includes('401') || String(err?.message || '').includes('Unauthorized')) {
        localStorage.removeItem('rnk_admin_token');
        setAdminToken('');
      }
    }
  };

  useEffect(() => {
    window.scrollTo(0, 0);
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  }, [activeTab]);

  useEffect(() => {
    if (isSecretAdminRoute) {
      if (adminToken) loadAdminOverview(adminToken);
    } else {
      loadBootstrap();
    }
  }, [isSecretAdminRoute, adminToken]);

  // Home Page Order State
  const [selectedPlatform, setSelectedPlatform] = useState('all');
  const [quickSearch, setQuickSearch] = useState('');
  const [selectedCategoryId, setSelectedCategoryId] = useState(categories[0]?.id || '');
  const [selectedServiceId, setSelectedServiceId] = useState(categories[0]?.services?.[0]?.id || null);

  const [categoryOpen, setCategoryOpen] = useState(false);
  const [categoryInnerSearch, setCategoryInnerSearch] = useState('');
  const [serviceOpen, setServiceOpen] = useState(false);
  const [serviceInnerSearch, setServiceInnerSearch] = useState('');
  const [favorites, setFavorites] = useState({});

  const [checkingAvgTime, setCheckingAvgTime] = useState(false);
  const [recentOrdersOpen, setRecentOrdersOpen] = useState(false);

  const [targetLink, setTargetLink] = useState('');
  const [quantity, setQuantity] = useState('');
  const [submittingOrder, setSubmittingOrder] = useState(false);
  const submittingOrderRef = useRef(false);
  const [orderSuccessModal, setOrderSuccessModal] = useState(null);
  const [toast, setToast] = useState(null);
  const [showNotifications, setShowNotifications] = useState(false);

  const currencyMenuRef = useRef(null);

  const showToast = (type, text) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 4000);
  };

  useEffect(() => {
    const onDocClick = (e) => {
      if (currencyMenuRef.current && !currencyMenuRef.current.contains(e.target)) {
        setShowCurrencyMenu(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const MAIN_PLATFORM_IDS = ['all', 'facebook', 'instagram', 'youtube', 'tiktok', 'telegram', 'twitter', 'whatsapp'];
  const EXTRA_PLATFORM_LABELS = {
    spotify: 'Spotify',
    seo: 'Website Traffic',
    snapchat: 'Snapchat',
    threads: 'Threads',
    linkedin: 'LinkedIn',
    twitch: 'Twitch',
    kick: 'Kick',
    shopee: 'Shopee',
    discord: 'Discord',
    pinterest: 'Pinterest',
    reddit: 'Reddit',
    soundcloud: 'SoundCloud',
    kwai: 'Kwai',
    likee: 'Likee',
    vk: 'VK',
    vimeo: 'Vimeo',
    quora: 'Quora',
    others: 'Other Services',
  };

  const morePlatformsList = useMemo(() => {
    const map = new Map();
    for (const cp of customPlatforms || []) {
      map.set(cp.id, { id: cp.id, name: cp.name, logoUrl: cp.logoUrl, count: 0 });
    }
    for (const c of categories || []) {
      const pid = c.platform;
      if (!pid || MAIN_PLATFORM_IDS.includes(pid)) continue;
      if (!map.has(pid)) {
        map.set(pid, {
          id: pid,
          name: EXTRA_PLATFORM_LABELS[pid] || pid.charAt(0).toUpperCase() + pid.slice(1),
          logoUrl: '',
          count: 0,
        });
      }
      map.get(pid).count += 1;
    }
    return Array.from(map.values()).sort((a, b) => (b.count || 0) - (a.count || 0));
  }, [categories, customPlatforms]);

  const filteredCategories = useMemo(() => {
    const visibleCats = categories.filter((c) => !hiddenPlatforms.includes(c.platform));
    if (selectedPlatform === 'all') return visibleCats;
    return visibleCats.filter((c) => c.platform === selectedPlatform);
  }, [categories, selectedPlatform, hiddenPlatforms]);

  const activeCategory = useMemo(() => {
    return (
      filteredCategories.find((c) => c.id === selectedCategoryId) ||
      filteredCategories[0] ||
      null
    );
  }, [filteredCategories, selectedCategoryId]);

  const activeService = useMemo(() => {
    if (!activeCategory || !activeCategory.services?.length) return null;
    return (
      activeCategory.services.find((s) => s.id === selectedServiceId) ||
      activeCategory.services[0]
    );
  }, [activeCategory, selectedServiceId]);

  const quickSearchResults = useMemo(() => {
    const q = quickSearch.trim().toLowerCase();
    if (!q) return [];
    const list = [];
    for (const cat of categories) {
      for (const srv of cat.services) {
        if (
          String(srv.id).includes(q) ||
          srv.name.toLowerCase().includes(q) ||
          cat.name.toLowerCase().includes(q)
        ) {
          list.push({ ...srv, categoryId: cat.id, platform: cat.platform });
        }
      }
    }
    return list.slice(0, 8);
  }, [categories, quickSearch]);

  const visibleCategoriesInDropdown = useMemo(() => {
    const q = categoryInnerSearch.trim().toLowerCase();
    const list = !q
      ? filteredCategories
      : filteredCategories.filter((c) => c.name.toLowerCase().includes(q));
    return list.slice(0, 80);
  }, [filteredCategories, categoryInnerSearch]);

  const visibleServicesInDropdown = useMemo(() => {
    if (!activeCategory) return [];
    const q = serviceInnerSearch.trim().toLowerCase();
    if (!q) return activeCategory.services;
    return activeCategory.services.filter(
      (s) => String(s.id).includes(q) || s.name.toLowerCase().includes(q)
    );
  }, [activeCategory, serviceInnerSearch]);

  const triggerAvgTimeCheck = () => {
    setCheckingAvgTime(true);
    setTimeout(() => setCheckingAvgTime(false), 380);
  };

  const handleSelectPlatform = (platId) => {
    setSelectedPlatform(platId);
    setCategoryOpen(false);
    setServiceOpen(false);
    const nextCats =
      platId === 'all' ? categories : categories.filter((c) => c.platform === platId);
    if (nextCats.length > 0) {
      setSelectedCategoryId(nextCats[0].id);
      setSelectedServiceId(nextCats[0].services[0]?.id || null);
      if (nextCats[0].services[0]) triggerAvgTimeCheck();
    } else {
      setSelectedCategoryId('');
      setSelectedServiceId(null);
    }
  };

  const handleSelectCategory = (cat) => {
    setSelectedCategoryId(cat.id);
    setSelectedServiceId(cat.services[0]?.id || null);
    if (cat.services[0]) triggerAvgTimeCheck();
    setCategoryOpen(false);
  };

  const handleSelectService = (srv) => {
    setSelectedServiceId(srv.id);
    setServiceOpen(false);
    setServiceInnerSearch('');
    triggerAvgTimeCheck();
  };

  const handleQuickPickService = (item) => {
    setSelectedPlatform(item.platform);
    setSelectedCategoryId(item.categoryId);
    setSelectedServiceId(item.id);
    setQuickSearch('');
    triggerAvgTimeCheck();
  };

  const toggleFavorite = (e, srvId) => {
    e.stopPropagation();
    setFavorites((prev) => ({ ...prev, [srvId]: !prev[srvId] }));
  };

  const formatPrice = (bdtAmount, decimals = 2) => {
    const val = (Number(bdtAmount) || 0) * selectedCurrency.rateFromBdt;
    const formatted =
      val > 0 && val < 0.01 ? val.toFixed(4) : val.toFixed(decimals);
    const sym = selectedCurrency.symbol;
    return sym.length > 1 ? `${sym} ${formatted}` : `${sym}${formatted}`;
  };

  const numericQty = Math.max(0, parseInt(quantity || '0', 10) || 0);
  const totalChargeBdt = activeService
    ? Number(((numericQty / 1000) * activeService.rateBdt).toFixed(2))
    : 0;

  const handleConfirmOrder = async (e) => {
    e.preventDefault();
    if (submittingOrderRef.current) return;

    if (!activeService || !activeCategory) {
      showToast('error', 'প্রথমে একটি সার্ভিস সিলেক্ট করুন।');
      return;
    }
    if (!targetLink.trim()) {
      showToast('error', 'অনুগ্রহ করে Target Link বসান।');
      return;
    }
    if (numericQty < activeService.min || numericQty > activeService.max) {
      showToast('error', `Quantity ${activeService.min} থেকে ${activeService.max}-এর মধ্যে হতে হবে।`);
      return;
    }
    if (totalChargeBdt > balanceBdt) {
      showToast('error', `ব্যালেন্স পর্যাপ্ত নয়! প্রয়োজন ${formatPrice(totalChargeBdt)} — Funds থেকে টাকা যোগ করুন।`);
      return;
    }

    submittingOrderRef.current = true;
    setSubmittingOrder(true);
    try {
      window?.Telegram?.WebApp?.HapticFeedback?.impactOccurred?.('medium');
    } catch (_) {}

    const submittedLink = targetLink.trim();
    const submittedQty = numericQty;
    const submittedServiceName = activeService.name;
    const submittedCategoryName = activeCategory.name;

    try {
      const res = await apiJson('/api/orders', {
        method: 'POST',
        body: JSON.stringify({
          userId: tgUser.id,
          userName: tgUser.name,
          categoryId: activeCategory.id,
          serviceId: activeService.id,
          link: submittedLink,
          quantity: submittedQty,
        }),
      });
      if (res?.order) setOrders((prev) => [res.order, ...prev]);
      const nextBal = res?.user ? Number(res.user.balanceBdt || 0) : Math.max(0, balanceBdt - totalChargeBdt);
      if (res?.user) {
        setBalanceBdt(nextBal);
        setTotalSpentBdt(Number(res.user.totalSpentBdt || 0));
      }
      setTargetLink('');
      setQuantity('');
      try {
        window?.Telegram?.WebApp?.HapticFeedback?.notificationOccurred?.('success');
      } catch (_) {}
      setOrderSuccessModal({
        id: res?.order?.id || 'RNK-ORDER',
        serviceName: res?.order?.serviceName || submittedServiceName,
        categoryName: res?.order?.categoryName || submittedCategoryName,
        link: res?.order?.link || submittedLink,
        quantity: res?.order?.quantity || submittedQty,
        chargeBdt: Number(res?.order?.chargeBdt ?? totalChargeBdt),
        status: res?.order?.status || 'Processing',
        newBalanceBdt: nextBal,
      });
    } catch (err) {
      try {
        window?.Telegram?.WebApp?.HapticFeedback?.notificationOccurred?.('error');
      } catch (_) {}
      showToast('error', err.message || 'অর্ডার করতে সমস্যা হয়েছে।');
    } finally {
      submittingOrderRef.current = false;
      setSubmittingOrder(false);
    }
  };

  // Funds & Admin API Handlers
  const handleSubmitDeposit = async ({ methodId, methodName, amountBdt, trxId, senderInfo }) => {
    const res = await apiJson('/api/deposits', {
      method: 'POST',
      body: JSON.stringify({
        userId: tgUser.id,
        userName: tgUser.name,
        methodId,
        methodName,
        amountBdt,
        trxId,
        senderInfo,
      }),
    });
    if (res?.deposit) {
      setDeposits((prev) => [res.deposit, ...prev]);
      return res.deposit;
    }
    return null;
  };

  const handleSaveCategoryApi = async (mode, data) => {
    if (mode === 'add') {
      await apiJson('/api/admin/categories', { method: 'POST', headers: adminHeaders(), body: JSON.stringify(data) });
    } else {
      await apiJson(`/api/admin/categories/${encodeURIComponent(data.id)}`, { method: 'PUT', headers: adminHeaders(), body: JSON.stringify(data) });
    }
    await loadAdminOverview();
  };

  const handleDeleteCategoryApi = async (catId) => {
    await apiJson(`/api/admin/categories/${encodeURIComponent(catId)}`, { method: 'DELETE', headers: adminHeaders() });
    await loadAdminOverview();
  };

  const handleSaveCustomPlatformApi = async (data) => {
    await apiJson('/api/admin/custom-platforms', {
      method: 'POST',
      headers: adminHeaders(),
      body: JSON.stringify(data),
    });
    await loadAdminOverview();
  };

  const handleDeleteCustomPlatformApi = async (platId) => {
    await apiJson(`/api/admin/platforms/${encodeURIComponent(platId)}`, {
      method: 'DELETE',
      headers: adminHeaders(),
    });
    await loadAdminOverview();
  };

  const handleRestorePlatformApi = async (platId) => {
    await apiJson(`/api/admin/platforms/${encodeURIComponent(platId)}/restore`, {
      method: 'POST',
      headers: adminHeaders(),
    });
    await loadAdminOverview();
  };

  const handleSaveServiceApi = async (mode, categoryId, data) => {
    if (mode === 'add') {
      await apiJson(`/api/admin/categories/${encodeURIComponent(categoryId)}/services`, { method: 'POST', headers: adminHeaders(), body: JSON.stringify(data) });
    } else {
      await apiJson(`/api/admin/categories/${encodeURIComponent(categoryId)}/services/${encodeURIComponent(data.originalId)}`, { method: 'PUT', headers: adminHeaders(), body: JSON.stringify(data) });
    }
    await loadAdminOverview();
  };

  const handleDeleteServiceApi = async (categoryId, srvId) => {
    await apiJson(`/api/admin/categories/${encodeURIComponent(categoryId)}/services/${encodeURIComponent(srvId)}`, { method: 'DELETE', headers: adminHeaders() });
    await loadAdminOverview();
  };

  const handleApproveDeposit = async (depId) => {
    await apiJson(`/api/admin/deposits/${encodeURIComponent(depId)}/approve`, { method: 'POST', headers: adminHeaders() });
    await loadAdminOverview();
  };

  const handleRejectDeposit = async (depId) => {
    await apiJson(`/api/admin/deposits/${encodeURIComponent(depId)}/reject`, { method: 'POST', headers: adminHeaders() });
    await loadAdminOverview();
  };

  const handleUpdateOrderStatus = async (orderId, nextStatus) => {
    await apiJson(`/api/admin/orders/${encodeURIComponent(orderId)}/status`, {
      method: 'POST',
      headers: adminHeaders(),
      body: JSON.stringify({ status: nextStatus }),
    });
    await loadAdminOverview();
  };

  const handleBuyPremium = async ({ productId, planId, quantity: qty, buyerNote, tiktokUsername, tiktokPassword }) => {
    const res = await apiJson('/api/premium-orders', {
      method: 'POST',
      body: JSON.stringify({
        userId: tgUser.id,
        userName: tgUser.name,
        productId,
        planId,
        quantity: qty,
        buyerNote,
        tiktokUsername,
        tiktokPassword,
      }),
    });
    if (res?.order) {
      setOrders((prev) => [res.order, ...prev]);
    }
    if (res?.user) {
      setBalanceBdt(Number(res.user.balanceBdt || 0));
      setTotalSpentBdt(Number(res.user.totalSpentBdt || 0));
    }
    showToast('success', `প্রিমিয়াম অর্ডার ${res.order?.id || ''} সফল হয়েছে! (Processing)`);
    return res.order;
  };

  const handleSavePremiumProductApi = async (mode, data) => {
    if (mode === 'add') {
      await apiJson('/api/admin/premium-products', {
        method: 'POST',
        headers: adminHeaders(),
        body: JSON.stringify(data),
      });
    } else {
      await apiJson(`/api/admin/premium-products/${encodeURIComponent(data.id)}`, {
        method: 'PUT',
        headers: adminHeaders(),
        body: JSON.stringify(data),
      });
    }
    await loadAdminOverview();
  };

  const handleDeletePremiumProductApi = async (prodId) => {
    await apiJson(`/api/admin/premium-products/${encodeURIComponent(prodId)}`, {
      method: 'DELETE',
      headers: adminHeaders(),
    });
    await loadAdminOverview();
  };

  const handleReorderPremiumProductsApi = async (orderedIds) => {
    const res = await apiJson('/api/admin/premium-products/reorder', {
      method: 'POST',
      headers: adminHeaders(),
      body: JSON.stringify({ orderedIds }),
    });
    if (Array.isArray(res?.premiumProducts)) {
      setPremiumProducts(res.premiumProducts);
    }
  };

  const handleDeliverOrderCredentials = async (orderId, payload) => {
    await apiJson(`/api/admin/orders/${encodeURIComponent(orderId)}/deliver`, {
      method: 'POST',
      headers: adminHeaders(),
      body: JSON.stringify(payload),
    });
    await loadAdminOverview();
  };

  const handleSendOrderOtp = async (orderId, otp) => {
    await apiJson(`/api/admin/orders/${encodeURIComponent(orderId)}/otp`, {
      method: 'POST',
      headers: adminHeaders(),
      body: JSON.stringify({ otp }),
    });
    await loadAdminOverview();
  };

  const handleUpdatePaymentMethod = async (methodId, newAddress) => {
    const next = paymentMethods.map((m) => (m.id === methodId ? { ...m, address: newAddress } : m));
    setPaymentMethods(next);
    await apiJson('/api/admin/settings', { method: 'POST', headers: adminHeaders(), body: JSON.stringify({ paymentMethods: next }) });
  };

  const handleSaveChannels = async ({ orderChannelId: oId, depositChannelId: dId }) => {
    await apiJson('/api/admin/settings', {
      method: 'POST',
      headers: adminHeaders(),
      body: JSON.stringify({ orderChannelId: oId, depositChannelId: dId }),
    });
    setOrderChannelId(oId);
    setDepositChannelId(dId);
  };

  const handleSaveCryptoRates = async ({ usdtRateBdt, gramRateBdt }) => {
    const res = await apiJson('/api/admin/settings', {
      method: 'POST',
      headers: adminHeaders(),
      body: JSON.stringify({ usdtRateBdt, gramRateBdt }),
    });
    if (res?.cryptoRates) setCryptoRates(res.cryptoRates);
    if (Array.isArray(res?.settings?.paymentMethods)) setPaymentMethods(res.settings.paymentMethods);
  };

  const handleSaveForceJoinChannels = async (channels) => {
    const res = await apiJson('/api/admin/force-join-channels', {
      method: 'POST',
      headers: adminHeaders(),
      body: JSON.stringify({ channels }),
    });
    if (Array.isArray(res?.forceJoinChannels)) setForceJoinChannels(res.forceJoinChannels);
  };

  const handleSaveAdminOtpTgId = async (newTgId) => {
    const res = await apiJson('/api/admin/security-settings', {
      method: 'POST',
      headers: adminHeaders(),
      body: JSON.stringify({ adminOtpTelegramId: newTgId }),
    });
    if (res?.adminOtpTelegramId) setAdminOtpTelegramId(String(res.adminOtpTelegramId));
  };

  const handleSaveProviderConfig = async (payload) => {
    const res = await apiJson('/api/admin/provider/config', {
      method: 'POST',
      headers: adminHeaders(),
      body: JSON.stringify(payload),
    });
    if (res?.provider) setSmmProvider(res.provider);
    return res;
  };

  const handleSyncProviderServices = async () => {
    const res = await apiJson('/api/admin/provider/sync-services', {
      method: 'POST',
      headers: adminHeaders(),
    });
    if (res?.provider) setSmmProvider(res.provider);
    return res;
  };

  const handleSyncProviderOrders = async () => {
    const res = await apiJson('/api/admin/provider/sync-orders', {
      method: 'POST',
      headers: adminHeaders(),
    });
    await loadAdminOverview();
    return res;
  };

  const handleAdminLoginSubmit = async (e) => {
    e.preventDefault();
    setLoginErr('');
    setLoginLoading(true);
    try {
      const res = await apiJson('/api/admin/login', {
        method: 'POST',
        body: JSON.stringify({ username: loginUser.trim(), password: loginPass }),
      });
      if (res?.requiresOtp && res?.challengeId) {
        setOtpStep({ challengeId: res.challengeId, maskedTgId: res.maskedTgId || '***' });
        setOtpCode('');
      } else if (res?.token) {
        localStorage.setItem('rnk_admin_token', res.token);
        setAdminToken(res.token);
        await loadAdminOverview(res.token);
      }
    } catch (err) {
      setLoginErr(err.message || 'লগইন ব্যর্থ হয়েছে!');
    } finally {
      setLoginLoading(false);
    }
  };

  const handleAdminVerifyOtpSubmit = async (e) => {
    e.preventDefault();
    if (!otpStep?.challengeId) return;
    setLoginErr('');
    setLoginLoading(true);
    try {
      const res = await apiJson('/api/admin/verify-otp', {
        method: 'POST',
        body: JSON.stringify({ challengeId: otpStep.challengeId, otp: otpCode.trim() }),
      });
      if (res?.token) {
        localStorage.setItem('rnk_admin_token', res.token);
        setOtpStep(null);
        setOtpCode('');
        setAdminToken(res.token);
        await loadAdminOverview(res.token);
      }
    } catch (err) {
      setLoginErr(err.message || 'ভুল ৬ ডিজিটের কোড!');
    } finally {
      setLoginLoading(false);
    }
  };

  const handleAdminLogout = () => {
    if (adminToken) {
      fetch('/api/admin/logout', { method: 'POST', headers: adminHeaders() }).catch(() => {});
    }
    localStorage.removeItem('rnk_admin_token');
    setAdminToken('');
  };

  if (isSecretAdminRoute) {
    if (!adminToken) {
      return (
        <div className="min-h-screen w-full flex items-center justify-center p-4 bg-gradient-to-b from-[#0B1120] via-[#131C38] to-[#0F172A]">
          {otpStep ? (
            <form
              onSubmit={handleAdminVerifyOtpSubmit}
              className="w-full max-w-[380px] rounded-[28px] bg-white/95 p-6 shadow-2xl border border-indigo-200/50 space-y-4"
            >
              <div className="text-center space-y-1.5">
                <div className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br from-indigo-600 to-cyan-500 text-white flex items-center justify-center shadow-lg">
                  <ShieldCheck size={30} />
                </div>
                <span className="inline-block mt-2 px-3 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-black uppercase tracking-wider">
                  2FA TELEGRAM VERIFICATION
                </span>
                <h1 className="text-[18px] font-black text-slate-900">৬ ডিজিটের কোড দিন</h1>
                <p className="text-[11.5px] font-semibold text-slate-500 leading-relaxed">
                  আপনার Telegram ID (<b className="text-indigo-700 font-mono">{otpStep.maskedTgId}</b>)-এ বট থেকে ৬ ডিজিটের সিকিউরিটি কোড পাঠানো হয়েছে।
                </p>
              </div>

              <div>
                <label className="block text-[10.5px] font-extrabold text-slate-600 uppercase mb-1.5 text-center">
                  6-Digit Telegram OTP Code
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={6}
                  required
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="• • • • • •"
                  className="w-full h-14 px-4 rounded-2xl bg-slate-50 border-2 border-indigo-200 focus:border-indigo-600 focus:outline-none text-center text-[24px] font-mono font-black tracking-[0.45em] text-slate-900"
                />
              </div>

              {loginErr && (
                <p className="text-[12px] font-bold text-rose-600 bg-rose-50 px-3 py-2 rounded-xl border border-rose-200 text-center">
                  {loginErr}
                </p>
              )}

              <button
                type="submit"
                disabled={loginLoading || otpCode.length !== 6}
                className="w-full h-12 rounded-2xl text-white font-black text-[13.5px] cursor-pointer active:scale-[0.98] transition disabled:opacity-60"
                style={{ background: 'linear-gradient(100deg, #059669 0%, #0EA5E9 100%)' }}
              >
                {loginLoading ? 'Verifying Code...' : '✅ Verify & Unlock Vault'}
              </button>

              <button
                type="button"
                onClick={() => {
                  setOtpStep(null);
                  setOtpCode('');
                  setLoginErr('');
                }}
                className="w-full h-10 rounded-xl bg-slate-100 text-slate-600 font-extrabold text-[12px] cursor-pointer"
              >
                ← Back / Resend OTP
              </button>
            </form>
          ) : (
            <form
              onSubmit={handleAdminLoginSubmit}
              className="w-full max-w-[380px] rounded-[28px] bg-white/95 p-6 shadow-2xl border border-indigo-200/50 space-y-4"
            >
              <div className="text-center space-y-1.5">
                <div className="w-16 h-16 mx-auto rounded-2xl p-[2px] bg-gradient-to-br from-indigo-600 to-cyan-400 shadow-lg">
                  <img src="/ronuk-logo.jpg" alt={BRAND_NAME} className="w-full h-full rounded-[14px] object-cover" />
                </div>
                <span className="inline-block mt-2 px-3 py-0.5 rounded-full bg-indigo-50 text-indigo-700 text-[10px] font-black uppercase tracking-wider">
                  SECURE ADMIN VAULT · 2FA
                </span>
                <h1 className="text-[19px] font-black text-slate-900">{BRAND_NAME}</h1>
                <p className="text-[11.5px] font-semibold text-slate-500">
                  অ্যাডমিন প্যানেলে প্রবেশ করতে ইউজারনেম ও পাসওয়ার্ড দিন (এরপর Telegram-এ ৬ ডিজিটের কোড যাবে)
                </p>
              </div>

              <div className="space-y-2.5">
                <div>
                  <label className="block text-[10.5px] font-extrabold text-slate-600 uppercase mb-1">
                    Admin Username
                  </label>
                  <input
                    type="text"
                    required
                    value={loginUser}
                    onChange={(e) => setLoginUser(e.target.value)}
                    placeholder="Enter admin username"
                    className="w-full h-11 px-3.5 rounded-xl bg-slate-50 border border-indigo-200 focus:border-indigo-600 focus:outline-none text-[13px] font-bold text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-[10.5px] font-extrabold text-slate-600 uppercase mb-1">
                    Admin Password
                  </label>
                  <input
                    type="password"
                    required
                    value={loginPass}
                    onChange={(e) => setLoginPass(e.target.value)}
                    placeholder="Enter admin password"
                    className="w-full h-11 px-3.5 rounded-xl bg-slate-50 border border-indigo-200 focus:border-indigo-600 focus:outline-none text-[13px] font-bold text-slate-900"
                  />
                </div>
              </div>

              {loginErr && (
                <p className="text-[12px] font-bold text-rose-600 bg-rose-50 px-3 py-2 rounded-xl border border-rose-200 text-center">
                  {loginErr}
                </p>
              )}

              <button
                type="submit"
                disabled={loginLoading}
                className="w-full h-12 rounded-2xl text-white font-black text-[13.5px] cursor-pointer active:scale-[0.98] transition disabled:opacity-60"
                style={{ background: 'linear-gradient(100deg, #312E81 0%, #4F46E5 50%, #0EA5E9 100%)' }}
              >
                {loginLoading ? 'Sending 6-Digit Code...' : '🔐 Send 6-Digit Telegram OTP'}
              </button>
            </form>
          )}
        </div>
      );
    }

    return (
      <AdminPanel
        categories={categories}
        customPlatforms={customPlatforms}
        hiddenPlatforms={hiddenPlatforms}
        onSaveCustomPlatformApi={handleSaveCustomPlatformApi}
        onDeleteCustomPlatformApi={handleDeleteCustomPlatformApi}
        onRestorePlatformApi={handleRestorePlatformApi}
        onSaveCategoryApi={handleSaveCategoryApi}
        onDeleteCategoryApi={handleDeleteCategoryApi}
        onSaveServiceApi={handleSaveServiceApi}
        onDeleteServiceApi={handleDeleteServiceApi}
        premiumProducts={premiumProducts}
        onSavePremiumProductApi={handleSavePremiumProductApi}
        onDeletePremiumProductApi={handleDeletePremiumProductApi}
        onReorderPremiumProductsApi={handleReorderPremiumProductsApi}
        orders={adminOrders}
        onUpdateOrderStatus={handleUpdateOrderStatus}
        onDeliverOrderCredentials={handleDeliverOrderCredentials}
        onSendOrderOtp={handleSendOrderOtp}
        deposits={adminDeposits}
        onApproveDeposit={handleApproveDeposit}
        onRejectDeposit={handleRejectDeposit}
        paymentMethods={paymentMethods}
        onUpdatePaymentMethod={handleUpdatePaymentMethod}
        cryptoRates={cryptoRates}
        onSaveCryptoRates={handleSaveCryptoRates}
        orderChannelId={orderChannelId}
        depositChannelId={depositChannelId}
        onSaveChannels={handleSaveChannels}
        forceJoinChannels={forceJoinChannels}
        onSaveForceJoinChannels={handleSaveForceJoinChannels}
        adminOtpTelegramId={adminOtpTelegramId}
        onSaveAdminOtpTgId={handleSaveAdminOtpTgId}
        smmProvider={smmProvider}
        onSaveProviderConfig={handleSaveProviderConfig}
        onSyncProviderServices={handleSyncProviderServices}
        onSyncProviderOrders={handleSyncProviderOrders}
        totalUsers={totalUsers}
        supabaseReady={supabaseReady}
        supabaseError={supabaseError}
        adminHeaders={adminHeaders}
        onReloadOverview={loadAdminOverview}
        onExitAdmin={handleAdminLogout}
      />
    );
  }

  if (initialLoading) {
    return (
      <div className="min-h-screen w-full flex justify-center bg-gradient-to-b from-[#DFE7FF] via-[#ECF2FF] to-[#E3F0FF]">
        <div
          className="relative w-full max-w-[430px] min-h-screen flex flex-col items-center justify-center p-6 text-center overflow-hidden shadow-[0_24px_60px_-12px_rgba(67,56,202,0.2)]"
          style={{
            background:
              'linear-gradient(160deg, #EEF2FF 0%, #F8FAFF 46%, #E0F2FE 100%)',
          }}
        >
          {/* Soft Pastel Ambient Orbs (Light Mode) */}
          <div className="pointer-events-none absolute -top-24 -left-20 w-72 h-72 rounded-full bg-indigo-400/25 blur-3xl animate-loader-orb" />
          <div
            className="pointer-events-none absolute -bottom-24 -right-20 w-72 h-72 rounded-full bg-cyan-400/25 blur-3xl animate-loader-orb"
            style={{ animationDelay: '1.5s' }}
          />
          <div className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-60 h-60 rounded-full bg-sky-300/20 blur-2xl animate-pulse" />

          {/* Frosted Glass Center Card */}
          <div className="relative z-10 w-full max-w-[310px] rounded-[34px] bg-white/80 backdrop-blur-xl border border-white shadow-[0_24px_55px_-16px_rgba(79,70,229,0.28)] px-6 py-8 flex flex-col items-center gap-5">
            {/* Dual Counter-Rotating Indigo-Cyan Rings + Fast Preloaded Logo */}
            <div className="relative w-28 h-28 flex items-center justify-center">
              <div
                className="absolute inset-0 rounded-full animate-loader-spin"
                style={{
                  background:
                    'conic-gradient(from 0deg, transparent 0%, #4F46E5 30%, #0EA5E9 60%, transparent 78%)',
                  WebkitMask:
                    'radial-gradient(farthest-side, transparent calc(100% - 3.5px), #000 calc(100% - 2.5px))',
                  mask: 'radial-gradient(farthest-side, transparent calc(100% - 3.5px), #000 calc(100% - 2.5px))',
                }}
              />
              <div
                className="absolute inset-2 rounded-full animate-loader-spin-rev opacity-75"
                style={{
                  background:
                    'conic-gradient(from 180deg, transparent 0%, #38BDF8 28%, transparent 55%, #818CF8 82%, transparent 100%)',
                  WebkitMask:
                    'radial-gradient(farthest-side, transparent calc(100% - 2px), #000 calc(100% - 1px))',
                  mask: 'radial-gradient(farthest-side, transparent calc(100% - 2px), #000 calc(100% - 1px))',
                }}
              />
              <div className="relative w-[78px] h-[78px] rounded-[24px] p-[2.5px] bg-gradient-to-br from-indigo-600 via-sky-500 to-cyan-400 shadow-[0_12px_28px_-6px_rgba(79,70,229,0.45)]">
                <img
                  src="/ronuk-logo.jpg"
                  alt={BRAND_NAME}
                  loading="eager"
                  decoding="sync"
                  fetchPriority="high"
                  className="w-full h-full rounded-[21.5px] object-cover bg-indigo-950"
                />
              </div>
            </div>

            {/* Brand Title & Official Badge */}
            <div className="space-y-1.5">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-200/80 text-indigo-700 text-[9.5px] font-black tracking-[0.18em] uppercase">
                <Sparkles size={10} className="text-indigo-600" />
                OFFICIAL SMM PANEL
              </span>
              <h1 className="text-[21px] font-black tracking-wide text-slate-900">
                {BRAND_NAME}
              </h1>
            </div>

            {/* Glossy Light-Mode Shimmer Progress Bar + Live Status */}
            <div className="w-full space-y-2.5 pt-1">
              <div className="relative h-2 w-full rounded-full bg-indigo-100/90 overflow-hidden border border-indigo-200/60">
                <div
                  className="absolute inset-y-0 w-2/5 rounded-full animate-loader-shimmer"
                  style={{
                    background: 'linear-gradient(90deg, #4338CA 0%, #6366F1 50%, #0EA5E9 100%)',
                    boxShadow: '0 0 12px rgba(79,70,229,0.55)',
                  }}
                />
              </div>
              <div className="inline-flex items-center justify-center gap-2 px-3 py-1 rounded-full bg-slate-50 border border-slate-200/80 text-[11px] font-bold text-slate-600">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping shrink-0" />
                <span>{loadingStage}</span>
              </div>
            </div>
          </div>

          <p className="absolute bottom-7 text-[10px] font-extrabold tracking-[0.2em] uppercase text-indigo-400/90">
            Secured · Fast · Automated
          </p>
        </div>
      </div>
    );
  }

  if (isBanned) {
    return (
      <div className="min-h-screen w-full flex items-center justify-center p-5 bg-gradient-to-b from-slate-950 via-rose-950/80 to-slate-950 text-white">
        <div className="w-full max-w-[360px] rounded-[28px] bg-white/10 backdrop-blur-md border border-rose-400/30 p-6 text-center space-y-3 shadow-2xl">
          <div className="w-16 h-16 mx-auto rounded-full bg-rose-500/20 border border-rose-400/40 flex items-center justify-center text-3xl">
            🚫
          </div>
          <h2 className="text-[19px] font-black text-white">অ্যাকাউন্ট ব্যান করা হয়েছে</h2>
          <p className="text-[12.5px] font-semibold text-rose-100/90 leading-relaxed">
            আপনার অ্যাকাউন্টটি (UID: {tgUser.id}) অ্যাডমিন দ্বারা স্থগিত (Banned) করা হয়েছে। বিস্তারিত জানতে সাপোর্টে যোগাযোগ করুন।
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full flex justify-center bg-gradient-to-b from-[#DFE7FF] via-[#ECF2FF] to-[#E3F0FF]">
      {/* Mobile Telegram Mini App Shell */}
      <div className="relative w-full max-w-[430px] min-h-screen bg-[#F4F7FF] shadow-[0_24px_60px_-12px_rgba(67,56,202,0.25)] flex flex-col overflow-x-hidden">
        {/* Subtle 60 FPS Falling Leaves Overlay */}
        <FloatingLeaves />

        {/* ==================== TOP STICKY INDIGO-CYAN HEADER ==================== */}
        <header
          className="sticky top-0 z-40 px-3.5 pt-3 pb-3.5 rounded-b-[24px] shadow-[0_12px_26px_-8px_rgba(67,56,202,0.48)]"
          style={{
            background: 'linear-gradient(135deg, #312E81 0%, #4F46E5 52%, #0EA5E9 100%)',
          }}
        >
          <div className="flex items-center justify-between gap-1.5">
            {/* Brand Glass Pill */}
            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/15 backdrop-blur-md border border-white/30 shadow-inner min-w-0">
              <img
                src="/ronuk-logo.jpg"
                alt=""
                className="w-5 h-5 rounded-full object-cover border border-cyan-300/70 shrink-0"
              />
              <span className="text-[12px] font-black tracking-wide text-white truncate">
                {BRAND_NAME}
              </span>
            </div>

            {/* Right Controls: Bell + Currency (No Admin Button exposed to Users!) */}
            <div className="flex items-center gap-2 relative shrink-0" ref={currencyMenuRef}>

              <button
                type="button"
                onClick={() => setShowNotifications((v) => !v)}
                aria-label="Notifications"
                className="relative w-8 h-8 rounded-full bg-white/18 hover:bg-white/28 border border-white/30 flex items-center justify-center text-white active:scale-95 transition cursor-pointer"
              >
                <Bell size={15} strokeWidth={2.4} />
                <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-rose-400 ring-2 ring-white/90" />
              </button>

              <button
                type="button"
                onClick={() => setShowCurrencyMenu((v) => !v)}
                className="h-8 px-2.5 rounded-full bg-white text-[#0F172A] shadow-md flex items-center gap-1 text-[11px] font-extrabold active:scale-95 transition cursor-pointer"
              >
                <span className="text-[13px] leading-none">{selectedCurrency.flag}</span>
                <span>{selectedCurrency.code}</span>
                <ChevronDown
                  size={13}
                  className={`text-indigo-600 transition-transform duration-200 ${
                    showCurrencyMenu ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {/* Currency Dropdown Menu */}
              {showCurrencyMenu && (
                <div className="absolute right-0 top-11 z-50 w-[235px] bg-white rounded-[20px] shadow-[0_20px_45px_-10px_rgba(15,23,42,0.28)] border border-indigo-100 p-2">
                  <div className="max-h-[340px] overflow-y-auto smm-scroll space-y-1">
                    {CURRENCIES.map((cur) => {
                      const isSel = cur.code === selectedCurrency.code;
                      return (
                        <button
                          key={cur.code}
                          type="button"
                          onClick={() => {
                            setSelectedCurrency(cur);
                            setShowCurrencyMenu(false);
                          }}
                          className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-left transition cursor-pointer ${
                            isSel
                              ? 'bg-indigo-50 text-indigo-700'
                              : 'hover:bg-slate-50 text-slate-800'
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span className="text-[18px] leading-none shrink-0">{cur.flag}</span>
                            <div className="flex items-center gap-2 min-w-0">
                              <span className="text-[12.5px] font-black shrink-0">{cur.code}</span>
                              <span className="text-[11px] font-semibold text-slate-500 truncate">
                                {cur.country}
                              </span>
                            </div>
                          </div>
                          <span className="text-[12px] font-black text-indigo-600 shrink-0">
                            {cur.symbol}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>

          {showNotifications && (
            <div className="mt-2.5 p-3 rounded-2xl bg-white/95 text-slate-800 shadow-lg border border-indigo-100 text-[11.5px]">
              <div className="flex items-center justify-between mb-1">
                <span className="font-extrabold text-indigo-700 flex items-center gap-1">
                  <Sparkles size={13} /> {BRAND_NAME} Updates
                </span>
                <button
                  type="button"
                  onClick={() => setShowNotifications(false)}
                  className="text-slate-400 cursor-pointer"
                >
                  <X size={14} />
                </button>
              </div>
              <p className="text-slate-600 font-medium leading-relaxed">
                bKash, Nagad, USDT (BEP-20) এবং GRAM ডিপোজিট চালু আছে! অর্ডার করলেই লাইভ ডেলিভারি শুরু হবে ⚡
              </p>
            </div>
          )}
        </header>

        {/* Global Floating Toast */}
        {toast && (
          <div className="fixed top-[72px] left-1/2 -translate-x-1/2 z-50 w-[calc(100%-28px)] max-w-[396px]">
            <div
              className={`px-3.5 py-2.5 rounded-2xl text-[12px] font-bold flex items-center justify-between gap-2 shadow-xl border ${
                toast.type === 'success'
                  ? 'bg-emerald-600 text-white border-emerald-400'
                  : 'bg-rose-600 text-white border-rose-400'
              }`}
            >
              <span className="flex items-center gap-1.5">
                <Check size={14} className="shrink-0" /> {toast.text}
              </span>
              <button type="button" onClick={() => setToast(null)} className="cursor-pointer">
                <X size={14} />
              </button>
            </div>
          </div>
        )}

        {/* ==================== MAIN SCROLLABLE CONTENT ==================== */}
        <main key={activeTab} className="relative z-10 flex-1 px-3.5 pt-3.5 pb-36 space-y-4 animate-tab-in">
          {activeTab === 'home' && (
            <>
              {/* 1. RONUK HERO BANNER */}
              <RonukHeroBanner />

              {/* 2. PLACE NEW ORDER + 5-COL PLATFORM GRID */}
              <section className="space-y-2.5">
                <div className="flex items-center justify-between px-0.5">
                  <div className="flex items-center gap-2">
                    <span
                      className="w-7 h-7 rounded-xl text-white flex items-center justify-center shadow-[0_6px_14px_-4px_rgba(79,70,229,0.55)]"
                      style={{ background: 'linear-gradient(135deg, #4338CA 0%, #0EA5E9 100%)' }}
                    >
                      <ShoppingCart size={14} strokeWidth={2.5} />
                    </span>
                    <h2 className="text-[13.5px] font-black tracking-wide text-[#0F172A] uppercase">
                      PLACE NEW ORDER
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab('funds')}
                    className="px-2.5 py-1 rounded-full bg-indigo-50 border border-indigo-200/80 text-indigo-700 text-[11px] font-black tabular-nums cursor-pointer"
                  >
                    Bal: {formatPrice(balanceBdt)}
                  </button>
                </div>

                {showCustomPlatforms ? (
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2 px-0.5">
                      <button
                        type="button"
                        onClick={() => {
                          setShowCustomPlatforms(false);
                          handleSelectPlatform('all');
                        }}
                        className="h-9 px-3.5 rounded-xl bg-white border border-indigo-200 text-indigo-700 text-[12px] font-black flex items-center gap-1.5 shadow-xs active:scale-95 transition cursor-pointer"
                      >
                        ← Back
                      </button>
                      <span className="text-[11px] font-extrabold text-indigo-700 bg-indigo-50 px-2.5 py-1 rounded-full">
                        More Platforms ({morePlatformsList.length})
                      </span>
                    </div>

                    {morePlatformsList.length === 0 ? (
                      <div className="rounded-[18px] bg-white border border-indigo-100 p-4 text-center text-[12px] font-bold text-slate-500">
                        কোনো অতিরিক্ত প্ল্যাটফর্ম পাওয়া যায়নি।
                      </div>
                    ) : (
                      <div className="grid grid-cols-4 gap-2">
                        {morePlatformsList.map((plat) => {
                          const isActive = selectedPlatform === plat.id;
                          return (
                            <button
                              key={plat.id}
                              type="button"
                              onClick={() => handleSelectPlatform(plat.id)}
                              className={`p-2.5 rounded-[18px] flex flex-col items-center justify-center gap-1.5 transition-all duration-200 active:scale-92 cursor-pointer border ${
                                isActive
                                  ? 'bg-gradient-to-br from-[#4338CA] to-[#0EA5E9] border-indigo-400 text-white shadow-[0_10px_22px_-6px_rgba(79,70,229,0.65)] scale-[1.03]'
                                  : 'bg-white border-indigo-100/90 text-slate-800 shadow-[0_6px_16px_-8px_rgba(79,70,229,0.16)]'
                              }`}
                            >
                              <PlatformBadgeIcon platform={plat.id} logoUrl={plat.logoUrl} size={28} active={isActive} />
                              <span className="text-[9.5px] font-black truncate max-w-full leading-tight">
                                {plat.name}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="grid grid-cols-4 gap-2.5">
                    {[
                      { id: 'others', name: 'More Platforms' },
                      ...PLATFORMS.filter(
                        (plat) =>
                          plat.id !== 'all' &&
                          MAIN_PLATFORM_IDS.includes(plat.id) &&
                          !hiddenPlatforms.includes(plat.id)
                      ),
                    ].map((plat) => {
                      const isActive =
                        plat.id === 'others'
                          ? selectedPlatform === 'all' || selectedPlatform === 'others'
                          : selectedPlatform === plat.id;
                      return (
                        <button
                          key={plat.id}
                          type="button"
                          onClick={() => {
                            if (plat.id === 'others') {
                              setShowCustomPlatforms(true);
                              if (morePlatformsList.length > 0) {
                                handleSelectPlatform(morePlatformsList[0].id);
                              } else {
                                handleSelectPlatform('others');
                              }
                            } else {
                              handleSelectPlatform(plat.id);
                            }
                          }}
                          title={plat.name}
                          className={`h-[64px] rounded-[18px] flex items-center justify-center transition-all duration-200 active:scale-92 cursor-pointer border ${
                            isActive
                              ? 'bg-gradient-to-br from-[#4338CA] to-[#0EA5E9] border-indigo-400 shadow-[0_10px_22px_-6px_rgba(79,70,229,0.65)] scale-[1.03]'
                              : 'bg-white border-indigo-100/90 shadow-[0_6px_16px_-8px_rgba(79,70,229,0.16)] hover:border-indigo-200'
                          }`}
                        >
                          <PlatformBadgeIcon platform={plat.id} size={28} active={isActive} />
                        </button>
                      );
                    })}
                  </div>
                )}
              </section>

              {/* 3. QUICK SEARCH BY SERVICE ID / NAME */}
              <section className="space-y-1.5 relative">
                <div className="flex items-center justify-between px-0.5">
                  <span className="text-[10.5px] font-extrabold tracking-wider text-slate-600 uppercase flex items-center gap-1">
                    <Zap size={12} className="text-amber-500 fill-amber-400" />
                    QUICK SEARCH BY SERVICE ID / NAME
                  </span>
                  <span className="text-[9.5px] font-extrabold tracking-wider text-slate-400 uppercase">
                    LIVE SEARCH
                  </span>
                </div>

                <div className="relative">
                  <Search
                    size={16}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-indigo-500 pointer-events-none"
                  />
                  <input
                    type="text"
                    value={quickSearch}
                    onChange={(e) => setQuickSearch(e.target.value)}
                    placeholder="সার্ভিস আইডি দিয়ে সার্চ করুন"
                    className="w-full h-[46px] pl-10 pr-9 rounded-[16px] bg-white border-2 border-indigo-100 focus:border-indigo-500 focus:outline-none text-[13px] font-semibold text-slate-800 placeholder:text-slate-400 shadow-xs transition"
                  />
                  {quickSearch && (
                    <button
                      type="button"
                      onClick={() => setQuickSearch('')}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 cursor-pointer"
                    >
                      <X size={15} />
                    </button>
                  )}
                </div>

                {quickSearchResults.length > 0 && (
                  <div className="mt-1.5 bg-white rounded-[18px] border border-indigo-100 shadow-xl p-2 space-y-1.5 max-h-[240px] overflow-y-auto smm-scroll">
                    {quickSearchResults.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleQuickPickService(item)}
                        className="w-full flex items-center justify-between gap-2 p-2.5 rounded-xl hover:bg-indigo-50/80 text-left transition cursor-pointer"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <PlatformBadgeIcon platform={item.platform} size={22} />
                          <span className="px-2 py-0.5 rounded-full bg-indigo-600 text-white text-[10.5px] font-black shrink-0">
                            {item.id}
                          </span>
                          <span className="text-[11.5px] font-bold text-slate-800 truncate">
                            {item.name}
                          </span>
                        </div>
                        <span className="text-[11px] font-black text-emerald-600 shrink-0">
                          {formatPrice(item.rateBdt)}
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </section>

              {/* 4. CATEGORY SELECTION (Admin-Controlled!) */}
              <section className="space-y-1.5">
                <label className="block px-0.5 text-[10.5px] font-extrabold tracking-wider text-slate-600 uppercase">
                  1. CATEGORY SELECTION
                </label>

                <button
                  type="button"
                  onClick={() => {
                    setCategoryOpen((v) => !v);
                    setServiceOpen(false);
                  }}
                  className="w-full min-h-[54px] px-3.5 py-2.5 rounded-[18px] bg-white border border-indigo-200/80 shadow-xs flex items-center justify-between gap-2.5 text-left active:scale-[0.99] transition cursor-pointer"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="shrink-0">
                      <PlatformBadgeIcon platform={activeCategory?.platform || selectedPlatform} size={28} />
                    </span>
                    <div className="min-w-0">
                      <p className="text-[13px] font-extrabold text-slate-900 leading-snug line-clamp-2">
                        {activeCategory ? (
                          <>
                            {activeCategory.name}{' '}
                            {activeCategory.isNew && (
                              <span className="inline-block ml-1 px-1.5 py-[1px] rounded bg-amber-100 text-amber-700 text-[9px] font-black align-middle">
                                NEW
                              </span>
                            )}
                          </>
                        ) : (
                          'এই প্ল্যাটফর্মে কোনো ক্যাটাগরি নেই (Admin থেকে যোগ করুন)'
                        )}
                      </p>
                    </div>
                  </div>
                  <span className="w-7 h-7 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                    {categoryOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                  </span>
                </button>

                {categoryOpen && filteredCategories.length > 0 && (
                  <div className="bg-white rounded-[20px] border border-indigo-100 shadow-xl p-2.5 space-y-2">
                    {filteredCategories.length > 12 && (
                      <div className="relative">
                        <Search
                          size={14}
                          className="absolute left-3 top-1/2 -translate-y-1/2 text-indigo-400 pointer-events-none"
                        />
                        <input
                          type="text"
                          value={categoryInnerSearch}
                          onChange={(e) => setCategoryInnerSearch(e.target.value)}
                          placeholder={`ক্যাটাগরি খুঁজুন (${filteredCategories.length}টি)...`}
                          className="w-full h-9 pl-8 pr-3 rounded-xl bg-[#F4F7FF] border border-indigo-100 text-[12px] font-semibold text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-indigo-400"
                        />
                      </div>
                    )}
                    <div className="space-y-2 max-h-[300px] overflow-y-auto smm-scroll">
                    {visibleCategoriesInDropdown.map((cat) => {
                      const isSel = cat.id === activeCategory?.id;
                      return (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => {
                            handleSelectCategory(cat);
                            setCategoryInnerSearch('');
                          }}
                          className={`w-full p-3 rounded-[16px] flex items-center justify-between gap-2.5 text-left transition cursor-pointer border ${
                            isSel
                              ? 'bg-gradient-to-r from-[#4338CA] to-[#0EA5E9] text-white border-indigo-400 shadow-md'
                              : 'bg-[#F8FAFF] hover:bg-indigo-50/70 text-slate-800 border-indigo-100'
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span className="shrink-0">
                              <PlatformBadgeIcon platform={cat.platform} size={26} active={isSel} />
                            </span>
                            <div className="min-w-0">
                              <p className={`text-[12.5px] font-extrabold leading-snug ${isSel ? 'text-white' : 'text-slate-800'}`}>
                                {cat.name}
                              </p>
                              {cat.isNew && (
                                <span className={`inline-block mt-0.5 text-[9.5px] font-black ${isSel ? 'text-cyan-100' : 'text-slate-400'}`}>
                                  NEW
                                </span>
                              )}
                            </div>
                          </div>
                          <span
                            className={`px-2.5 py-1 rounded-full text-[10.5px] font-black shrink-0 ${
                              isSel ? 'bg-white/22 text-white' : 'bg-indigo-100/80 text-indigo-700'
                            }`}
                          >
                            {cat.services.length} টি
                          </span>
                        </button>
                      );
                    })}
                    {filteredCategories.length > visibleCategoriesInDropdown.length && (
                      <p className="text-center text-[10.5px] font-bold text-slate-400 py-1.5">
                        আরো {filteredCategories.length - visibleCategoriesInDropdown.length}টি ক্যাটাগরি আছে — উপরে সার্চ করে খুঁজুন 🔍
                      </p>
                    )}
                    </div>
                  </div>
                )}
              </section>

              {/* 5. SERVICE SELECTION (Admin-Controlled!) */}
              <section className="space-y-1.5">
                <label className="block px-0.5 text-[10.5px] font-extrabold tracking-wider text-slate-600 uppercase">
                  2. SERVICE SELECTION
                </label>

                <button
                  type="button"
                  onClick={() => {
                    setServiceOpen((v) => !v);
                    setCategoryOpen(false);
                  }}
                  className="w-full min-h-[54px] px-3.5 py-2.5 rounded-[18px] bg-[#EEF2FF] border border-indigo-200 shadow-xs flex items-center justify-between gap-2 text-left active:scale-[0.99] transition cursor-pointer"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="shrink-0">
                      <PlatformBadgeIcon platform={activeCategory?.platform || selectedPlatform} size={26} />
                    </span>
                    {activeService ? (
                      <>
                        <span className="px-2.5 py-1 rounded-full bg-gradient-to-r from-[#4338CA] to-[#0EA5E9] text-white text-[11px] font-black shrink-0">
                          {activeService.id}
                        </span>
                        <p className="text-[12.5px] font-extrabold text-slate-900 leading-snug line-clamp-2">
                          {activeService.name}
                        </p>
                      </>
                    ) : (
                      <p className="text-[12.5px] font-extrabold text-slate-700">
                        সার্ভিস বেছে নিতে চাপ দিন
                      </p>
                    )}
                  </div>
                  <span className="w-7 h-7 rounded-full bg-white text-indigo-600 flex items-center justify-center shrink-0 shadow-xs">
                    {serviceOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                  </span>
                </button>

                {serviceOpen && activeCategory && (
                  <div className="bg-white rounded-[20px] border border-indigo-100 shadow-xl p-2.5 space-y-2.5">
                    <div className="relative">
                      <Search
                        size={15}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                      />
                      <input
                        type="text"
                        value={serviceInnerSearch}
                        onChange={(e) => setServiceInnerSearch(e.target.value)}
                        placeholder="সার্ভিস খুঁজুন..."
                        className="w-full h-10 pl-9 pr-3 rounded-xl bg-[#F4F7FF] border border-indigo-200 text-[12px] font-semibold text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-indigo-500"
                      />
                    </div>

                    <div className="max-h-[300px] overflow-y-auto smm-scroll space-y-2">
                      {visibleServicesInDropdown.map((srv) => {
                        const isSel = srv.id === activeService?.id;
                        const isFav = Boolean(favorites[srv.id]);
                        return (
                          <div
                            key={srv.id}
                            onClick={() => handleSelectService(srv)}
                            className={`p-3 rounded-[16px] border transition cursor-pointer ${
                              isSel
                                ? 'bg-gradient-to-br from-[#4338CA] to-[#0EA5E9] text-white border-indigo-400 shadow-md'
                                : 'bg-[#F8FAFF] hover:bg-indigo-50/70 text-slate-800 border-indigo-100'
                            }`}
                          >
                            <div className="flex items-start gap-2.5">
                              <div className="flex flex-col items-center gap-1 shrink-0 pt-0.5">
                                <PlatformBadgeIcon
                                  platform={activeCategory.platform}
                                  size={26}
                                  active={isSel}
                                />
                                <span
                                  className={`px-2 py-0.5 rounded-full text-[10px] font-black ${
                                    isSel ? 'bg-white/25 text-white' : 'bg-indigo-100 text-indigo-700'
                                  }`}
                                >
                                  {srv.id}
                                </span>
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-start justify-between gap-2">
                                  <p className={`text-[12px] font-extrabold leading-snug ${isSel ? 'text-white' : 'text-slate-900'}`}>
                                    {srv.name}
                                  </p>
                                  <button
                                    type="button"
                                    onClick={(e) => toggleFavorite(e, srv.id)}
                                    className="shrink-0 p-1 rounded-full cursor-pointer"
                                  >
                                    <Heart
                                      size={15}
                                      className={
                                        isFav
                                          ? 'fill-rose-500 text-rose-500'
                                          : isSel
                                          ? 'text-white/80'
                                          : 'text-slate-400'
                                      }
                                    />
                                  </button>
                                </div>
                                <div className="mt-2">
                                  <span
                                    className={`inline-block px-2.5 py-1 rounded-lg text-[11px] font-black ${
                                      isSel
                                        ? 'bg-white/20 text-white'
                                        : 'bg-emerald-50 text-emerald-700 border border-emerald-200/80'
                                    }`}
                                  >
                                    {formatPrice(srv.rateBdt)} per 1000
                                  </span>
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </section>

              {/* 6. SERVICE STATS CARD */}
              {activeService && (
                <section className="rounded-[20px] bg-white border border-indigo-100 shadow-xs divide-y divide-slate-100 overflow-hidden">
                  <div className="flex items-center justify-between px-4 py-3">
                    <div className="flex items-center gap-2 text-slate-500">
                      <Tag size={14} className="text-slate-400" />
                      <span className="text-[11px] font-extrabold tracking-wide uppercase">RATE (1000)</span>
                    </div>
                    <span className="text-[15px] font-black text-rose-600 tabular-nums">
                      {formatPrice(activeService.rateBdt)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between px-4 py-3">
                    <div className="flex items-center gap-2 text-slate-500">
                      <ArrowLeftRight size={14} className="text-slate-400" />
                      <span className="text-[11px] font-extrabold tracking-wide uppercase">LIMIT (MIN-MAX)</span>
                    </div>
                    <span className="text-[13.5px] font-black text-slate-900 tabular-nums">
                      {activeService.min} - {activeService.max}
                    </span>
                  </div>
                  <div className="flex items-center justify-between px-4 py-3">
                    <div className="flex items-center gap-2 text-slate-500">
                      <Clock size={14} className="text-slate-400" />
                      <span className="text-[11px] font-extrabold tracking-wide uppercase">AVERAGE TIME</span>
                    </div>
                    {checkingAvgTime ? (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 text-indigo-600 text-[11.5px] font-extrabold border border-indigo-100">
                        <Loader2 size={12} className="animate-spin" /> Checking...
                      </span>
                    ) : (
                      <span
                        className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-[11.5px] font-extrabold border ${
                          activeService.isInstant
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : 'bg-indigo-50 text-indigo-700 border-indigo-100'
                        }`}
                      >
                        {!activeService.isInstant && <Clock size={11.5} />}
                        <span>{activeService.avgTime}</span>
                      </span>
                    )}
                  </div>
                </section>
              )}

              {/* 7. CHECK RECENT ORDERS ACCORDION */}
              <section className="rounded-[18px] bg-[#EEF2FF] border border-indigo-200/80 overflow-hidden">
                <button
                  type="button"
                  onClick={() => setRecentOrdersOpen((v) => !v)}
                  className="w-full px-3.5 py-3 flex items-center justify-between gap-2 cursor-pointer"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="w-7 h-7 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center">
                      <CheckCircle2 size={16} strokeWidth={2.6} />
                    </span>
                    <span className="text-[13px] font-extrabold text-slate-900">Check Recent Orders</span>
                  </div>
                  <ChevronDown
                    size={16}
                    className={`text-slate-500 transition-transform duration-200 ${
                      recentOrdersOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {recentOrdersOpen && (
                  <div className="px-3.5 pb-3 space-y-2 border-t border-indigo-200/60 pt-2.5 bg-white/80">
                    {orders.slice(0, 3).map((ord) => (
                      <div
                        key={ord.id}
                        className="flex items-center justify-between gap-2 text-[11.5px] bg-white px-3 py-2 rounded-xl border border-indigo-100"
                      >
                        <div className="min-w-0">
                          <p className="font-extrabold text-slate-800 truncate">
                            {ord.id} · {ord.serviceName}
                          </p>
                          <p className="text-[10px] font-semibold text-slate-400">
                            Qty: {ord.quantity} · {ord.createdAt}
                          </p>
                        </div>
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-emerald-50 text-emerald-700 shrink-0">
                          {ord.status}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </section>

              {/* 8. TARGET LINK, QUANTITY, TOTAL CHARGE & CONFIRM ORDER */}
              <form onSubmit={handleConfirmOrder} className="space-y-3.5">
                <div className="space-y-1.5">
                  <label className="block px-0.5 text-[10.5px] font-extrabold tracking-wider text-slate-600 uppercase">
                    3. TARGET LINK <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={targetLink}
                    onChange={(e) => setTargetLink(e.target.value)}
                    placeholder="Paste target link here..."
                    className="w-full h-[48px] px-4 rounded-[16px] bg-white border border-indigo-200/80 focus:border-indigo-500 focus:outline-none text-[13px] font-semibold text-slate-800 placeholder:text-slate-400 shadow-xs"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block px-0.5 text-[10.5px] font-extrabold tracking-wider text-slate-600 uppercase">
                    4. ORDER QUANTITY <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="number"
                    inputMode="numeric"
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    placeholder="e.g. 500"
                    className="w-full h-[48px] px-4 rounded-[16px] bg-white border border-indigo-200/80 focus:border-indigo-500 focus:outline-none text-[13.5px] font-bold text-slate-900 placeholder:text-slate-400 shadow-xs"
                  />
                  {activeService && (
                    <p className="px-1 text-[10.5px] font-bold text-slate-400">
                      Min: {activeService.min} - Max: {activeService.max}
                    </p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <label className="block px-0.5 text-[10.5px] font-extrabold tracking-wider text-slate-600 uppercase">
                    TOTAL CHARGE
                  </label>
                  <div className="w-full h-[54px] px-4 rounded-[16px] bg-[#EBF0FF] border border-indigo-200/80 flex items-center">
                    <span className="text-[19px] font-black text-slate-900 tabular-nums">
                      {formatPrice(totalChargeBdt)}
                    </span>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submittingOrder}
                  className={`w-full h-[52px] rounded-[18px] text-white font-black text-[14px] tracking-wide uppercase flex items-center justify-center gap-2 transition ${
                    submittingOrder
                      ? 'opacity-80 cursor-not-allowed pointer-events-none'
                      : 'active:scale-[0.98] cursor-pointer'
                  }`}
                  style={{
                    background: submittingOrder
                      ? 'linear-gradient(100deg, #4F46E5 0%, #0284C7 100%)'
                      : 'linear-gradient(100deg, #4338CA 0%, #6366F1 48%, #0EA5E9 100%)',
                    boxShadow:
                      '0 12px 24px -8px rgba(79,70,229,0.65), inset 0 1.5px 0 rgba(255,255,255,0.45)',
                  }}
                >
                  {submittingOrder ? (
                    <>
                      <Loader2 size={18} strokeWidth={2.6} className="animate-spin" />
                      <span>PROCESSING ORDER...</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle2 size={18} strokeWidth={2.5} />
                      <span>CONFIRM ORDER</span>
                    </>
                  )}
                </button>
              </form>

              {/* Order Success Popup Modal */}
              {orderSuccessModal && (
                <ModalPortal onClose={() => setOrderSuccessModal(null)}>
                  <div
                    className="w-full max-w-[360px] rounded-[28px] bg-white border border-emerald-100 p-5 shadow-2xl space-y-4 text-center max-h-[88dvh] overflow-y-auto"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div
                      className="w-16 h-16 mx-auto rounded-full flex items-center justify-center text-white shadow-lg"
                      style={{ background: 'linear-gradient(135deg, #059669 0%, #10B981 55%, #0EA5E9 100%)' }}
                    >
                      <CheckCircle2 size={32} strokeWidth={2.4} />
                    </div>

                    <div className="space-y-1">
                      <span className="inline-block px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[10.5px] font-black uppercase tracking-wider">
                        ORDER CONFIRMED
                      </span>
                      <h3 className="text-[17px] font-black text-slate-900">
                        অর্ডার সফলভাবে সাবমিট হয়েছে!
                      </h3>
                      <p className="text-[11.5px] font-medium text-slate-500 leading-relaxed">
                        আপনার অর্ডারটি প্রসেসিংয়ে পাঠানো হয়েছে। Orders ট্যাব থেকে লাইভ স্ট্যাটাস দেখতে পারবেন।
                      </p>
                    </div>

                    <div className="rounded-2xl bg-[#F4F7FF] border border-indigo-100 p-3.5 text-left space-y-2 text-[11.5px]">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-slate-500 font-bold">Order ID:</span>
                        <span className="font-mono font-black text-indigo-700">{orderSuccessModal.id}</span>
                      </div>
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-slate-500 font-bold shrink-0">সার্ভিস:</span>
                        <span className="font-extrabold text-slate-900 text-right line-clamp-2">
                          {orderSuccessModal.serviceName}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-slate-500 font-bold">পরিমাণ (Qty):</span>
                        <span className="font-black text-slate-900 tabular-nums">
                          {Number(orderSuccessModal.quantity).toLocaleString()}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-slate-500 font-bold">মোট চার্জ:</span>
                        <span className="font-black text-rose-600 tabular-nums">
                          {formatPrice(orderSuccessModal.chargeBdt)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-indigo-100">
                        <span className="text-slate-500 font-bold">অবশিষ্ট ব্যালেন্স:</span>
                        <span className="font-black text-emerald-600 tabular-nums">
                          {formatPrice(orderSuccessModal.newBalanceBdt)}
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2.5 pt-1">
                      <button
                        type="button"
                        onClick={() => {
                          setOrderSuccessModal(null);
                          setActiveTab('orders');
                        }}
                        className="h-11 rounded-2xl text-white font-black text-[12px] cursor-pointer active:scale-95 transition"
                        style={{ background: 'linear-gradient(100deg, #4338CA 0%, #0EA5E9 100%)' }}
                      >
                        অর্ডার দেখুন
                      </button>
                      <button
                        type="button"
                        onClick={() => setOrderSuccessModal(null)}
                        className="h-11 rounded-2xl bg-slate-100 text-slate-700 font-black text-[12px] cursor-pointer active:scale-95 transition"
                      >
                        ঠিক আছে
                      </button>
                    </div>
                  </div>
                </ModalPortal>
              )}
            </>
          )}

          {activeTab === 'orders' && (
            <OrdersPage
              orders={orders}
              formatPrice={formatPrice}
              onLiveSyncOrders={async () => {
                try {
                  const res = await apiJson(`/api/orders/live-sync?userId=${encodeURIComponent(tgUser.id)}`);
                  if (res?.success) {
                    if (Array.isArray(res.orders)) setOrders(res.orders);
                    if (res.user) setBalanceBdt(Number(res.user.balanceBdt || 0));
                  }
                } catch (_) {}
              }}
              onRefreshToast={async () => {
                try {
                  const res = await apiJson(`/api/orders/live-sync?userId=${encodeURIComponent(tgUser.id)}`);
                  if (res?.success) {
                    if (Array.isArray(res.orders)) setOrders(res.orders);
                    if (res.user) setBalanceBdt(Number(res.user.balanceBdt || 0));
                  }
                } catch (_) {
                  await loadBootstrap();
                }
                showToast('success', 'লাইভ API অর্ডার স্ট্যাটাস আপডেট হয়েছে ✅');
              }}
            />
          )}

          {activeTab === 'premium' && (
            <PremiumPage
              premiumProducts={premiumProducts}
              balanceBdt={balanceBdt}
              formatPrice={formatPrice}
              onBuyPremium={handleBuyPremium}
              onGoToOrders={() => {
                loadBootstrap();
                setActiveTab('orders');
              }}
            />
          )}

          {activeTab === 'funds' && (
            <FundsPage
              tgUser={tgUser}
              balanceBdt={balanceBdt}
              selectedCurrency={selectedCurrency}
              formatPrice={formatPrice}
              paymentMethods={paymentMethods}
              deposits={deposits}
              cryptoRates={cryptoRates}
              onSubmitDeposit={handleSubmitDeposit}
              onAutoDepositSuccess={(data) => {
                if (data?.deposit) setDeposits((prev) => [data.deposit, ...prev]);
                if (data?.user) {
                  setBalanceBdt(Number(data.user.balanceBdt || 0));
                  setTotalDepositBdt(Number(data.user.totalDepositBdt || 0));
                }
                showToast('success', `⚡ অটো-ডিপোজিট সফল! +৳${Number(data?.amountBdt || 0).toFixed(2)} যোগ হয়েছে।`);
              }}
            />
          )}

          {activeTab === 'settings' && (
            <SettingsPage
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
              onNavigate={(t) => setActiveTab(t)}
              onSelectFavoriteService={(srv) => {
                setSelectedPlatform('all');
                setSelectedCategoryId(srv.categoryId);
                setSelectedServiceId(srv.id);
                setActiveTab('home');
              }}
            />
          )}
        </main>

        {/* Force-Join Mandatory Channel Verification Popup Card */}
        {forceJoin.required && (forceJoin.channels || []).length > 0 && (
          <ModalPortal>
            <div
              className="w-full max-w-[370px] rounded-[28px] bg-white border border-indigo-100 p-5 shadow-2xl space-y-4 max-h-[90dvh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="text-center space-y-1.5">
                <div
                  className="w-16 h-16 mx-auto rounded-[22px] flex items-center justify-center text-white shadow-lg"
                  style={{ background: 'linear-gradient(135deg, #4338CA 0%, #0EA5E9 100%)' }}
                >
                  <ShieldCheck size={30} strokeWidth={2.3} />
                </div>
                <span className="inline-block px-3 py-0.5 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-700 text-[10px] font-black uppercase tracking-wider">
                  CHANNEL VERIFICATION REQUIRED
                </span>
                <h3 className="text-[17.5px] font-black text-slate-900">
                  চ্যানেলে জয়েন করে ভেরিফাই করুন
                </h3>
                <p className="text-[11.5px] font-semibold text-slate-500 leading-relaxed">
                  {BRAND_NAME} ব্যবহার করতে নিচের সবগুলো অফিসিয়াল চ্যানেলে জয়েন করে <b>Verify</b> বাটনে ক্লিক করুন।
                </p>
              </div>

              <div className="space-y-2">
                {forceJoin.channels.map((ch, idx) => (
                  <div
                    key={ch.id || idx}
                    className={`rounded-2xl p-3 border flex items-center justify-between gap-2.5 transition ${
                      ch.joined
                        ? 'bg-emerald-50/70 border-emerald-200'
                        : 'bg-[#F4F7FF] border-indigo-200/80'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className={`w-9 h-9 rounded-xl flex items-center justify-center text-[12px] font-black shrink-0 ${
                          ch.joined
                            ? 'bg-emerald-500 text-white'
                            : 'bg-gradient-to-br from-indigo-600 to-cyan-500 text-white'
                        }`}
                      >
                        {ch.joined ? <Check size={16} strokeWidth={3} /> : idx + 1}
                      </span>
                      <div className="min-w-0">
                        <p className="text-[13px] font-black text-slate-900 truncate">{ch.title}</p>
                        <p
                          className={`text-[10px] font-extrabold ${
                            ch.joined ? 'text-emerald-600' : 'text-rose-500'
                          }`}
                        >
                          {ch.joined ? '✓ জয়েন করা আছে' : '• জয়েন করা হয়নি'}
                        </p>
                      </div>
                    </div>

                    {ch.joined ? (
                      <span className="px-2.5 py-1.5 rounded-xl bg-emerald-100 text-emerald-700 text-[10.5px] font-black shrink-0">
                        Joined ✓
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => openTelegramChannelLink(ch.url)}
                        className="px-3.5 py-2 rounded-xl text-white text-[11px] font-black shadow-sm active:scale-95 transition cursor-pointer shrink-0"
                        style={{ background: 'linear-gradient(100deg, #4338CA 0%, #0EA5E9 100%)' }}
                      >
                        Join ↗
                      </button>
                    )}
                  </div>
                ))}
              </div>

              {forceJoinErr && (
                <div className="rounded-2xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-[11.5px] font-bold text-rose-700 text-center">
                  {forceJoinErr}
                </div>
              )}

              <button
                type="button"
                disabled={verifyingForceJoin}
                onClick={handleVerifyForceJoin}
                className="w-full h-12 rounded-2xl text-white font-black text-[13.5px] flex items-center justify-center gap-2 shadow-lg active:scale-[0.98] transition cursor-pointer disabled:opacity-70"
                style={{ background: 'linear-gradient(100deg, #059669 0%, #10B981 55%, #0EA5E9 100%)' }}
              >
                {verifyingForceJoin ? (
                  <>
                    <Loader2 size={17} className="animate-spin" />
                    <span>Verifying Membership...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 size={17} strokeWidth={2.5} />
                    <span>Verify & Continue</span>
                  </>
                )}
              </button>
            </div>
          </ModalPortal>
        )}

        {/* ==================== GLOSSY 3D INDIGO-CYAN FLOATING BOTTOM NAV (SOFT SLIDING PILL) ==================== */}
        <nav className="fixed bottom-2.5 left-1/2 -translate-x-1/2 z-40 w-[calc(100%-18px)] max-w-[412px]">
          <div
            className="relative h-[64px] px-2 rounded-[26px] grid grid-cols-5 items-center border border-white/35 overflow-visible"
            style={{
              background: 'linear-gradient(135deg, #312E81 0%, #4F46E5 52%, #0EA5E9 100%)',
              boxShadow:
                '0 14px 30px -8px rgba(67,56,202,0.62), inset 0 1.5px 0 rgba(255,255,255,0.45)',
            }}
          >
            {/* Soft Sliding Glass Pill Indicator */}
            {(() => {
              const tabOrder = ['orders', 'premium', 'home', 'funds', 'settings'];
              const idx = Math.max(0, tabOrder.indexOf(activeTab));
              return (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1.5 bottom-1.5 rounded-[20px] bg-white/18 backdrop-blur-md border border-white/30 shadow-[inset_0_1px_0_rgba(255,255,255,0.45)] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
                  style={{
                    width: 'calc((100% - 16px) / 5)',
                    left: `calc(8px + ${idx} * ((100% - 16px) / 5))`,
                    opacity: activeTab === 'home' ? 0 : 1,
                  }}
                />
              );
            })()}
            {[
              { id: 'orders', label: 'ORDERS', icon: FileText },
              { id: 'premium', label: 'PREMIUM', icon: Crown },
              { id: 'home', label: 'HOME', icon: Home, isCenter: true },
              { id: 'funds', label: 'FUNDS', icon: Wallet },
              { id: 'settings', label: 'SETTINGS', icon: Settings },
            ].map((item) => {
              const Icon = item.icon;
              const isAct = activeTab === item.id;

              if (item.isCenter) {
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveTab(item.id)}
                    className="relative z-10 flex flex-col items-center justify-center -mt-4 cursor-pointer active:scale-95 transition-transform duration-300"
                  >
                    <span
                      className={`w-[54px] h-[54px] rounded-full flex items-center justify-center border-2 border-white/85 transition-all duration-300 ease-out ${
                        isAct
                          ? 'scale-105 shadow-[0_10px_24px_-4px_rgba(14,165,233,0.8)]'
                          : 'scale-95 opacity-90'
                      }`}
                      style={{
                        background:
                          'radial-gradient(circle at 35% 25%, #A5F3FC 0%, #38BDF8 45%, #4338CA 100%)',
                      }}
                    >
                      <Icon size={24} strokeWidth={2.5} className="text-white drop-shadow-xs" />
                    </span>
                    <span className="mt-0.5 text-[9px] font-black tracking-wider text-white">
                      {item.label}
                    </span>
                  </button>
                );
              }

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`relative z-10 flex flex-col items-center justify-center gap-1 py-1 rounded-2xl transition-all duration-300 ease-out cursor-pointer active:scale-92 ${
                    isAct ? 'text-white -translate-y-0.5 scale-[1.04]' : 'text-white/78 hover:text-white'
                  }`}
                >
                  <Icon size={19} strokeWidth={isAct ? 2.6 : 2.1} />
                  <span className="text-[8.5px] font-black tracking-wider">{item.label}</span>
                </button>
              );
            })}
          </div>
        </nav>
      </div>
    </div>
  );
}
