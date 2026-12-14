require('dotenv').config();
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const express = require('express');
const cors = require('cors');
const axios = require('axios');
const { createClient } = require('@supabase/supabase-js');
const TelegramBot = require('node-telegram-bot-api');

const PORT = Number(process.env.PORT || 3000);
const BRAND_NAME = 'Ꮢᴏɴᴜᴋ Sᴍᴍ Ꮲᴀɴᴇʟ';
const SUPABASE_URL = String(process.env.SUPABASE_URL || '').trim();
const SUPABASE_KEY = String(
  process.env.SUPABASE_SECRET_KEY ||
  process.env.SUPABASE_SERVICE_ROLE_KEY ||
  process.env.SUPABASE_KEY ||
  process.env.SUPABASE_ANON_KEY ||
  ''
).trim();
const BOT_TOKEN = String(process.env.BOT_TOKEN || '').trim();
const RAW_APP_URL = String(process.env.APP_URL || process.env.RENDER_EXTERNAL_URL || '').trim().replace(/\/+$/, '');
const APP_URL = (!RAW_APP_URL || RAW_APP_URL.includes('YOUR-RENDER-URL'))
  ? 'https://ronuk-smm-panel.onrender.com'
  : RAW_APP_URL;
const ADMIN_USERNAME = String(process.env.ADMIN_USERNAME || 'ronukadmin').trim();
const ADMIN_PASSWORD = String(process.env.ADMIN_PASSWORD || 'Ronuk@2026#Admin').trim();
const ADMIN_SECRET_PATH = '/rnk-admin-vault-99x';
const TRUSTPAY_BASE_URL = String(process.env.TRUSTPAY_BASE_URL || 'https://trustpay-bot.com').trim().replace(/\/+$/, '');
const TRUSTPAY_API_KEY = String(process.env.TRUSTPAY_API_KEY || '').trim();
const TRUSTPAY_WEBHOOK_SECRET = String(process.env.TRUSTPAY_WEBHOOK_SECRET || '').trim();
const USDT_RATE_BDT = Number(process.env.USDT_RATE_BDT || 125);
const GRAM_RATE_BDT = Number(process.env.GRAM_RATE_BDT || 2.5);
const TOKEN_SIGN_SECRET = crypto
  .createHash('sha256')
  .update(`${BOT_TOKEN || 'ronuk'}:${ADMIN_PASSWORD}:vault_v1`)
  .digest('hex');

function safeEqualStr(a, b) {
  const bufA = Buffer.from(String(a || ''), 'utf8');
  const bufB = Buffer.from(String(b || ''), 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

const revokedAdminTokens = new Set();
const adminLoginAttempts = new Map(); // ip -> { count, resetAt }
const pendingAdminOtps = new Map(); // challengeId -> { username, otp, expiresAt, attempts, ip }
const DEFAULT_ADMIN_OTP_TG_ID = String(process.env.ADMIN_OTP_TG_ID || '8799135330').trim();

function maskTelegramId(tgId) {
  const s = String(tgId || '').trim();
  if (s.length <= 5) return '***';
  return `${s.slice(0, 3)}***${s.slice(-3)}`;
}

function maskSecretKey(k) {
  const s = String(k || '').trim();
  if (!s) return '';
  if (s.length <= 10) return '****';
  return `${s.slice(0, 8)}****${s.slice(-4)}`;
}

const DEFAULT_SMM_PROVIDER = {
  name: 'SmmZeo',
  apiUrl: String(process.env.SMM_PROVIDER_URL || 'https://smmzeo.shop/api.v2').trim(),
  apiKey: String(process.env.SMM_PROVIDER_API_KEY || '').trim(),
  enabled: false,
  currency: 'BDT',
  usdToBdt: 125,
  profitPercent: 20,
  autoForwardOrders: true,
  hideManualServices: true,
  lastSyncAt: '',
  syncedCount: 0,
  syncedCategoriesCount: 0,
  lastBalance: null,
};

let providerCategoriesCache = [];

function detectPlatformFromText(catName = '', srvName = '') {
  const cat = String(catName || '').toLowerCase();
  const txt = `${cat} ${String(srvName || '').toLowerCase()}`;
  // Check category name first for accuracy (avoid false positives like "instant" matching "insta")
  const match = (re) => re.test(cat) || re.test(txt);

  if (/\bfacebook\b|\bfb\b/.test(cat)) return 'facebook';
  if (/\binstagram\b|\binsta\b|\big\b/.test(cat)) return 'instagram';
  if (/\byoutube\b|\byt\b/.test(cat)) return 'youtube';
  if (/\btiktok\b|\btik\s*tok\b/.test(cat)) return 'tiktok';
  if (/\btelegram\b|\btg\b/.test(cat)) return 'telegram';
  if (/\btwitter\b|\bx\s*[-|(]|\btweet\b/.test(cat)) return 'twitter';
  if (/\bwhatsapp\b/.test(cat)) return 'whatsapp';

  // Extra API platforms (shown cleanly under "More" with real official logos!)
  if (match(/\bspotify\b/)) return 'spotify';
  if (match(/\bsnapchat\b/)) return 'snapchat';
  if (match(/\bthreads\b/)) return 'threads';
  if (match(/\blinkedin\b/)) return 'linkedin';
  if (match(/\btwitch\b/)) return 'twitch';
  if (match(/\bkick\b/)) return 'kick';
  if (match(/\bshopee\b/)) return 'shopee';
  if (match(/\bdiscord\b/)) return 'discord';
  if (match(/\bpinterest\b/)) return 'pinterest';
  if (match(/\breddit\b/)) return 'reddit';
  if (match(/\bsoundcloud\b/)) return 'soundcloud';
  if (match(/\bkwai\b/)) return 'kwai';
  if (match(/\blikee\b/)) return 'likee';
  if (match(/\bvk\b|vkontakte/)) return 'vk';
  if (match(/\bvimeo\b/)) return 'vimeo';
  if (match(/\bquora\b/)) return 'quora';
  if (match(/\bwebsite\b|\btraffic\b|\bseo\b|\bgoogle\b/)) return 'seo';

  // Fallback check on full text for main platforms
  if (/\bfacebook\b/.test(txt)) return 'facebook';
  if (/\binstagram\b/.test(txt)) return 'instagram';
  if (/\byoutube\b/.test(txt)) return 'youtube';
  if (/\btiktok\b/.test(txt)) return 'tiktok';
  if (/\btelegram\b/.test(txt)) return 'telegram';
  if (/\btwitter\b/.test(txt)) return 'twitter';
  if (/\bwhatsapp\b/.test(txt)) return 'whatsapp';

  return 'others';
}

function getSmmProviderConfig() {
  const s = getSettings();
  const saved = s.smmProvider || {};
  return {
    ...DEFAULT_SMM_PROVIDER,
    ...saved,
    apiUrl: String(saved.apiUrl || DEFAULT_SMM_PROVIDER.apiUrl).trim(),
    apiKey: String(saved.apiKey || DEFAULT_SMM_PROVIDER.apiKey).trim(),
  };
}

function getPublicProviderSummary() {
  const cfg = getSmmProviderConfig();
  return {
    name: cfg.name,
    apiUrl: cfg.apiUrl,
    hasApiKey: Boolean(cfg.apiKey),
    maskedApiKey: maskSecretKey(cfg.apiKey),
    enabled: Boolean(cfg.enabled),
    currency: cfg.currency || 'BDT',
    usdToBdt: Number(cfg.usdToBdt || 125),
    profitPercent: Number(cfg.profitPercent ?? 20),
    autoForwardOrders: cfg.autoForwardOrders !== false,
    hideManualServices: Boolean(cfg.hideManualServices),
    lastSyncAt: cfg.lastSyncAt || '',
    syncedCount: providerCategoriesCache.reduce((a, c) => a + (c.services?.length || 0), 0) || Number(cfg.syncedCount || 0),
    syncedCategoriesCount: providerCategoriesCache.length || Number(cfg.syncedCategoriesCount || 0),
    lastBalance: cfg.lastBalance,
  };
}

async function callSmmProvider(params = {}, overrideCfg = null) {
  const cfg = overrideCfg || getSmmProviderConfig();
  if (!cfg.apiUrl || !cfg.apiKey) {
    return { ok: false, error: 'SMM Provider API URL বা API Key সেট করা নেই।' };
  }
  try {
    const body = new URLSearchParams({ key: cfg.apiKey, ...params }).toString();
    const resp = await axios.post(cfg.apiUrl, body, {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'Accept': 'application/json',
        'User-Agent': 'RonukSmmPanel/2.0',
      },
      timeout: 25000,
    });
    if (resp.data && (resp.data.error || resp.data.status === 'error' || resp.data.status === 'fail')) {
      return {
        ok: false,
        error: String(resp.data.error || resp.data.message || 'Provider API returned an error'),
        data: resp.data,
      };
    }
    return { ok: true, data: resp.data };
  } catch (err) {
    const msg = err?.response?.data?.error || err?.response?.data?.message || err?.message || 'Provider API connection failed';
    return { ok: false, error: String(msg) };
  }
}

async function syncSmmProviderCatalog(overrideCfg = null) {
  const cfg = overrideCfg || getSmmProviderConfig();
  if (!cfg.apiUrl || !cfg.apiKey) {
    return { ok: false, error: 'প্রথমে Provider API URL এবং API Key দিন।' };
  }

  const [balRes, srvRes] = await Promise.all([
    callSmmProvider({ action: 'balance' }, cfg),
    callSmmProvider({ action: 'services' }, cfg),
  ]);

  const rawServicesList = Array.isArray(srvRes.data)
    ? srvRes.data
    : (Array.isArray(srvRes.data?.services) ? srvRes.data.services : (Array.isArray(srvRes.data?.data) ? srvRes.data.data : null));

  if (!srvRes.ok || !rawServicesList) {
    return { ok: false, error: srvRes.error || 'Provider থেকে সার্ভিস লোড করা যায়নি।' };
  }

  const detectedCurrency = String(balRes.ok && balRes.data?.currency ? balRes.data.currency : cfg.currency || 'USD').toUpperCase();
  const liveBalance = balRes.ok && balRes.data?.balance !== undefined ? String(balRes.data.balance) : cfg.lastBalance;
  const currencyMultiplier = detectedCurrency === 'BDT' ? 1 : Number(cfg.usdToBdt || 125);
  const profitMult = 1 + Math.max(0, Number(cfg.profitPercent || 0)) / 100;

  const catMap = new Map();
  let totalServices = 0;

  for (const item of rawServicesList) {
    const sid = Number(item?.service ?? item?.id);
    const sname = String(item?.name || '').trim();
    const cname = String(item?.category || 'General Services').trim();
    const rawRate = parseFloat(item?.rate);
    if (!Number.isFinite(sid) || !sname || !Number.isFinite(rawRate) || rawRate <= 0) continue;

    const platform = detectPlatformFromText(cname, sname);
    const catKey = `${platform}::${cname}`;
    if (!catMap.has(catKey)) {
      const slug = cname.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 32) || 'cat';
      catMap.set(catKey, {
        id: `api-${platform}-${slug}-${catMap.size + 1}`,
        platform,
        name: cname,
        isNew: /new|ᴺᴱᵂ/i.test(cname),
        isPremium: /real|non[\s-]?drop|refill/i.test(cname),
        isProvider: true,
        services: [],
      });
    }

    const finalRateBdt = Math.max(0.01, Number((rawRate * currencyMultiplier * profitMult).toFixed(2)));
    const rawTime = String(item?.time || item?.average_time || '').trim();
    const isInstant = /instant|fast/i.test(rawTime || sname);
    catMap.get(catKey).services.push({
      id: sid,
      providerServiceId: sid,
      name: sname,
      rateBdt: finalRateBdt,
      min: Math.max(1, parseInt(item?.min, 10) || 10),
      max: Math.max(10, parseInt(item?.max, 10) || 100000),
      avgTime: rawTime || (isInstant ? 'Instant ⚡' : 'Auto API'),
      isInstant,
      refill: Boolean(item?.refill),
      cancel: Boolean(item?.cancel),
    });
    totalServices += 1;
  }

  providerCategoriesCache = Array.from(catMap.values());

  const currentSettings = getSettings();
  const nextProvider = {
    ...cfg,
    currency: detectedCurrency,
    lastBalance: liveBalance,
    lastSyncAt: formatBdTime(),
    syncedCount: totalServices,
    syncedCategoriesCount: providerCategoriesCache.length,
  };
  await dbSet('settings', 'main', {
    ...currentSettings,
    smmProvider: nextProvider,
  });

  return {
    ok: true,
    balance: liveBalance,
    currency: detectedCurrency,
    categoriesCount: providerCategoriesCache.length,
    servicesCount: totalServices,
    provider: getPublicProviderSummary(),
  };
}

function getAllEffectiveCategories() {
  const cfg = getSmmProviderConfig();
  const manualCats = Array.from(memStore.categories.values());
  if (cfg.enabled && providerCategoriesCache.length > 0) {
    // Pure API Mode: SMM catalog is 100% fetched from Provider API
    return providerCategoriesCache;
  }
  return manualCats;
}

const userOrderSyncTimestamps = new Map(); // userId -> lastSyncMs

async function syncActiveProviderOrders(filterUserId = null) {
  const cfg = getSmmProviderConfig();
  if (!cfg.enabled || !cfg.apiUrl || !cfg.apiKey) return { checked: 0, updated: 0 };

  if (filterUserId) {
    const key = String(filterUserId);
    const last = userOrderSyncTimestamps.get(key) || 0;
    if (Date.now() - last < 10000) {
      return { checked: 0, updated: 0, throttled: true };
    }
    userOrderSyncTimestamps.set(key, Date.now());
  }

  const activeOrders = Array.from(memStore.orders.values()).filter(
    (o) =>
      o.providerOrderId &&
      (o.status === 'Pending' || o.status === 'Processing') &&
      (!filterUserId || String(o.userId) === String(filterUserId))
  );
  let updated = 0;

  const batchOrders = activeOrders.slice(0, 40);
  if (batchOrders.length === 0) return { checked: 0, updated: 0 };

  // Support both batch `orders=id1,id2` and single `order=id` fallback
  let statusMap = {};
  if (batchOrders.length > 1) {
    const batchRes = await callSmmProvider(
      { action: 'status', orders: batchOrders.map((o) => o.providerOrderId).join(',') },
      cfg
    );
    if (batchRes.ok && batchRes.data && typeof batchRes.data === 'object' && !batchRes.data.status) {
      statusMap = batchRes.data;
    }
  }

  for (const ord of batchOrders) {
    let stData = statusMap[String(ord.providerOrderId)];
    if (stData && stData.error) continue;
    if (!stData || !stData.status) {
      const res = await callSmmProvider({ action: 'status', order: ord.providerOrderId }, cfg);
      if (!res.ok || !res.data || !res.data.status) continue;
      stData = res.data;
    }
    const pStatus = String(stData.status).trim();
    const low = pStatus.toLowerCase();
    let mappedStatus = ord.status;
    if (low === 'completed') mappedStatus = 'Completed';
    else if (low === 'canceled' || low === 'cancelled' || low === 'refunded') mappedStatus = 'Cancelled';
    else if (low === 'partial') mappedStatus = 'Completed';
    else if (low === 'in progress' || low === 'processing') mappedStatus = 'Processing';
    else if (low === 'pending') mappedStatus = 'Pending';

    const nextStart = stData.start_count !== undefined ? String(stData.start_count) : ord.startCount;
    const nextRemains = stData.remains !== undefined ? String(stData.remains) : ord.remains;
    const changed =
      mappedStatus !== ord.status ||
      ord.providerStatus !== pStatus ||
      nextStart !== ord.startCount ||
      nextRemains !== ord.remains;
    if (!changed) continue;

    const prevStatus = ord.status;
    ord.providerStatus = pStatus;
    if (nextStart !== undefined) ord.startCount = nextStart;
    if (nextRemains !== undefined) ord.remains = nextRemains;
    ord.updatedAt = formatBdTime();

    if (mappedStatus === 'Cancelled' && !ord.refunded) {
      const user = memStore.users.get(String(ord.userId));
      if (user) {
        user.balanceBdt = roundBdt((user.balanceBdt || 0) + Number(ord.chargeBdt || 0));
        await dbSet('users', user.userId, user);
      }
      ord.refunded = true;
    } else if (low === 'partial' && !ord.refunded && Number(stData.remains) > 0 && Number(ord.quantity) > 0) {
      const ratio = Math.min(1, Number(stData.remains) / Number(ord.quantity));
      const refundAmt = roundBdt(Number(ord.chargeBdt || 0) * ratio);
      const user = memStore.users.get(String(ord.userId));
      if (user && refundAmt > 0) {
        user.balanceBdt = roundBdt((user.balanceBdt || 0) + refundAmt);
        await dbSet('users', user.userId, user);
      }
      ord.refunded = true;
    }

    ord.status = mappedStatus;
    await dbSet('orders', ord.id, ord);
    updated += 1;

    // Live-update Telegram Order Channel message if linked
    if (bot && ord.channelChatId && ord.channelMessageId) {
      const chBanner =
        mappedStatus === 'Completed'
          ? `✅ <b>Status:</b> ${escapeHtml(pStatus)} (API Auto Completed)`
          : mappedStatus === 'Cancelled'
          ? `❌ <b>Status:</b> ${escapeHtml(pStatus)} (API Cancelled & Auto Refunded)`
          : `⚡ <b>Status:</b> ${escapeHtml(pStatus)} (Live API)`;
      bot.editMessageText(buildOrderChannelHtml(ord, chBanner), {
        chat_id: ord.channelChatId,
        message_id: ord.channelMessageId,
        parse_mode: 'HTML',
        disable_web_page_preview: true,
      }).catch(() => {});
    }

    if (bot && /^\d+$/.test(String(ord.userId)) && prevStatus !== mappedStatus && (mappedStatus === 'Completed' || mappedStatus === 'Cancelled')) {
      const msg =
        mappedStatus === 'Completed'
          ? `✅ <b>আপনার অর্ডার সম্পন্ন হয়েছে!</b>\n🆔 Order ID: <code>${escapeHtml(ord.id)}</code>\n⚡ Service: ${escapeHtml(ord.serviceName)}`
          : `❌ <b>অর্ডারটি ক্যান্সেল হয়েছে এবং টাকা রিফান্ড করা হয়েছে।</b>\n🆔 Order ID: <code>${escapeHtml(ord.id)}</code>\n💰 রিফান্ড: ৳${Number(ord.chargeBdt || 0).toFixed(2)}`;
      bot.sendMessage(ord.userId, msg, { parse_mode: 'HTML' }).catch(() => {});
    }
  }

  return { checked: activeOrders.length, updated };
}

function normalizeForceJoinChannel(raw, idx = 0) {
  const title = String(raw?.title || '').trim() || `Channel ${idx + 1}`;
  let url = String(raw?.url || '').trim();
  let chatId = String(raw?.chatId || '').trim();

  if (url && !/^https?:\/\//i.test(url)) {
    if (url.startsWith('@')) {
      if (!chatId) chatId = url;
      url = `https://t.me/${url.slice(1)}`;
    } else if (/^t\.me\//i.test(url)) {
      url = `https://${url}`;
    } else if (/^[a-zA-Z0-9_]{4,}$/.test(url)) {
      if (!chatId) chatId = `@${url}`;
      url = `https://t.me/${url}`;
    }
  }

  if (!chatId && url) {
    const m = url.match(/t\.me\/([a-zA-Z0-9_]{4,})(?:\/|$|\?)/i);
    if (m && m[1] && !m[1].startsWith('+') && m[1].toLowerCase() !== 'joinchat') {
      chatId = `@${m[1]}`;
    }
  }

  if (chatId && !chatId.startsWith('@') && !/^-?\d+$/.test(chatId)) {
    chatId = `@${chatId}`;
  }

  return {
    id: String(raw?.id || `fjc-${Date.now()}-${idx}`),
    title,
    url,
    chatId,
  };
}

function getClientIp(req) {
  return String(req.headers['x-forwarded-for'] || req.ip || 'unknown').split(',')[0].trim();
}

function signAdminToken(username) {
  const payload = Buffer.from(
    JSON.stringify({ u: username, jti: crypto.randomBytes(8).toString('hex'), exp: Date.now() + 365 * 24 * 3600 * 1000 })
  ).toString('base64url');
  const sig = crypto.createHmac('sha256', TOKEN_SIGN_SECRET).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

function verifyAdminToken(token) {
  try {
    const raw = String(token || '').trim();
    if (!raw || revokedAdminTokens.has(raw)) return false;
    const [payload, sig] = raw.split('.');
    if (!payload || !sig) return false;
    const expected = crypto.createHmac('sha256', TOKEN_SIGN_SECRET).update(payload).digest('base64url');
    if (!safeEqualStr(sig, expected)) return false;
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    return Boolean(parsed && parsed.exp > Date.now());
  } catch (_) {
    return false;
  }
}

function requireAdminAuth(req, res, next) {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
  res.setHeader('Referrer-Policy', 'no-referrer');
  const auth = String(req.headers.authorization || '');
  const token = auth.startsWith('Bearer ') ? auth.slice(7).trim() : '';
  if (!verifyAdminToken(token)) {
    return res.status(401).json({ error: 'Unauthorized — Admin login required' });
  }
  req.adminToken = token;
  return next();
}

const supabase = (SUPABASE_URL && SUPABASE_KEY)
  ? createClient(SUPABASE_URL, SUPABASE_KEY, { auth: { persistSession: false } })
  : null;

const escapeHtml = (str) =>
  String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

const roundBdt = (v) => Math.round(((Number(v) || 0) + Number.EPSILON) * 100) / 100;

const formatBdTime = () => {
  try {
    return new Date().toLocaleString('en-GB', {
      timeZone: 'Asia/Dhaka',
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
  } catch (_) {
    return new Date().toISOString();
  }
};

// ==================== DEFAULT STARTER DATA ====================
const DEFAULT_CATEGORIES = [
  {
    id: 'cat-fb-1',
    platform: 'facebook',
    name: 'Facebook Followers [ Global 🌐 ] PROVIDER',
    isNew: true,
    isPremium: true,
    services: [
      { id: 101, name: 'Facebook Followers | Max 1M | Global 🌐 | Instant Start', rateBdt: 18.9, min: 10, max: 1000000, avgTime: 'Instant ⚡', isInstant: true },
      { id: 102, name: 'Facebook Page Followers | 30 Days Non-Drop | Fast', rateBdt: 34.5, min: 100, max: 500000, avgTime: '5 মিনিট', isInstant: false },
    ],
  },
  {
    id: 'cat-yt-1',
    platform: 'youtube',
    name: 'YouTube Subscribers [ Fast Start ⚡ ]',
    isNew: true,
    isPremium: true,
    services: [
      { id: 201, name: 'YouTube Subscribers | Max 10K | Fast Start | No Refill', rateBdt: 3.68, min: 100, max: 10000, avgTime: '4 মিনিট', isInstant: false },
      { id: 202, name: 'YouTube Views | High Retention | Non-Drop', rateBdt: 42.0, min: 100, max: 500000, avgTime: 'Instant ⚡', isInstant: true },
    ],
  },
  {
    id: 'cat-ig-1',
    platform: 'instagram',
    name: 'Instagram Followers [ High Quality - Refill ♻️ ]',
    isNew: true,
    isPremium: true,
    services: [
      { id: 301, name: 'Instagram Followers | 365 Days Refill | Super Fast', rateBdt: 28.5, min: 50, max: 500000, avgTime: 'Instant ⚡', isInstant: true },
      { id: 302, name: 'Instagram Likes | Real Mix | Instant Start', rateBdt: 6.4, min: 20, max: 200000, avgTime: 'Instant ⚡', isInstant: true },
    ],
  },
  {
    id: 'cat-tt-1',
    platform: 'tiktok',
    name: 'TikTok Views & Followers [ Cheapest 🔥 ]',
    isNew: true,
    isPremium: false,
    services: [
      { id: 401, name: 'TikTok Video Views | Instant | Max 10M', rateBdt: 1.45, min: 100, max: 10000000, avgTime: 'Instant ⚡', isInstant: true },
      { id: 402, name: 'TikTok Followers | Real Global | 30D Refill', rateBdt: 36.8, min: 50, max: 200000, avgTime: '6 মিনিট', isInstant: false },
    ],
  },
  {
    id: 'cat-tg-1',
    platform: 'telegram',
    name: 'Telegram Channel Members & Views [ Non Drop ]',
    isNew: true,
    isPremium: true,
    services: [
      { id: 501, name: 'Telegram Channel Members | 30 Days Non-Drop | Fast', rateBdt: 48.0, min: 50, max: 200000, avgTime: 'Instant ⚡', isInstant: true },
      { id: 502, name: 'Telegram Post Views | Instant Delivery', rateBdt: 2.8, min: 100, max: 1000000, avgTime: 'Instant ⚡', isInstant: true },
    ],
  },
  {
    id: 'cat-wa-1',
    platform: 'whatsapp',
    name: 'WhatsApp - Channel Post Reactions | Cheapest',
    isNew: true,
    isPremium: false,
    services: [
      { id: 601, name: 'WhatsApp - Channel Post Reactions [❤️] 10K/Day | Instant', rateBdt: 3.43, min: 10, max: 100000, avgTime: 'Instant ⚡', isInstant: true },
      { id: 602, name: 'WhatsApp - Channel Post Reactions [👍] 10K/Day | Instant', rateBdt: 3.43, min: 10, max: 100000, avgTime: 'Instant ⚡', isInstant: true },
    ],
  },
];

const DEFAULT_PAYMENT_METHODS = [
  { id: 'bkash', name: 'bKash', subtitle: 'Personal Send Money • Manual Approval', badge: 'Popular', type: 'fiat', accountLabel: 'bKash Personal Number', address: '01700-000000', minBdt: 10, rateNote: '1 BDT = ৳1.00', accent: '#E2136E' },
  { id: 'nagad', name: 'Nagad', subtitle: 'Personal Send Money • Manual Approval', badge: 'Fast', type: 'fiat', accountLabel: 'Nagad Personal Number', address: '01800-000000', minBdt: 10, rateNote: '1 BDT = ৳1.00', accent: '#F6921E' },
  { id: 'usdt_bep20', name: 'USDT (BEP-20)', subtitle: 'BNB Smart Chain • Auto-Deposit ⚡', badge: 'Auto', type: 'crypto', accountLabel: 'USDT BEP-20 Wallet Address', address: '0x69B5684C1B02F0a930B3372a832370a2CD682B35', minBdt: 125, rateNote: '1 USDT = ৳125.00', accent: '#26A17B' },
  { id: 'gram_ton', name: 'GRAM (TON)', subtitle: 'TON Network • Auto-Deposit ⚡', badge: 'Auto', type: 'crypto', accountLabel: 'GRAM / TON Wallet Address', address: 'UQDXy7XLX29M2M6eK9aj2P1QaPw_EkMmy9SYnL0XJui3ltJ5', minBdt: 100, rateNote: '1 GRAM = ৳2.50 (Auto Verified)', accent: '#0098EA' },
];

const DEFAULT_PREMIUM_PRODUCTS = [
  {
    id: 'prem-tiktok-coins',
    platform: 'tiktok_coin',
    title: 'TikTok Coins',
    subtitle: 'Official Coin Recharge • Fast Top-Up • 100% Safe',
    badge: 'Coins 🪙',
    plans: [
      { id: 'ttc-70', label: '70 Coins', priceBdt: 110 },
      { id: 'ttc-350', label: '350 Coins', priceBdt: 520 },
      { id: 'ttc-700', label: '700 Coins', priceBdt: 1020 },
      { id: 'ttc-1400', label: '1,400 Coins', priceBdt: 2000 },
    ],
  },
  {
    id: 'prem-youtube',
    platform: 'youtube',
    title: 'YouTube Premium',
    subtitle: 'Ad-Free Video + YouTube Music • Instant Delivery',
    badge: 'Popular',
    plans: [
      { id: 'yt-1m', label: '1 Month', priceBdt: 140 },
      { id: 'yt-3m', label: '3 Months', priceBdt: 390 },
      { id: 'yt-6m', label: '6 Months', priceBdt: 750 },
      { id: 'yt-12m', label: '1 Year', priceBdt: 1450 },
    ],
  },
  {
    id: 'prem-telegram',
    platform: 'telegram',
    title: 'Telegram Premium',
    subtitle: 'Official Badge • 4GB Upload • Faster Download',
    badge: 'Hot',
    plans: [
      { id: 'tg-1m', label: '1 Month', priceBdt: 450 },
      { id: 'tg-3m', label: '3 Months', priceBdt: 1250 },
      { id: 'tg-6m', label: '6 Months', priceBdt: 2350 },
      { id: 'tg-12m', label: '1 Year', priceBdt: 3900 },
    ],
  },
  {
    id: 'prem-netflix',
    platform: 'netflix',
    title: 'Netflix 4K UHD',
    subtitle: 'Private Profile • PIN Lock • Ultra HD 4K',
    badge: '4K UHD',
    plans: [
      { id: 'nf-1m', label: '1 Month', priceBdt: 320 },
      { id: 'nf-3m', label: '3 Months', priceBdt: 890 },
      { id: 'nf-6m', label: '6 Months', priceBdt: 1690 },
    ],
  },
  {
    id: 'prem-spotify',
    platform: 'spotify',
    title: 'Spotify Premium',
    subtitle: 'Ad-Free Music • Offline Download • High Audio',
    badge: 'Best Value',
    plans: [
      { id: 'sp-1m', label: '1 Month', priceBdt: 120 },
      { id: 'sp-3m', label: '3 Months', priceBdt: 330 },
      { id: 'sp-12m', label: '1 Year', priceBdt: 1150 },
    ],
  },
  {
    id: 'prem-canva',
    platform: 'canva',
    title: 'Canva Pro',
    subtitle: 'All Premium Templates • Brand Kit • Magic Studio',
    badge: 'Creator',
    plans: [
      { id: 'cv-1m', label: '1 Month', priceBdt: 80 },
      { id: 'cv-6m', label: '6 Months', priceBdt: 350 },
      { id: 'cv-12m', label: '1 Year', priceBdt: 590 },
    ],
  },
  {
    id: 'prem-chatgpt',
    platform: 'chatgpt',
    title: 'ChatGPT Plus',
    subtitle: 'GPT-4o • Priority Access • Image & Voice',
    badge: 'AI Pro',
    plans: [
      { id: 'gpt-1m', label: '1 Month', priceBdt: 650 },
      { id: 'gpt-3m', label: '3 Months', priceBdt: 1850 },
    ],
  },
];

// ==================== SUPABASE + MEMORY STORE ====================
const memStore = {
  users: new Map(),
  categories: new Map(),
  customPlatforms: new Map(),
  premiumProducts: new Map(),
  orders: new Map(),
  deposits: new Map(),
  withdraws: new Map(),
  referrals: new Map(),
  broadcasts: new Map(),
  settings: new Map(),
};
let supabaseReady = false;
let supabaseLastError = '';

async function dbSet(collection, id, data) {
  const cleanId = String(id);
  memStore[collection].set(cleanId, data);
  if (supabase && supabaseReady) {
    const { error } = await supabase
      .from('ronuk_docs')
      .upsert({ collection, id: cleanId, data, updated_at: new Date().toISOString() }, { onConflict: 'collection,id' });
    if (error) console.warn(`[Supabase] upsert ${collection}/${cleanId} warn:`, error.message);
  }
  return data;
}

async function dbDelete(collection, id) {
  const cleanId = String(id);
  memStore[collection].delete(cleanId);
  if (supabase && supabaseReady) {
    const { error } = await supabase
      .from('ronuk_docs')
      .delete()
      .eq('collection', collection)
      .eq('id', cleanId);
    if (error) console.warn(`[Supabase] delete ${collection}/${cleanId} warn:`, error.message);
  }
}

async function initStore() {
  if (supabase) {
    try {
      const PAGE_SIZE = 1000;
      let offset = 0;
      let totalLoaded = 0;
      while (true) {
        const { data, error } = await supabase
          .from('ronuk_docs')
          .select('collection, id, data')
          .range(offset, offset + PAGE_SIZE - 1);
        if (error) {
          supabaseLastError = error.message || 'Table ronuk_docs query failed';
          console.warn('[Supabase] Table ronuk_docs not ready yet — run supabase_schema.sql in Supabase SQL Editor. Using memory store until table exists:', supabaseLastError);
          supabaseReady = false;
          break;
        }
        supabaseReady = true;
        if (Array.isArray(data) && data.length > 0) {
          for (const row of data) {
            if (memStore[row.collection]) {
              memStore[row.collection].set(String(row.id), row.data || {});
            }
          }
          totalLoaded += data.length;
        }
        if (!Array.isArray(data) || data.length < PAGE_SIZE) break;
        offset += PAGE_SIZE;
      }
      if (supabaseReady) {
        console.log(`[Supabase] ✓ Loaded ALL ${totalLoaded} docs from ronuk_docs (paginated).`);
      }
    } catch (e) {
      supabaseLastError = e?.message || 'Supabase connection failed';
      console.warn('[Supabase] Init warning:', supabaseLastError);
    }
  } else {
    supabaseLastError = 'SUPABASE_URL or SUPABASE_SECRET_KEY is missing in Render Environment Variables';
  }

  // Seed default categories if empty
  if (memStore.categories.size === 0) {
    for (const cat of DEFAULT_CATEGORIES) {
      await dbSet('categories', cat.id, cat);
    }
  }

  // Seed default premium products if empty
  if (memStore.premiumProducts.size === 0) {
    for (const prod of DEFAULT_PREMIUM_PRODUCTS) {
      await dbSet('premiumProducts', prod.id, prod);
    }
  }

  // Seed TikTok Coins once for existing deployments
  const existingSettings = memStore.settings.get('main') || {};
  if (!existingSettings.seededTiktokCoins && !memStore.premiumProducts.has('prem-tiktok-coins')) {
    await dbSet('premiumProducts', 'prem-tiktok-coins', DEFAULT_PREMIUM_PRODUCTS[0]);
  }
  // One-time pre-launch test history cleanup (preserves users, services, categories, premium, settings)
  if (!existingSettings.cleanedTestHistoryV1) {
    const clearCollections = ['orders', 'deposits', 'withdraws', 'referrals', 'broadcasts'];
    for (const col of clearCollections) {
      memStore[col].clear();
      if (supabase && supabaseReady) {
        await supabase.from('ronuk_docs').delete().eq('collection', col);
      }
    }
    for (const [uid, u] of memStore.users.entries()) {
      const resetUser = {
        ...u,
        balanceBdt: 0,
        totalDepositBdt: 0,
        totalSpentBdt: 0,
        referralEarningsBdt: 0,
      };
      await dbSet('users', uid, resetUser);
    }
    console.log('[Init] One-time pre-launch test history cleared (orders/deposits/balances reset to 0, users & settings preserved).');
  }

  const resolvedAdminOtpTgId = !existingSettings.tempAdminOtpResetV1
    ? '8799135330'
    : (String(existingSettings.adminOtpTelegramId || DEFAULT_ADMIN_OTP_TG_ID).trim() || DEFAULT_ADMIN_OTP_TG_ID);

  const liveUsdtRate = Number(existingSettings.usdtRateBdt) > 0 ? Number(existingSettings.usdtRateBdt) : USDT_RATE_BDT;
  const liveGramRate = Number(existingSettings.gramRateBdt) > 0 ? Number(existingSettings.gramRateBdt) : GRAM_RATE_BDT;
  const mergedSettings = {
    ...existingSettings,
    paymentMethods: Array.isArray(existingSettings.paymentMethods) && existingSettings.paymentMethods.length > 0
      ? existingSettings.paymentMethods
      : DEFAULT_PAYMENT_METHODS,
    orderChannelId: String(existingSettings.orderChannelId || process.env.ORDER_CHANNEL_ID || '').trim(),
    depositChannelId: String(existingSettings.depositChannelId || process.env.DEPOSIT_CHANNEL_ID || '').trim(),
    usdtRateBdt: liveUsdtRate,
    gramRateBdt: liveGramRate,
    hiddenPlatforms: Array.isArray(existingSettings.hiddenPlatforms) ? existingSettings.hiddenPlatforms : [],
    forceJoinChannels: Array.isArray(existingSettings.forceJoinChannels) ? existingSettings.forceJoinChannels : [],
    previousAdminOtpTelegramId: existingSettings.previousAdminOtpTelegramId || existingSettings.adminOtpTelegramId || '',
    adminOtpTelegramId: resolvedAdminOtpTgId,
    tempAdminOtpResetV1: true,
    seededTiktokCoins: true,
    cleanedTestHistoryV1: true,
  };
  await dbSet('settings', 'main', mergedSettings);
}

function getSettings() {
  const s = memStore.settings.get('main');
  if (s) {
    return {
      ...s,
      paymentMethods: Array.isArray(s.paymentMethods)
        ? s.paymentMethods.map((m) =>
            m && (m.id === 'bkash' || m.id === 'nagad') ? { ...m, minBdt: 10 } : m
          )
        : s.paymentMethods,
      hiddenPlatforms: Array.isArray(s.hiddenPlatforms) ? s.hiddenPlatforms : [],
      forceJoinChannels: Array.isArray(s.forceJoinChannels) ? s.forceJoinChannels : [],
      adminOtpTelegramId: String(s.adminOtpTelegramId || DEFAULT_ADMIN_OTP_TG_ID).trim() || DEFAULT_ADMIN_OTP_TG_ID,
    };
  }
  return {
    paymentMethods: DEFAULT_PAYMENT_METHODS,
    orderChannelId: String(process.env.ORDER_CHANNEL_ID || '').trim(),
    depositChannelId: String(process.env.DEPOSIT_CHANNEL_ID || '').trim(),
    usdtRateBdt: USDT_RATE_BDT,
    gramRateBdt: GRAM_RATE_BDT,
    hiddenPlatforms: [],
    forceJoinChannels: [],
    adminOtpTelegramId: DEFAULT_ADMIN_OTP_TG_ID,
  };
}

async function checkUserForceJoin(userId) {
  const settings = getSettings();
  const configured = (settings.forceJoinChannels || []).filter((c) => c && c.url);
  if (configured.length === 0) {
    return { required: false, allJoined: true, channels: [] };
  }
  const uidStr = String(userId || '').trim();
  if (!bot || !/^\d+$/.test(uidStr)) {
    // Non-Telegram preview or bot offline: return channel list as unjoined only if TG user ID is numeric
    return {
      required: false,
      allJoined: true,
      channels: configured.map((c) => ({ id: c.id, title: c.title, url: c.url, joined: true })),
    };
  }

  const results = await Promise.all(
    configured.map(async (ch) => {
      const targetChat = String(ch.chatId || '').trim();
      if (!targetChat) {
        // Private invite link (t.me/+...) without numeric -100... Chat ID cannot be verified by Telegram API.
        // Fail-open so joined users are never falsely locked out.
        console.warn(`[ForceJoin] Missing chatId for "${ch.title}" (${ch.url}). Add -100... Chat ID in Admin Panel.`);
        return { id: ch.id, title: ch.title, url: ch.url, joined: true };
      }
      try {
        const member = await bot.getChatMember(targetChat, Number(uidStr));
        const st = String(member?.status || '').toLowerCase();
        const isJoined =
          st === 'creator' ||
          st === 'administrator' ||
          st === 'member' ||
          (st === 'restricted' && member?.is_member !== false);
        return { id: ch.id, title: ch.title, url: ch.url, joined: isJoined };
      } catch (err) {
        const errMsg = String(err?.response?.body?.description || err?.message || err).toLowerCase();
        console.warn(`[ForceJoin] getChatMember failed for ${targetChat}:`, errMsg);
        // Only treat as not-joined if Telegram specifically says user not found / participant invalid
        if (errMsg.includes('user not found') || errMsg.includes('participant_id_invalid')) {
          return { id: ch.id, title: ch.title, url: ch.url, joined: false };
        }
        // Otherwise (bot not admin, chat not found, member list inaccessible): fail-open so joined users aren't falsely trapped
        return { id: ch.id, title: ch.title, url: ch.url, joined: true };
      }
    })
  );

  const allJoined = results.every((r) => r.joined);
  return {
    required: !allJoined,
    allJoined,
    channels: results,
  };
}

function getLiveRates() {
  const s = getSettings();
  return {
    usdtRateBdt: Number(s.usdtRateBdt) > 0 ? Number(s.usdtRateBdt) : USDT_RATE_BDT,
    gramRateBdt: Number(s.gramRateBdt) > 0 ? Number(s.gramRateBdt) : GRAM_RATE_BDT,
  };
}

async function getOrCreateUser(userId, name = '', username = '', photoUrl = '') {
  const uid = String(userId || 'guest').trim();
  let u = memStore.users.get(uid);
  if (!u) {
    u = {
      userId: uid,
      name: name || 'User',
      username: username || '',
      photoUrl: String(photoUrl || '').trim(),
      balanceBdt: 0,
      totalDepositBdt: 0,
      totalSpentBdt: 0,
      referredBy: '',
      referralEarningsBdt: 0,
      banned: false,
      createdAt: formatBdTime(),
      ts: Date.now(),
    };
    await dbSet('users', uid, u);
  } else {
    const nextPhoto = String(photoUrl || '').trim();
    if (
      (name && u.name !== name) ||
      (username && u.username !== username) ||
      (nextPhoto && u.photoUrl !== nextPhoto)
    ) {
      u = {
        ...u,
        name: name || u.name,
        username: username || u.username,
        photoUrl: nextPhoto || u.photoUrl || '',
      };
      await dbSet('users', uid, u);
    }
  }
  return u;
}

function parseReferrerId(raw) {
  const s = String(raw || '').trim();
  if (!s) return '';
  const cleaned = s.replace(/^ref_/i, '').trim();
  return /^\d{4,20}$/.test(cleaned) ? cleaned : '';
}

async function bindReferralIfEligible(user, rawRefParam) {
  const refId = parseReferrerId(rawRefParam);
  if (!refId || !user || !user.userId) return false;
  if (String(refId) === String(user.userId)) return false; // No self-referral
  if (user.referredBy) return false; // Already referred by someone
  if (Number(user.totalDepositBdt || 0) > 0) return false; // Existing depositing user cannot be re-referred

  user.referredBy = refId;
  user.referredAt = formatBdTime();
  await dbSet('users', user.userId, user);

  if (bot && /^\d+$/.test(refId)) {
    bot.sendMessage(
      refId,
      [
        `🎉 <b>নতুন রেফারেল জয়েন করেছে!</b>`,
        '',
        `<blockquote>👤 <b>নাম:</b> ${escapeHtml(user.name || 'User')}`,
        `🆔 <b>UID:</b> <code>${escapeHtml(user.userId)}</code></blockquote>`,
        '',
        `💰 সে যখনই ব্যালেন্স ডিপোজিট করবে, সাথে সাথে আপনি তার ডিপোজিটের <b>৫% বোনাস</b> আপনার মেইন ব্যালেন্সে পাবেন! ⚡`,
      ].join('\n'),
      { parse_mode: 'HTML', disable_web_page_preview: true }
    ).catch(() => {});
  }
  return true;
}

async function creditReferralBonusForDeposit(depositorUser, depositAmountBdt, depositId) {
  try {
    const refId = String(depositorUser?.referredBy || '').trim();
    if (!refId || refId === String(depositorUser.userId)) return null;
    const bonusBdt = roundBdt(Number(depositAmountBdt || 0) * 0.05);
    if (bonusBdt <= 0) return null;

    const referrer = await getOrCreateUser(refId);
    referrer.balanceBdt = roundBdt((referrer.balanceBdt || 0) + bonusBdt);
    referrer.referralEarningsBdt = roundBdt((referrer.referralEarningsBdt || 0) + bonusBdt);
    await dbSet('users', referrer.userId, referrer);

    const log = {
      id: `REF-${Date.now()}-${Math.floor(100 + Math.random() * 899)}`,
      referrerId: referrer.userId,
      referredUserId: depositorUser.userId,
      referredUserName: depositorUser.name || 'User',
      depositId: String(depositId || ''),
      depositAmountBdt: roundBdt(depositAmountBdt),
      bonusBdt,
      createdAt: formatBdTime(),
      ts: Date.now(),
    };
    await dbSet('referrals', log.id, log);

    if (bot && /^\d+$/.test(referrer.userId)) {
      bot.sendMessage(
        referrer.userId,
        [
          `🎉 <b>৫% রেফারেল বোনাস যোগ হয়েছে!</b>`,
          '',
          `<blockquote>👤 <b>রেফার ইউজার:</b> ${escapeHtml(depositorUser.name || 'User')}`,
          `💳 <b>ডিপোজিট পরিমাণ:</b> ৳${Number(depositAmountBdt).toFixed(2)}`,
          `🎁 <b>আপনার ৫% বোনাস:</b> <b>+৳${bonusBdt.toFixed(2)}</b>`,
          `💰 <b>নতুন ব্যালেন্স:</b> <b>৳${referrer.balanceBdt.toFixed(2)}</b></blockquote>`,
          '',
          `ধন্যবাদ — <b>${escapeHtml(BRAND_NAME)}</b> ⚡`,
        ].join('\n'),
        { parse_mode: 'HTML', disable_web_page_preview: true }
      ).catch(() => {});
    }
    return log;
  } catch (e) {
    console.warn('[Referral Bonus Error]:', e.message);
    return null;
  }
}

// ==================== TELEGRAM BOT SETUP ====================
let bot = null;
let botUsername = String(process.env.BOT_USERNAME || 'RounukSmmPanel_Bot').replace(/^@/, '').trim();
if (BOT_TOKEN) {
  bot = new TelegramBot(BOT_TOKEN, { polling: true });
  bot.getMe().then((me) => {
    if (me?.username) {
      botUsername = me.username;
      console.log(`[Bot] Connected as @${botUsername}`);
    }
  }).catch(() => {});
  bot.on('polling_error', (err) => {
    if (!String(err?.message || '').includes('409')) {
      console.warn('[Bot polling warning]:', err?.message || err);
    }
  });

  // /start [ref_123456] command -> Bind Referral & Launch Mini App
  bot.onText(/^\/start(?:\s+(.+))?/i, async (msg, match) => {
    const chatId = msg.chat.id;
    const u = msg.from || {};
    const startParam = String(match?.[1] || '').trim();
    const userObj = await getOrCreateUser(
      u.id,
      [u.first_name, u.last_name].filter(Boolean).join(' ') || 'User',
      u.username || ''
    );
    if (startParam) {
      await bindReferralIfEligible(userObj, startParam);
    }
    const webAppUrl = APP_URL || `https://t.me/${botUsername}`;
    const keyboard = APP_URL
      ? [[{ text: `🚀 Open ${BRAND_NAME}`, web_app: { url: webAppUrl } }]]
      : [[{ text: `🚀 ${BRAND_NAME}`, url: `https://t.me/${botUsername}` }]];

    const welcome = [
      `<b>⚡ স্বাগতম — ${escapeHtml(BRAND_NAME)}</b>`,
      '',
      '<blockquote>বাংলাদেশের দ্রুততম ও বিশ্বস্ত SMM Panel সার্ভিস।',
      '• Facebook, YouTube, Instagram, TikTok, Telegram, WhatsApp',
      '• bKash, Nagad, USDT (BEP-20) ও GRAM সাপোর্ট</blockquote>',
      '',
      '👇 নিচের বাটনে ক্লিক করে অ্যাপ ওপেন করুন:',
    ].join('\n');

    bot.sendMessage(chatId, welcome, {
      parse_mode: 'HTML',
      reply_markup: { inline_keyboard: keyboard },
    }).catch(() => {});
  });

  // Bind Private Order & Deposit Channels directly from Telegram Channel posts OR group messages!
  const handleChannelBindCommand = async (msg) => {
    const rawText = String(msg?.text || '').trim().toLowerCase().split('@')[0];
    const channelId = String(msg?.chat?.id || '');
    if (!channelId || !rawText) return;

    if (rawText === '/setorderchannel' || rawText === '/setorderchanel' || rawText === '/setorder') {
      const s = getSettings();
      await dbSet('settings', 'main', { ...s, orderChannelId: channelId });
      bot.sendMessage(
        channelId,
        `✅ <b>Order Request Channel সফলভাবে লিংক হয়েছে!</b>\n🆔 Channel ID: <code>${channelId}</code>\n\nএখন থেকে সব নতুন অর্ডার এখানে Accept / Reject বাটনসহ আসবে।`,
        { parse_mode: 'HTML' }
      ).catch(() => {});
    } else if (rawText === '/setdepositchannel' || rawText === '/setdepositchanel' || rawText === '/setdeposit') {
      const s = getSettings();
      await dbSet('settings', 'main', { ...s, depositChannelId: channelId });
      bot.sendMessage(
        channelId,
        `✅ <b>Deposit Request Channel সফলভাবে লিংক হয়েছে!</b>\n🆔 Channel ID: <code>${channelId}</code>\n\nএখন থেকে সব নতুন ডিপোজিট রিকোয়েস্ট এখানে Confirm / Reject বাটনসহ আসবে।`,
        { parse_mode: 'HTML' }
      ).catch(() => {});
    } else if (rawText === '/getchatid' || rawText === '/chatid' || rawText === '/id') {
      bot.sendMessage(
        channelId,
        `🆔 <b>Chat / Group / Channel ID:</b>\n<code>${channelId}</code>\n\nএটি কপি করে Admin Panel → Force-Join Channels-এর Chat ID ঘরে বসাতে পারবেন।`,
        { parse_mode: 'HTML' }
      ).catch(() => {});
    }
  };
  bot.on('channel_post', handleChannelBindCommand);
  bot.on('message', handleChannelBindCommand);

  // Handle Inline Approve / Reject Buttons in Deposit & Order Private Channels
  bot.on('callback_query', async (query) => {
    const data = String(query.data || '');
    const [action, targetId] = data.split(':');
    if (!action || !targetId) return;

    try {
      if (action === 'dep_approve') {
        const res = await approveDepositById(targetId);
        await bot.answerCallbackQuery(query.id, {
          text: res.ok ? `✅ Approved! +৳${res.deposit.amountBdt} added.` : res.error,
          show_alert: !res.ok,
        }).catch(() => {});
      } else if (action === 'dep_reject') {
        const res = await rejectDepositById(targetId);
        await bot.answerCallbackQuery(query.id, {
          text: res.ok ? '❌ Deposit Rejected (Invalid TX).' : res.error,
          show_alert: !res.ok,
        }).catch(() => {});
      } else if (action === 'ord_accept') {
        const ordCheck = memStore.orders.get(String(targetId));
        if (ordCheck?.providerOrderId) {
          await bot.answerCallbackQuery(query.id, {
            text: '⚡ এটি Auto API অর্ডার — স্ট্যাটাস API থেকে রিয়েল-টাইম অটো আপডেট হবে!',
            show_alert: true,
          }).catch(() => {});
          return;
        }
        if (ordCheck?.orderType === 'premium') {
          await bot.answerCallbackQuery(query.id, {
            text: '🔐 Premium অর্ডার Admin Panel থেকে Username/Password দিয়ে ডেলিভারি করুন!',
            show_alert: true,
          }).catch(() => {});
          return;
        }
        const res = await updateOrderStatusById(targetId, 'Completed');
        await bot.answerCallbackQuery(query.id, {
          text: res.ok ? `✅ Order ${targetId} Accepted!` : res.error,
          show_alert: !res.ok,
        }).catch(() => {});
      } else if (action === 'ord_reject') {
        const ordCheck = memStore.orders.get(String(targetId));
        if (ordCheck?.providerOrderId) {
          await bot.answerCallbackQuery(query.id, {
            text: '⚡ এটি Auto API অর্ডার — Admin ম্যানুয়ালি Decline করতে পারবে না, API থেকে অটো আপডেট হবে!',
            show_alert: true,
          }).catch(() => {});
          return;
        }
        const res = await updateOrderStatusById(targetId, 'Cancelled');
        await bot.answerCallbackQuery(query.id, {
          text: res.ok ? `❌ Order Rejected & ৳${res.order.chargeBdt} Refunded!` : res.error,
          show_alert: !res.ok,
        }).catch(() => {});
      }
    } catch (err) {
      bot.answerCallbackQuery(query.id, { text: 'Error: ' + err.message, show_alert: true }).catch(() => {});
    }
  });
}

// ==================== CHANNEL FORMATTERS & CORE ACTIONS ====================
function buildDepositChannelHtml(dep, statusBanner = '') {
  return [
    `💳 <b>NEW DEPOSIT REQUEST</b>`,
    `<i>${escapeHtml(BRAND_NAME)}</i>`,
    '',
    `🆔 <b>Deposit ID:</b> <code>${escapeHtml(dep.id)}</code>`,
    `👤 <b>User:</b> ${escapeHtml(dep.userName)} (<code>${escapeHtml(dep.userId)}</code>)`,
    '',
    `<blockquote>💰 <b>Amount:</b> <b>৳${Number(dep.amountBdt).toFixed(2)}</b>`,
    `🏦 <b>Method:</b> <b>${escapeHtml(dep.methodName)}</b>`,
    `🔑 <b>TrxID:</b> <code>${escapeHtml(dep.trxId)}</code></blockquote>`,
    '',
    `📱 <b>Sender / Note:</b> <code>${escapeHtml(dep.senderInfo || '-')}</code>`,
    `🕒 <b>Time:</b> ${escapeHtml(dep.createdAt)}`,
    '',
    statusBanner || '⏳ <b>Status:</b> Waiting for Admin Review',
  ].join('\n');
}

function buildOrderChannelHtml(ord, statusBanner = '') {
  if (ord.orderType === 'premium') {
    const lines = [
      `👑 <b>NEW PREMIUM ORDER</b>`,
      `<i>${escapeHtml(BRAND_NAME)}</i>`,
      '',
      `🆔 <b>Order ID:</b> <code>${escapeHtml(ord.id)}</code>`,
      `👤 <b>User:</b> ${escapeHtml(ord.userName)} (<code>${escapeHtml(ord.userId)}</code>)`,
      '',
      `<blockquote>🎁 <b>Service:</b> <code>${escapeHtml(ord.productTitle || ord.serviceName)}</code>`,
      `📅 <b>Package:</b> <b>${escapeHtml(ord.planLabel || '-')}</b>`,
      `📦 <b>Quantity:</b> <b>${Number(ord.quantity || 1)}</b>`,
      `💰 <b>Paid:</b> <b>৳${Number(ord.chargeBdt).toFixed(2)}</b></blockquote>`,
    ];
    if (ord.tiktokUsername || ord.tiktokPassword) {
      lines.push(
        '',
        `🎵 <b>Customer TikTok Login:</b>`,
        `👤 <b>Username:</b> <code>${escapeHtml(ord.tiktokUsername || '-')}</code>`,
        `🔑 <b>Password:</b> <code>${escapeHtml(ord.tiktokPassword || '-')}</code>`
      );
    }
    if (ord.buyerNote) {
      lines.push('', `📝 <b>Customer Note:</b> <code>${escapeHtml(ord.buyerNote)}</code>`);
    }
    lines.push(
      '',
      `🕒 <b>Time:</b> ${escapeHtml(ord.createdAt)}`,
      '',
      statusBanner || '⚙️ <b>Status:</b> Order Processing — Admin Panel থেকে Account Details ডেলিভারি করুন'
    );
    return lines.join('\n');
  }

  const lines = [
    ord.providerOrderId ? `⚡ <b>NEW AUTO-API ORDER</b>` : `🛒 <b>NEW ORDER REQUEST</b>`,
    `<i>${escapeHtml(BRAND_NAME)}</i>`,
    '',
    `🆔 <b>Order ID:</b> <code>${escapeHtml(ord.id)}</code>`,
    ...(ord.providerOrderId ? [`🔌 <b>API Order ID:</b> <code>#${escapeHtml(ord.providerOrderId)}</code>`] : []),
    `👤 <b>User:</b> ${escapeHtml(ord.userName)} (<code>${escapeHtml(ord.userId)}</code>)`,
    '',
    `⚡ <b>Service:</b>`,
    `<code>#${escapeHtml(ord.serviceId)} — ${escapeHtml(ord.serviceName)}</code>`,
    '',
    `🔗 <b>Target URL:</b>`,
    `<code>${escapeHtml(ord.link)}</code>`,
    '',
    `📦 <b>Quantity:</b> <b>${Number(ord.quantity).toLocaleString()}</b>`,
    `💰 <b>Charge:</b> <b>৳${Number(ord.chargeBdt).toFixed(2)}</b>`,
    `🕒 <b>Time:</b> ${escapeHtml(ord.createdAt)}`,
    '',
    statusBanner ||
      (ord.providerOrderId
        ? `⚡ <b>Status:</b> Live Auto API (${escapeHtml(ord.providerStatus || ord.status)}) — API থেকে রিয়েল-টাইম আপডেট হবে`
        : '⏳ <b>Status:</b> Pending Admin Action'),
  ];
  return lines.join('\n');
}

async function postDepositToChannel(dep) {
  const chId = getSettings().depositChannelId;
  if (!bot || !chId) return;
  try {
    const sent = await bot.sendMessage(chId, buildDepositChannelHtml(dep), {
      parse_mode: 'HTML',
      disable_web_page_preview: true,
      reply_markup: {
        inline_keyboard: [[
          { text: '✅ Confirm & Add Balance', callback_data: `dep_approve:${dep.id}` },
          { text: '❌ Reject (Wrong TX)', callback_data: `dep_reject:${dep.id}` },
        ]],
      },
    });
    if (sent?.message_id) {
      dep.channelMessageId = sent.message_id;
      dep.channelChatId = chId;
      await dbSet('deposits', dep.id, dep);
    }
  } catch (e) {
    console.warn('[Deposit Channel Post Error]:', e.message);
  }
}

async function postOrderToChannel(ord) {
  const chId = getSettings().orderChannelId;
  if (!bot || !chId) return;
  try {
    const adminUrl = `${APP_URL}${ADMIN_SECRET_PATH}`;
    const replyMarkup = ord.orderType === 'premium'
      ? {
          inline_keyboard: [
            [{ text: '🔐 Open Admin Panel to Deliver', url: adminUrl }],
            [{ text: '❌ Reject & Refund', callback_data: `ord_reject:${ord.id}` }],
          ],
        }
      : ord.providerOrderId
      ? undefined
      : {
          inline_keyboard: [[
            { text: '✅ Order Accepted', callback_data: `ord_accept:${ord.id}` },
            { text: '❌ Order Rejected (Refund)', callback_data: `ord_reject:${ord.id}` },
          ]],
        };

    const sendOpts = {
      parse_mode: 'HTML',
      disable_web_page_preview: true,
    };
    if (replyMarkup) sendOpts.reply_markup = replyMarkup;

    const sent = await bot.sendMessage(chId, buildOrderChannelHtml(ord), sendOpts);
    if (sent?.message_id) {
      ord.channelMessageId = sent.message_id;
      ord.channelChatId = chId;
      await dbSet('orders', ord.id, ord);
    }
  } catch (e) {
    console.warn('[Order Channel Post Error]:', e.message);
  }
}

async function approveDepositById(depId) {
  const dep = memStore.deposits.get(String(depId));
  if (!dep) return { ok: false, error: 'Deposit not found' };
  if (dep.status !== 'Pending') return { ok: false, error: `Already ${dep.status}` };

  dep.status = 'Approved';
  dep.reviewedAt = formatBdTime();
  await dbSet('deposits', dep.id, dep);

  const u = await getOrCreateUser(dep.userId, dep.userName);
  u.balanceBdt = roundBdt((u.balanceBdt || 0) + Number(dep.amountBdt));
  u.totalDepositBdt = roundBdt((u.totalDepositBdt || 0) + Number(dep.amountBdt));
  await dbSet('users', u.userId, u);

  // Automatic 5% referral bonus to whoever invited this user
  await creditReferralBonusForDeposit(u, Number(dep.amountBdt), dep.id);

  if (bot && dep.channelChatId && dep.channelMessageId) {
    bot.editMessageText(
      buildDepositChannelHtml(dep, `✅ <b>CONFIRMED BY ADMIN</b> • +৳${Number(dep.amountBdt).toFixed(2)} Added!`),
      { chat_id: dep.channelChatId, message_id: dep.channelMessageId, parse_mode: 'HTML' }
    ).catch(() => {});
  }

  if (bot && /^\d+$/.test(String(dep.userId))) {
    bot.sendMessage(
      dep.userId,
      `✅ <b>ডিপোজিট সফলভাবে অ্যাপ্রুভ হয়েছে!</b>\n\n<blockquote>💰 যোগ হয়েছে: <b>৳${Number(dep.amountBdt).toFixed(2)}</b>\n🏦 মেথড: <b>${escapeHtml(dep.methodName)}</b>\n💳 নতুন ব্যালেন্স: <b>৳${u.balanceBdt.toFixed(2)}</b></blockquote>\n\nএখনই <b>${escapeHtml(BRAND_NAME)}</b> থেকে অর্ডার করুন! ⚡`,
      { parse_mode: 'HTML' }
    ).catch(() => {});
  }
  return { ok: true, deposit: dep, user: u };
}

async function rejectDepositById(depId) {
  const dep = memStore.deposits.get(String(depId));
  if (!dep) return { ok: false, error: 'Deposit not found' };
  if (dep.status !== 'Pending') return { ok: false, error: `Already ${dep.status}` };

  dep.status = 'Rejected';
  dep.reviewedAt = formatBdTime();
  await dbSet('deposits', dep.id, dep);

  if (bot && dep.channelChatId && dep.channelMessageId) {
    bot.editMessageText(
      buildDepositChannelHtml(dep, '❌ <b>REJECTED BY ADMIN</b> • ট্রানজেকশন ভুল/অকার্যকর'),
      { chat_id: dep.channelChatId, message_id: dep.channelMessageId, parse_mode: 'HTML' }
    ).catch(() => {});
  }

  if (bot && /^\d+$/.test(String(dep.userId))) {
    bot.sendMessage(
      dep.userId,
      `❌ <b>আপনার ডিপোজিট রিকোয়েস্ট বাতিল (Rejected) করা হয়েছে!</b>\n\n<blockquote>🆔 ID: <code>${escapeHtml(dep.id)}</code>\n🔑 TrxID: <code>${escapeHtml(dep.trxId)}</code>\n⚠️ কারণ: আপনার দেওয়া ট্রানজেকশন আইডি বা পেমেন্ট তথ্য সঠিক নয়।</blockquote>\n\nসঠিক তথ্য দিয়ে আবার চেষ্টা করুন অথবা সাপোর্টে যোগাযোগ করুন।`,
      { parse_mode: 'HTML' }
    ).catch(() => {});
  }
  return { ok: true, deposit: dep };
}

async function updateOrderStatusById(orderId, nextStatus) {
  const ord = memStore.orders.get(String(orderId));
  if (!ord) return { ok: false, error: 'Order not found' };
  const validStatuses = ['Pending', 'Processing', 'Completed', 'Cancelled'];
  if (!validStatuses.includes(nextStatus)) return { ok: false, error: 'Invalid status' };

  let refundedNow = false;
  if (nextStatus === 'Cancelled' && !ord.refunded) {
    const u = await getOrCreateUser(ord.userId, ord.userName);
    u.balanceBdt = roundBdt((u.balanceBdt || 0) + Number(ord.chargeBdt));
    u.totalSpentBdt = roundBdt(Math.max(0, (u.totalSpentBdt || 0) - Number(ord.chargeBdt)));
    await dbSet('users', u.userId, u);
    ord.refunded = true;
    refundedNow = true;
  }

  ord.status = nextStatus;
  ord.updatedAt = formatBdTime();
  await dbSet('orders', ord.id, ord);

  if (bot && ord.channelChatId && ord.channelMessageId) {
    const banner = nextStatus === 'Completed'
      ? '✅ <b>ORDER ACCEPTED & COMPLETED</b>'
      : nextStatus === 'Cancelled'
      ? `❌ <b>ORDER REJECTED</b> • ৳${Number(ord.chargeBdt).toFixed(2)} Refunded to User!`
      : `🔄 <b>STATUS UPDATED:</b> ${nextStatus}`;
    bot.editMessageText(
      buildOrderChannelHtml(ord, banner),
      { chat_id: ord.channelChatId, message_id: ord.channelMessageId, parse_mode: 'HTML', disable_web_page_preview: true }
    ).catch(() => {});
  }

  if (bot && /^\d+$/.test(String(ord.userId))) {
    if (nextStatus === 'Completed') {
      bot.sendMessage(
        ord.userId,
        `✅ <b>আপনার অর্ডার অ্যাকসেপ্ট ও সম্পন্ন হয়েছে!</b>\n\n<blockquote>🆔 Order ID: <code>${escapeHtml(ord.id)}</code>\n⚡ Service: ${escapeHtml(ord.serviceName)}\n📦 Quantity: <b>${ord.quantity}</b></blockquote>\n\nধন্যবাদ — <b>${escapeHtml(BRAND_NAME)}</b> ⚡`,
        { parse_mode: 'HTML' }
      ).catch(() => {});
    } else if (nextStatus === 'Cancelled' && refundedNow) {
      bot.sendMessage(
        ord.userId,
        `❌ <b>আপনার অর্ডার বাতিল (Rejected) করা হয়েছে!</b>\n\n<blockquote>🆔 Order ID: <code>${escapeHtml(ord.id)}</code>\n💸 রিফান্ড: <b>৳${Number(ord.chargeBdt).toFixed(2)}</b> আপনার মেইন ব্যালেন্সে ফেরত দেওয়া হয়েছে ✅</blockquote>`,
        { parse_mode: 'HTML' }
      ).catch(() => {});
    }
  }
  return { ok: true, order: ord, refundedNow };
}

// ==================== EXPRESS API ====================
const app = express();
app.set('trust proxy', 1);
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'no-referrer');
  next();
});
app.use(cors());
app.use(express.json({ limit: '10mb' }));

app.get('/healthz', (req, res) => res.status(200).json({
  ok: true,
  supabaseReady,
  supabaseConfigured: Boolean(SUPABASE_URL && SUPABASE_KEY),
  supabaseError: supabaseReady ? '' : supabaseLastError,
  brand: BRAND_NAME,
}));

app.get('/api/bootstrap', async (req, res) => {
  try {
    const userId = String(req.query.userId || '8799135330').trim();
    const name = String(req.query.name || '').trim();
    const username = String(req.query.username || '').trim();
    const photoUrl = String(req.query.photoUrl || '').trim();
    const refParam = String(req.query.ref || '').trim();
    const user = await getOrCreateUser(userId, name, username, photoUrl);
    if (refParam) {
      await bindReferralIfEligible(user, refParam);
    }
    const settings = getSettings();
    const categories = getAllEffectiveCategories();
    const customPlatforms = Array.from(memStore.customPlatforms.values()).sort((a, b) => (a.ts || 0) - (b.ts || 0));
    const premiumProducts = Array.from(memStore.premiumProducts.values()).sort(
      (a, b) => (a.sortOrder ?? 9999) - (b.sortOrder ?? 9999)
    );
    const userOrders = Array.from(memStore.orders.values())
      .filter((o) => String(o.userId) === userId)
      .sort((a, b) => (b.ts || 0) - (a.ts || 0));
    const userDeposits = Array.from(memStore.deposits.values())
      .filter((d) => String(d.userId) === userId)
      .sort((a, b) => (b.ts || 0) - (a.ts || 0));

    const leaderboard = Array.from(memStore.users.values())
      .sort((a, b) => (Number(b.totalSpentBdt) || 0) - (Number(a.totalSpentBdt) || 0))
      .slice(0, 10)
      .map((u, idx) => ({
        rank: idx + 1,
        userId: u.userId,
        name: u.name || 'User',
        totalSpentBdt: roundBdt(u.totalSpentBdt || 0),
        totalDepositBdt: roundBdt(u.totalDepositBdt || 0),
      }));

    const totalServicesCount = categories.reduce((acc, c) => acc + (c.services?.length || 0), 0);
    const botStats = {
      totalUsers: memStore.users.size,
      totalOrders: memStore.orders.size,
      totalServices: totalServicesCount,
      totalPremiumProducts: premiumProducts.length,
    };

    const invitedUsers = Array.from(memStore.users.values())
      .filter((u) => String(u.referredBy || '') === userId)
      .sort((a, b) => (b.ts || 0) - (a.ts || 0))
      .map((u) => ({
        userId: u.userId,
        name: u.name || 'User',
        totalDepositBdt: roundBdt(u.totalDepositBdt || 0),
        createdAt: u.createdAt || '',
      }));

    const commissionLogs = Array.from(memStore.referrals.values())
      .filter((r) => String(r.referrerId) === userId)
      .sort((a, b) => (b.ts || 0) - (a.ts || 0))
      .slice(0, 20);

    const referralData = {
      botUsername,
      referredBy: user.referredBy || '',
      totalInvited: invitedUsers.length,
      totalEarnedBdt: roundBdt(user.referralEarningsBdt || 0),
      invitedUsers,
      commissionLogs,
    };

    const forceJoin = await checkUserForceJoin(userId);

    res.json({
      success: true,
      user,
      categories,
      customPlatforms,
      hiddenPlatforms: Array.isArray(settings.hiddenPlatforms) ? settings.hiddenPlatforms : [],
      premiumProducts,
      orders: userOrders,
      deposits: userDeposits,
      paymentMethods: settings.paymentMethods,
      leaderboard,
      botStats,
      referralData,
      forceJoin,
      cryptoRates: {
        ...getLiveRates(),
        trustpayEnabled: Boolean(TRUSTPAY_API_KEY),
      },
    });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.post('/api/force-join/verify', async (req, res) => {
  try {
    const uid = String(req.body?.userId || '').trim();
    const result = await checkUserForceJoin(uid);
    return res.json({ success: true, ...result });
  } catch (e) {
    return res.status(500).json({ error: 'চ্যানেল ভেরিফাই করতে সমস্যা হয়েছে।' });
  }
});

app.get('/api/orders/live-sync', async (req, res) => {
  try {
    const uid = String(req.query.userId || '').trim();
    if (!uid) return res.status(400).json({ error: 'userId required' });
    await syncActiveProviderOrders(uid);
    const userOrders = Array.from(memStore.orders.values())
      .filter((o) => String(o.userId) === uid)
      .sort((a, b) => (b.ts || 0) - (a.ts || 0));
    const user = memStore.users.get(uid) || null;
    return res.json({ success: true, orders: userOrders, user });
  } catch (e) {
    return res.status(500).json({ error: e.message });
  }
});

app.post('/api/orders', async (req, res) => {
  try {
    const { userId, userName, categoryId, serviceId, link, quantity } = req.body || {};
    const uid = String(userId || '8799135330').trim();
    const allCats = getAllEffectiveCategories();
    const cat = allCats.find((c) => String(c.id) === String(categoryId));
    if (!cat) return res.status(400).json({ error: 'Category not found' });
    const srv = (cat.services || []).find((s) => Number(s.id) === Number(serviceId));
    if (!srv) return res.status(400).json({ error: 'Service not found' });

    const qty = parseInt(quantity, 10);
    if (!Number.isFinite(qty) || qty < srv.min || qty > srv.max) {
      return res.status(400).json({ error: `Quantity must be between ${srv.min} and ${srv.max}` });
    }
    const cleanLink = String(link || '').trim();
    if (!cleanLink) {
      return res.status(400).json({ error: 'Target link is required' });
    }

    const chargeBdt = roundBdt((qty / 1000) * Number(srv.rateBdt));
    const user = await getOrCreateUser(uid, userName);
    if (user.banned) {
      return res.status(403).json({ error: 'আপনার অ্যাকাউন্টটি ব্যান করা হয়েছে। সাপোর্টে যোগাযোগ করুন।' });
    }
    if (user.balanceBdt < chargeBdt) {
      return res.status(400).json({ error: `পর্যাপ্ত ব্যালেন্স নেই! প্রয়োজন ৳${chargeBdt.toFixed(2)}, আপনার ব্যালেন্স ৳${user.balanceBdt.toFixed(2)}` });
    }

    // Deduct user balance first
    user.balanceBdt = roundBdt(user.balanceBdt - chargeBdt);
    user.totalSpentBdt = roundBdt((user.totalSpentBdt || 0) + chargeBdt);
    await dbSet('users', uid, user);

    // Auto-forward to SMM Provider API (e.g. DisneySMM) if linked service & enabled
    const providerCfg = getSmmProviderConfig();
    let providerOrderId = '';
    let providerStatus = '';
    if (srv.providerServiceId && providerCfg.enabled && providerCfg.apiKey && providerCfg.autoForwardOrders) {
      const apiOut = await callSmmProvider(
        {
          action: 'add',
          service: String(srv.providerServiceId),
          link: cleanLink,
          quantity: String(qty),
        },
        providerCfg
      );
      if (!apiOut.ok || !apiOut.data?.order) {
        // Auto-refund user immediately on provider failure
        user.balanceBdt = roundBdt((user.balanceBdt || 0) + chargeBdt);
        user.totalSpentBdt = Math.max(0, roundBdt((user.totalSpentBdt || 0) - chargeBdt));
        await dbSet('users', uid, user);

        const rawErr = String(apiOut.error || 'Provider order failed');
        if (/fund|balance|credit/i.test(rawErr) && bot) {
          const adminTg = String(getSettings().adminOtpTelegramId || DEFAULT_ADMIN_OTP_TG_ID).trim();
          if (/^\d+$/.test(adminTg)) {
            bot.sendMessage(
              adminTg,
              `⚠️ <b>${escapeHtml(providerCfg.name)} API ব্যালেন্স শেষ!</b>\nইউজার <b>${escapeHtml(user.name)}</b> অর্ডার করতে গিয়েছিল (৳${chargeBdt.toFixed(2)}), কিন্তু প্রোভাইডার ব্যালেন্স না থাকায় অর্ডারটি ব্যর্থ হয়েছে। দ্রুত API ব্যালেন্স রিচার্জ করুন।`,
              { parse_mode: 'HTML' }
            ).catch(() => {});
          }
        }
        return res.status(400).json({
          error: /fund|balance|credit/i.test(rawErr)
            ? 'সার্ভিসটি সাময়িকভাবে ব্যস্ত আছে। কিছুক্ষণ পর আবার চেষ্টা করুন (আপনার ব্যালেন্স কাটা হয়নি)।'
            : `অর্ডার সাবমিট ব্যর্থ: ${rawErr} (আপনার ব্যালেন্স কাটা হয়নি)`,
        });
      }
      providerOrderId = String(apiOut.data.order);
      providerStatus = 'Pending';
    }

    const order = {
      id: `RNK-${Math.floor(10000 + Math.random() * 89999)}`,
      userId: uid,
      userName: user.name || userName || 'User',
      platform: cat.platform,
      categoryName: cat.name,
      serviceId: srv.id,
      serviceName: srv.name,
      link: cleanLink,
      quantity: qty,
      chargeBdt,
      status: providerOrderId ? 'Processing' : 'Pending',
      providerOrderId: providerOrderId || undefined,
      providerName: providerOrderId ? providerCfg.name : undefined,
      providerStatus: providerStatus || undefined,
      refunded: false,
      createdAt: formatBdTime(),
      ts: Date.now(),
    };
    await dbSet('orders', order.id, order);
    postOrderToChannel(order).catch(() => {});

    res.json({ success: true, order, user });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.post('/api/premium-orders', async (req, res) => {
  try {
    const { userId, userName, productId, planId, quantity, buyerNote, tiktokUsername, tiktokPassword } = req.body || {};
    const uid = String(userId || '8799135330').trim();
    const product = memStore.premiumProducts.get(String(productId));
    if (!product) return res.status(400).json({ error: 'Premium product not found' });
    const plan = (product.plans || []).find((p) => String(p.id) === String(planId));
    if (!plan) return res.status(400).json({ error: 'Selected package/duration not found' });

    const cleanTtUser = String(tiktokUsername || '').trim();
    const cleanTtPass = String(tiktokPassword || '').trim();
    if (product.platform === 'tiktok_coin' && (!cleanTtUser || !cleanTtPass)) {
      return res.status(400).json({ error: 'TikTok Coins অর্ডারের জন্য TikTok Username এবং Password দুটোই বাধ্যতামূলক।' });
    }

    const qty = parseInt(quantity, 10);
    if (!Number.isFinite(qty) || qty < 1 || qty > 50) {
      return res.status(400).json({ error: 'Quantity must be between 1 and 50' });
    }

    const chargeBdt = roundBdt(Number(plan.priceBdt) * qty);
    const user = await getOrCreateUser(uid, userName);
    if (user.banned) {
      return res.status(403).json({ error: 'আপনার অ্যাকাউন্টটি ব্যান করা হয়েছে। সাপোর্টে যোগাযোগ করুন।' });
    }
    if (user.balanceBdt < chargeBdt) {
      return res.status(400).json({
        error: `পর্যাপ্ত ব্যালেন্স নেই! প্রয়োজন ৳${chargeBdt.toFixed(2)}, আপনার ব্যালেন্স ৳${user.balanceBdt.toFixed(2)}`,
      });
    }

    user.balanceBdt = roundBdt(user.balanceBdt - chargeBdt);
    user.totalSpentBdt = roundBdt((user.totalSpentBdt || 0) + chargeBdt);
    await dbSet('users', uid, user);

    const cleanNote = String(buyerNote || '').trim();
    const order = {
      id: `PRM-${Math.floor(10000 + Math.random() * 89999)}`,
      orderType: 'premium',
      userId: uid,
      userName: user.name || userName || 'User',
      platform: product.platform,
      productId: product.id,
      productTitle: product.title,
      planId: plan.id,
      planLabel: plan.label,
      categoryName: 'Premium Subscription',
      serviceId: 'PRO',
      serviceName: `${product.title} — ${plan.label}`,
      link: cleanNote || cleanTtUser || `${product.title} (${plan.label})`,
      buyerNote: cleanNote,
      tiktokUsername: cleanTtUser,
      tiktokPassword: cleanTtPass,
      quantity: qty,
      chargeBdt,
      status: 'Processing',
      credentials: null,
      refunded: false,
      createdAt: formatBdTime(),
      ts: Date.now(),
    };
    await dbSet('orders', order.id, order);
    postOrderToChannel(order).catch(() => {});

    res.json({ success: true, order, user });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.post('/api/deposits', async (req, res) => {
  try {
    const { userId, userName, methodId, methodName, amountBdt, trxId, senderInfo } = req.body || {};
    const uid = String(userId || '8799135330').trim();
    const amt = roundBdt(amountBdt);
    if (!Number.isFinite(amt) || amt < 10) {
      return res.status(400).json({ error: 'Valid deposit amount is required' });
    }
    if (!String(trxId || '').trim()) {
      return res.status(400).json({ error: 'Transaction ID / Hash is required' });
    }
    const user = await getOrCreateUser(uid, userName);
    if (user.banned) {
      return res.status(403).json({ error: 'আপনার অ্যাকাউন্টটি ব্যান করা হয়েছে। ডিপোজিট করা যাবে না।' });
    }
    const deposit = {
      id: `DEP-${Math.floor(10000 + Math.random() * 89999)}`,
      userId: uid,
      userName: user.name || userName || 'User',
      methodId: String(methodId || 'bkash'),
      methodName: String(methodName || 'bKash'),
      amountBdt: amt,
      trxId: String(trxId).trim(),
      senderInfo: String(senderInfo || '').trim(),
      status: 'Pending',
      createdAt: formatBdTime(),
      ts: Date.now(),
    };
    await dbSet('deposits', deposit.id, deposit);
    postDepositToChannel(deposit).catch(() => {});

    res.json({ success: true, deposit });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// ==================== TRUSTPAY ZERO-TRUST MERCHANT API v1 ====================
async function trustpayRequest(method, endpoint, body = null) {
  if (!TRUSTPAY_API_KEY) {
    return {
      ok: false,
      status: 503,
      error: 'TrustPay API Key সেট করা হয়নি! Render / .env-এ TRUSTPAY_API_KEY যোগ করুন।',
    };
  }
  const headers = {
    'X-API-Key': TRUSTPAY_API_KEY,
    'Content-Type': 'application/json',
  };
  if (TRUSTPAY_WEBHOOK_SECRET && body) {
    const timestamp = String(Date.now());
    const payloadStr = JSON.stringify(body);
    const sig = crypto
      .createHmac('sha256', TRUSTPAY_WEBHOOK_SECRET)
      .update(`${timestamp}.${payloadStr}`)
      .digest('hex');
    headers['X-Timestamp'] = timestamp;
    headers['X-Signature'] = sig;
  }

  try {
    const resp = await axios({
      method,
      url: `${TRUSTPAY_BASE_URL}${endpoint}`,
      headers,
      data: body || undefined,
      timeout: 20000,
      validateStatus: () => true,
    });
    const data = resp.data || {};
    if (resp.status >= 200 && resp.status < 300 && data.success !== false) {
      return { ok: true, status: resp.status, data };
    }
    return {
      ok: false,
      status: resp.status,
      data,
      error: data.error || data.message || `TrustPay API error (${resp.status})`,
    };
  } catch (err) {
    return {
      ok: false,
      status: 502,
      error: err?.message || 'TrustPay API-এর সাথে সংযোগ ব্যর্থ হয়েছে।',
    };
  }
}

function hasClaimedTxHash(txHash) {
  const target = String(txHash || '').trim().toLowerCase();
  if (!target) return false;
  for (const dep of memStore.deposits.values()) {
    if (String(dep.trxId || '').trim().toLowerCase() === target && dep.status === 'Approved') {
      return true;
    }
  }
  return false;
}

// Step A: Init GRAM or USDT (BEP20) Auto-Deposit Address & Unique Code
app.post('/api/trustpay/deposit/init', async (req, res) => {
  const uid = String(req.body?.userId || '').trim();
  const asset = String(req.body?.asset || '').trim().toUpperCase();
  if (!uid) return res.status(400).json({ error: 'userId is required' });
  if (asset !== 'GRAM' && asset !== 'USDT') {
    return res.status(400).json({ error: 'asset must be GRAM or USDT' });
  }
  const out = await trustpayRequest('POST', '/api/v1/merchant/deposit/init', {
    externalUserId: uid,
    asset,
  });
  if (!out.ok) {
    return res.status(out.status || 400).json({ error: out.error, code: out.data?.code });
  }
  const { usdtRateBdt, gramRateBdt } = getLiveRates();
  return res.json({
    ...out.data,
    rateBdt: asset === 'USDT' ? usdtRateBdt : gramRateBdt,
  });
});

// Step B: Verify GRAM (TON) Auto-Deposit
app.post('/api/trustpay/deposit/verify-gram', async (req, res) => {
  try {
    const uid = String(req.body?.userId || '').trim();
    const userName = String(req.body?.userName || 'User').trim();
    const commentCode = String(req.body?.commentCode || '').trim();
    if (!uid || !commentCode) {
      return res.status(400).json({ error: 'userId এবং commentCode প্রয়োজন।' });
    }

    const out = await trustpayRequest('POST', '/api/v1/merchant/deposit/verify-gram', {
      externalUserId: uid,
      commentCode,
    });
    if (!out.ok) {
      return res.status(out.status || 400).json({ error: out.error, code: out.data?.code });
    }

    const d = out.data;
    if (d.credited !== true) {
      return res.status(400).json({
        error: d.message || 'এখনো কোনো GRAM ডিপোজিট পাওয়া যায়নি। সঠিক Comment Code দিয়ে পাঠিয়ে কয়েক সেকেন্ড পর আবার চেষ্টা করুন।',
        data: d,
      });
    }

    const txHash = String(d.txHash || `GRAM-${Date.now()}`).trim();
    if (hasClaimedTxHash(txHash)) {
      return res.status(409).json({ error: 'এই ট্রানজেকশনটি আগেই ক্লেইম করা হয়েছে (TX_ALREADY_CLAIMED)।' });
    }

    const cryptoAmt = Number(d.amount || 0);
    const { gramRateBdt } = getLiveRates();
    const amountBdt = roundBdt(cryptoAmt * gramRateBdt);
    const user = await getOrCreateUser(uid, userName);
    user.balanceBdt = roundBdt((user.balanceBdt || 0) + amountBdt);
    user.totalDepositBdt = roundBdt((user.totalDepositBdt || 0) + amountBdt);
    await dbSet('users', uid, user);

    const deposit = {
      id: `AUTO-${Math.floor(10000 + Math.random() * 89999)}`,
      userId: uid,
      userName: user.name || userName,
      methodId: 'gram_ton',
      methodName: 'GRAM (TON) Auto',
      amountBdt,
      cryptoAmount: cryptoAmt,
      asset: 'GRAM',
      trxId: txHash,
      senderInfo: `${cryptoAmt} GRAM • Code: ${d.usedCode || commentCode}`,
      status: 'Approved',
      autoVerified: true,
      createdAt: formatBdTime(),
      reviewedAt: formatBdTime(),
      ts: Date.now(),
    };
    await dbSet('deposits', deposit.id, deposit);

    // Automatic 5% referral bonus on GRAM Auto-Deposit
    await creditReferralBonusForDeposit(user, amountBdt, deposit.id);

    if (bot && /^\d+$/.test(uid)) {
      bot.sendMessage(
        uid,
        `✅ <b>GRAM (TON) অটো-ডিপোজিট সফল হয়েছে!</b>\n\n<blockquote>💎 পরিমাণ: <b>${cryptoAmt} GRAM</b>\n💰 ব্যালেন্স যোগ: <b>৳${amountBdt.toFixed(2)}</b>\n🔑 TX Hash: <code>${escapeHtml(txHash)}</code>\n💳 নতুন ব্যালেন্স: <b>৳${user.balanceBdt.toFixed(2)}</b></blockquote>`,
        { parse_mode: 'HTML', disable_web_page_preview: true }
      ).catch(() => {});
    }
    const depChId = getSettings().depositChannelId;
    if (bot && depChId) {
      bot.sendMessage(
        depChId,
        buildDepositChannelHtml(deposit, `⚡ <b>AUTO-VERIFIED VIA TRUSTPAY</b> • +${cryptoAmt} GRAM (+৳${amountBdt.toFixed(2)})`),
        { parse_mode: 'HTML', disable_web_page_preview: true }
      ).catch(() => {});
    }

    return res.json({
      success: true,
      credited: true,
      deposit,
      user,
      amount: cryptoAmt,
      amountBdt,
      txHash,
      nextCommentCode: d.nextCommentCode || '',
      apiBalanceGram: d.apiBalanceGram,
    });
  } catch (e) {
    return res.status(500).json({ error: e.message });
  }
});

// Step C: Verify USDT (BEP20) Auto-Deposit
app.post('/api/trustpay/deposit/verify-usdt', async (req, res) => {
  try {
    const uid = String(req.body?.userId || '').trim();
    const userName = String(req.body?.userName || 'User').trim();
    const txHash = String(req.body?.txHash || '').trim();
    if (!uid || !txHash) {
      return res.status(400).json({ error: 'BEP-20 Transaction Hash (0x...) দিন।' });
    }
    if (hasClaimedTxHash(txHash)) {
      return res.status(409).json({ error: 'এই TX Hash আগেই ক্লেইম করা হয়েছে (TX_ALREADY_CLAIMED)।' });
    }

    const out = await trustpayRequest('POST', '/api/v1/merchant/deposit/verify-usdt', {
      externalUserId: uid,
      txHash,
    });
    if (!out.ok) {
      if (out.status === 409) {
        return res.status(409).json({ error: 'এই TX Hash আগেই ব্যবহার হয়ে গেছে (409 TX_ALREADY_CLAIMED)।' });
      }
      return res.status(out.status || 400).json({ error: out.error, code: out.data?.code });
    }

    const d = out.data;
    if (d.credited !== true) {
      return res.status(400).json({
        error: d.message || 'USDT BEP-20 ডিপোজিট ভেরিফাই হয়নি। সঠিক TX Hash দিয়ে আবার চেষ্টা করুন।',
        data: d,
      });
    }

    const cryptoAmt = Number(d.amount || 0);
    const { usdtRateBdt } = getLiveRates();
    const amountBdt = roundBdt(cryptoAmt * usdtRateBdt);
    const user = await getOrCreateUser(uid, userName);
    user.balanceBdt = roundBdt((user.balanceBdt || 0) + amountBdt);
    user.totalDepositBdt = roundBdt((user.totalDepositBdt || 0) + amountBdt);
    await dbSet('users', uid, user);

    const deposit = {
      id: `AUTO-${Math.floor(10000 + Math.random() * 89999)}`,
      userId: uid,
      userName: user.name || userName,
      methodId: 'usdt_bep20',
      methodName: 'USDT (BEP-20) Auto',
      amountBdt,
      cryptoAmount: cryptoAmt,
      asset: 'USDT',
      trxId: String(d.txHash || txHash),
      senderInfo: `${cryptoAmt} USDT (BEP20)`,
      status: 'Approved',
      autoVerified: true,
      createdAt: formatBdTime(),
      reviewedAt: formatBdTime(),
      ts: Date.now(),
    };
    await dbSet('deposits', deposit.id, deposit);

    // Automatic 5% referral bonus on USDT BEP-20 Auto-Deposit
    await creditReferralBonusForDeposit(user, amountBdt, deposit.id);

    if (bot && /^\d+$/.test(uid)) {
      bot.sendMessage(
        uid,
        `✅ <b>USDT (BEP-20) অটো-ডিপোজিট সফল হয়েছে!</b>\n\n<blockquote>💵 পরিমাণ: <b>${cryptoAmt} USDT</b>\n💰 ব্যালেন্স যোগ: <b>৳${amountBdt.toFixed(2)}</b>\n🔑 TX Hash: <code>${escapeHtml(deposit.trxId)}</code>\n💳 নতুন ব্যালেন্স: <b>৳${user.balanceBdt.toFixed(2)}</b></blockquote>`,
        { parse_mode: 'HTML', disable_web_page_preview: true }
      ).catch(() => {});
    }
    const depChId = getSettings().depositChannelId;
    if (bot && depChId) {
      bot.sendMessage(
        depChId,
        buildDepositChannelHtml(deposit, `⚡ <b>AUTO-VERIFIED VIA TRUSTPAY</b> • +${cryptoAmt} USDT (+৳${amountBdt.toFixed(2)})`),
        { parse_mode: 'HTML', disable_web_page_preview: true }
      ).catch(() => {});
    }

    return res.json({
      success: true,
      credited: true,
      deposit,
      user,
      amount: cryptoAmt,
      amountBdt,
      txHash: deposit.trxId,
      nextReferenceCode: d.nextReferenceCode || '',
      apiBalanceUsdt: d.apiBalanceUsdt,
    });
  } catch (e) {
    return res.status(500).json({ error: e.message });
  }
});

// Step 3: Auto-Withdraw (GRAM & USDT BEP20) with unique idempotencyKey & auto-refund on failure
app.post('/api/trustpay/withdraw', async (req, res) => {
  try {
    const uid = String(req.body?.userId || '').trim();
    const userName = String(req.body?.userName || 'User').trim();
    const asset = String(req.body?.asset || '').trim().toUpperCase();
    const amount = Number(req.body?.amount || 0);
    const toAddress = String(req.body?.toAddress || '').trim();
    const comment = String(req.body?.comment || `${BRAND_NAME} Withdraw`).trim();

    if (!uid || !toAddress || !Number.isFinite(amount) || amount <= 0) {
      return res.status(400).json({ error: 'Valid userId, amount এবং toAddress প্রয়োজন।' });
    }
    if (asset !== 'GRAM' && asset !== 'USDT') {
      return res.status(400).json({ error: 'asset must be GRAM or USDT' });
    }

    const { usdtRateBdt, gramRateBdt } = getLiveRates();
    const rate = asset === 'USDT' ? usdtRateBdt : gramRateBdt;
    const costBdt = roundBdt(amount * rate);
    const user = await getOrCreateUser(uid, userName);
    if (user.balanceBdt < costBdt) {
      return res.status(400).json({
        error: `পর্যাপ্ত ব্যালেন্স নেই! প্রয়োজন ৳${costBdt.toFixed(2)}, আপনার ব্যালেন্স ৳${user.balanceBdt.toFixed(2)}`,
      });
    }

    // Deduct before calling TrustPay
    user.balanceBdt = roundBdt(user.balanceBdt - costBdt);
    await dbSet('users', uid, user);

    const idempotencyKey = `wd_${uid}_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`;
    const out = await trustpayRequest('POST', '/api/v1/merchant/withdraw', {
      externalUserId: uid,
      asset,
      amount,
      toAddress,
      idempotencyKey,
      comment,
    });

    if (!out.ok || out.data?.success !== true) {
      // Auto-refund user balance on failure
      user.balanceBdt = roundBdt((user.balanceBdt || 0) + costBdt);
      await dbSet('users', uid, user);
      return res.status(out.status || 400).json({
        error: out.error || 'Withdraw ব্যর্থ হয়েছে — আপনার ব্যালেন্স অটো রিফান্ড করা হয়েছে।',
        refunded: true,
        user,
      });
    }

    const wd = {
      id: out.data.withdrawId || idempotencyKey,
      idempotencyKey,
      userId: uid,
      userName: user.name || userName,
      asset,
      amount,
      costBdt,
      toAddress,
      status: out.data.status || 'completed',
      txHash: out.data.txHash || '',
      explorerUrl: out.data.explorerUrl || '',
      createdAt: formatBdTime(),
      ts: Date.now(),
    };
    await dbSet('withdraws', wd.id, wd);

    return res.json({
      success: true,
      withdraw: wd,
      user,
      remainingBalance: out.data.remainingBalance,
    });
  } catch (e) {
    return res.status(500).json({ error: e.message });
  }
});

// ==================== SECURE ADMIN AUTH & 2FA TELEGRAM OTP ====================
app.post('/api/admin/login', async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const ip = getClientIp(req);
  const now = Date.now();
  const rec = adminLoginAttempts.get(ip);
  if (rec && rec.resetAt > now && rec.count >= 5) {
    const waitMin = Math.max(1, Math.ceil((rec.resetAt - now) / 60000));
    return res.status(429).json({
      error: `অনেকবার ভুল চেষ্টা হয়েছে! ${waitMin} মিনিট পর আবার চেষ্টা করুন।`,
    });
  }

  const username = String(req.body?.username || '').trim();
  const password = String(req.body?.password || '').trim();
  if (!safeEqualStr(username, ADMIN_USERNAME) || !safeEqualStr(password, ADMIN_PASSWORD)) {
    const nextCount = rec && rec.resetAt > now ? rec.count + 1 : 1;
    adminLoginAttempts.set(ip, { count: nextCount, resetAt: now + 15 * 60 * 1000 });
    return res.status(401).json({ error: `ভুল ইউজারনেম অথবা পাসওয়ার্ড! (${Math.max(0, 5 - nextCount)} বার বাকি)` });
  }

  adminLoginAttempts.delete(ip);

  const settings = getSettings();
  const otpTgId = String(settings.adminOtpTelegramId || DEFAULT_ADMIN_OTP_TG_ID).trim();

  if (!bot) {
    return res.status(503).json({
      error: 'Telegram Bot চালু নেই, তাই 6-digit OTP পাঠানো যাচ্ছে না। BOT_TOKEN চেক করুন।',
    });
  }
  if (!/^\d{5,15}$/.test(otpTgId)) {
    return res.status(500).json({ error: 'Admin OTP Telegram ID সঠিকভাবে সেট করা নেই।' });
  }

  // Clean expired challenges
  for (const [cid, item] of pendingAdminOtps.entries()) {
    if (item.expiresAt < now) pendingAdminOtps.delete(cid);
  }

  const otp = String(crypto.randomInt(100000, 1000000));
  const challengeId = crypto.randomBytes(16).toString('hex');
  pendingAdminOtps.set(challengeId, {
    username,
    otp,
    expiresAt: now + 5 * 60 * 1000,
    attempts: 0,
    ip,
  });

  const otpHtml = [
    `🔐 <b>${escapeHtml(BRAND_NAME)} — Admin Login OTP</b>`,
    '',
    `আপনার Admin Vault লগইন ভেরিফিকেশন কোড:`,
    `<blockquote><code>${otp}</code></blockquote>`,
    `⏱ <b>মেয়াদ:</b> ৫ মিনিট`,
    `🕒 <b>সময়:</b> ${escapeHtml(formatBdTime())}`,
    '',
    `⚠️ এই কোডটি কারো সাথে শেয়ার করবেন না। আপনি লগইন না করে থাকলে এটি উপেক্ষা করুন।`,
  ].join('\n');

  try {
    await bot.sendMessage(otpTgId, otpHtml, {
      parse_mode: 'HTML',
      disable_web_page_preview: true,
    });
  } catch (err) {
    pendingAdminOtps.delete(challengeId);
    console.error('[Admin OTP] sendMessage failed:', err?.message || err);
    return res.status(502).json({
      error: 'Telegram-এ OTP পাঠানো যায়নি! নিশ্চিত করুন আপনার TG ID দিয়ে বটে /start করা আছে।',
    });
  }

  return res.json({
    success: true,
    requiresOtp: true,
    challengeId,
    maskedTgId: maskTelegramId(otpTgId),
  });
});

app.post('/api/admin/verify-otp', (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const ip = getClientIp(req);
  const now = Date.now();
  const challengeId = String(req.body?.challengeId || '').trim();
  const otp = String(req.body?.otp || '').replace(/\D/g, '').trim();

  const ch = pendingAdminOtps.get(challengeId);
  if (!ch || ch.expiresAt < now) {
    pendingAdminOtps.delete(challengeId);
    return res.status(401).json({ error: 'OTP-এর মেয়াদ শেষ হয়ে গেছে! অনুগ্রহ করে আবার লগইন করুন।' });
  }
  if (ch.ip !== ip) {
    return res.status(401).json({ error: 'সেশন ম্যাচ করেনি। আবার লগইন করুন।' });
  }
  if (ch.attempts >= 5) {
    pendingAdminOtps.delete(challengeId);
    return res.status(429).json({ error: 'অনেকবার ভুল OTP দেওয়া হয়েছে! আবার নতুন করে লগইন করুন।' });
  }
  if (otp.length !== 6 || !safeEqualStr(otp, ch.otp)) {
    ch.attempts += 1;
    pendingAdminOtps.set(challengeId, ch);
    return res.status(401).json({ error: `ভুল ৬ ডিজিটের কোড! (${Math.max(0, 5 - ch.attempts)} বার বাকি)` });
  }

  pendingAdminOtps.delete(challengeId);
  return res.json({ success: true, token: signAdminToken(ch.username), username: ch.username });
});

app.use('/api/admin', requireAdminAuth);

app.post('/api/admin/logout', (req, res) => {
  if (req.adminToken) revokedAdminTokens.add(req.adminToken);
  return res.json({ success: true });
});

app.get('/api/admin/overview', (req, res) => {
  const settings = getSettings();
  const categories = Array.from(memStore.categories.values());
  const customPlatforms = Array.from(memStore.customPlatforms.values()).sort((a, b) => (a.ts || 0) - (b.ts || 0));
  const premiumProducts = Array.from(memStore.premiumProducts.values()).sort(
    (a, b) => (a.sortOrder ?? 9999) - (b.sortOrder ?? 9999)
  );
  const orders = Array.from(memStore.orders.values()).sort((a, b) => (b.ts || 0) - (a.ts || 0));
  const deposits = Array.from(memStore.deposits.values()).sort((a, b) => (b.ts || 0) - (a.ts || 0));
  res.json({
    success: true,
    categories,
    customPlatforms,
    hiddenPlatforms: Array.isArray(settings.hiddenPlatforms) ? settings.hiddenPlatforms : [],
    premiumProducts,
    orders,
    deposits,
    paymentMethods: settings.paymentMethods,
    orderChannelId: settings.orderChannelId,
    depositChannelId: settings.depositChannelId,
    forceJoinChannels: settings.forceJoinChannels || [],
    adminOtpTelegramId: settings.adminOtpTelegramId || DEFAULT_ADMIN_OTP_TG_ID,
    smmProvider: getPublicProviderSummary(),
    cryptoRates: {
      ...getLiveRates(),
      trustpayEnabled: Boolean(TRUSTPAY_API_KEY),
    },
    supabaseReady,
    supabaseError: supabaseReady ? '' : supabaseLastError,
    totalUsers: memStore.users.size,
  });
});

// ==================== ADMIN CUSTOM PLATFORMS CRUD ====================
app.post('/api/admin/custom-platforms', async (req, res) => {
  const name = String(req.body?.name || '').trim();
  const logoUrl = String(req.body?.logoUrl || '').trim();
  if (!name) return res.status(400).json({ error: 'Platform name is required' });
  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'custom';
  const plat = {
    id: `cplat-${slug}-${Date.now().toString(36)}`,
    name,
    logoUrl,
    isCustom: true,
    createdAt: formatBdTime(),
    ts: Date.now(),
  };
  await dbSet('customPlatforms', plat.id, plat);
  res.json({ success: true, platform: plat });
});

app.delete('/api/admin/custom-platforms/:id', async (req, res) => {
  const pid = String(req.params.id || '');
  await dbDelete('customPlatforms', pid);
  res.json({ success: true });
});

app.delete('/api/admin/platforms/:id', async (req, res) => {
  const pid = String(req.params.id || '').trim();
  if (!pid || pid === 'all') {
    return res.status(400).json({ error: 'Invalid platform ID' });
  }
  if (memStore.customPlatforms.has(pid)) {
    await dbDelete('customPlatforms', pid);
    for (const [cid, cat] of memStore.categories.entries()) {
      if (cat.platform === pid) {
        await dbDelete('categories', cid);
      }
    }
    return res.json({ success: true, deletedType: 'custom' });
  }
  const settings = getSettings();
  const prevHidden = Array.isArray(settings.hiddenPlatforms) ? settings.hiddenPlatforms : [];
  if (!prevHidden.includes(pid)) {
    settings.hiddenPlatforms = [...prevHidden, pid];
    await dbSet('settings', 'main', settings);
  }
  res.json({ success: true, deletedType: 'builtin', hiddenPlatforms: settings.hiddenPlatforms });
});

app.post('/api/admin/platforms/:id/restore', async (req, res) => {
  const pid = String(req.params.id || '').trim();
  const settings = getSettings();
  const prevHidden = Array.isArray(settings.hiddenPlatforms) ? settings.hiddenPlatforms : [];
  settings.hiddenPlatforms = prevHidden.filter((x) => x !== pid);
  await dbSet('settings', 'main', settings);
  res.json({ success: true, hiddenPlatforms: settings.hiddenPlatforms });
});

// ==================== ADMIN PREMIUM PRODUCTS CRUD ====================
app.post('/api/admin/premium-products', async (req, res) => {
  const { platform, title, subtitle, badge, plans } = req.body || {};
  if (!String(title || '').trim()) return res.status(400).json({ error: 'Product title required' });
  const cleanPlans = (Array.isArray(plans) ? plans : [])
    .filter((p) => String(p?.label || '').trim())
    .map((p, idx) => ({
      id: String(p.id || `plan-${Date.now()}-${idx}`),
      label: String(p.label).trim(),
      priceBdt: Math.max(1, roundBdt(p.priceBdt || 100)),
    }));
  if (cleanPlans.length === 0) {
    return res.status(400).json({ error: 'At least one duration/package plan is required' });
  }
  const prod = {
    id: `prem-${Date.now()}`,
    platform: String(platform || 'youtube'),
    title: String(title).trim(),
    subtitle: String(subtitle || 'Instant Delivery • Full Warranty').trim(),
    badge: String(badge || 'Premium').trim(),
    plans: cleanPlans,
  };
  await dbSet('premiumProducts', prod.id, prod);
  res.json({ success: true, product: prod });
});

app.put('/api/admin/premium-products/:id', async (req, res) => {
  const existing = memStore.premiumProducts.get(String(req.params.id));
  if (!existing) return res.status(404).json({ error: 'Premium product not found' });
  const { platform, title, subtitle, badge, plans } = req.body || {};
  const cleanPlans = Array.isArray(plans)
    ? plans
        .filter((p) => String(p?.label || '').trim())
        .map((p, idx) => ({
          id: String(p.id || `plan-${Date.now()}-${idx}`),
          label: String(p.label).trim(),
          priceBdt: Math.max(1, roundBdt(p.priceBdt || 100)),
        }))
    : existing.plans;
  const updated = {
    ...existing,
    platform: platform ? String(platform) : existing.platform,
    title: title ? String(title).trim() : existing.title,
    subtitle: subtitle !== undefined ? String(subtitle).trim() : existing.subtitle,
    badge: badge !== undefined ? String(badge).trim() : existing.badge,
    plans: cleanPlans.length > 0 ? cleanPlans : existing.plans,
  };
  await dbSet('premiumProducts', updated.id, updated);
  res.json({ success: true, product: updated });
});

app.post('/api/admin/premium-products/reorder', async (req, res) => {
  const orderedIds = Array.isArray(req.body?.orderedIds) ? req.body.orderedIds.map(String) : [];
  if (orderedIds.length === 0) return res.status(400).json({ error: 'orderedIds array required' });
  let idx = 0;
  for (const id of orderedIds) {
    const prod = memStore.premiumProducts.get(id);
    if (prod) {
      await dbSet('premiumProducts', id, { ...prod, sortOrder: idx });
      idx += 1;
    }
  }
  const sorted = Array.from(memStore.premiumProducts.values()).sort(
    (a, b) => (a.sortOrder ?? 9999) - (b.sortOrder ?? 9999)
  );
  res.json({ success: true, premiumProducts: sorted });
});

app.delete('/api/admin/premium-products/:id', async (req, res) => {
  await dbDelete('premiumProducts', String(req.params.id));
  res.json({ success: true });
});

// ==================== ADMIN PREMIUM CREDENTIALS & OTP DELIVERY ====================
app.post('/api/admin/orders/:id/deliver', async (req, res) => {
  const ord = memStore.orders.get(String(req.params.id));
  if (!ord) return res.status(404).json({ error: 'Order not found' });
  const username = String(req.body?.username || '').trim();
  const password = String(req.body?.password || '').trim();
  const otp = String(req.body?.otp || '').trim();
  const note = String(req.body?.note || '').trim();

  if (!username || !password) {
    return res.status(400).json({ error: 'Username এবং Password দুটোই দিতে হবে।' });
  }

  const now = formatBdTime();
  ord.credentials = {
    username,
    password,
    otp: otp || ord.credentials?.otp || '',
    note,
    deliveredAt: now,
    otpUpdatedAt: otp ? now : (ord.credentials?.otpUpdatedAt || ''),
  };
  ord.status = 'Completed';
  ord.updatedAt = now;
  await dbSet('orders', ord.id, ord);

  if (bot && ord.channelChatId && ord.channelMessageId) {
    bot.editMessageText(
      buildOrderChannelHtml(ord, '✅ <b>CREDENTIALS DELIVERED BY ADMIN</b>'),
      { chat_id: ord.channelChatId, message_id: ord.channelMessageId, parse_mode: 'HTML', disable_web_page_preview: true }
    ).catch(() => {});
  }

  if (bot && /^\d+$/.test(String(ord.userId))) {
    const svcName = ord.productTitle || ord.serviceName;
    const credLines = [
      `👤 <b>Username / Email:</b>`,
      `<code>${escapeHtml(username)}</code>`,
      '',
      `🔑 <b>Password:</b>`,
      `<code>${escapeHtml(password)}</code>`,
    ];
    if (otp) {
      credLines.push('', `🔐 <b>Login OTP:</b> <code>${escapeHtml(otp)}</code>`);
    }
    if (note) {
      credLines.push('', `📝 <b>Note:</b> ${escapeHtml(note)}`);
    }

    const msgText = [
      `🎉 <b>আপনার প্রিমিয়াম অ্যাকাউন্ট ডেলিভারি হয়েছে!</b>`,
      '',
      `👑 <b>Service:</b> <b>${escapeHtml(svcName)}</b>`,
      `📅 <b>Package:</b> ${escapeHtml(ord.planLabel || '-')} (×${Number(ord.quantity || 1)})`,
      `🆔 <b>Order ID:</b> <code>${escapeHtml(ord.id)}</code>`,
      '',
      `<blockquote>${credLines.join('\n')}</blockquote>`,
      '',
      `📱 অ্যাপের <b>Orders</b> সেকশনে গিয়ে অর্ডারে ক্লিক করলেও সব তথ্য দেখতে ও কপি করতে পারবেন।`,
    ].join('\n');

    bot.sendMessage(ord.userId, msgText, {
      parse_mode: 'HTML',
      disable_web_page_preview: true,
    }).catch(() => {});
  }

  res.json({ success: true, order: ord });
});

app.post('/api/admin/orders/:id/otp', async (req, res) => {
  const ord = memStore.orders.get(String(req.params.id));
  if (!ord) return res.status(404).json({ error: 'Order not found' });
  const otp = String(req.body?.otp || '').trim();
  if (!otp) return res.status(400).json({ error: 'OTP কোড লিখুন।' });

  const now = formatBdTime();
  ord.credentials = {
    ...(ord.credentials || { username: '', password: '', note: '', deliveredAt: now }),
    otp,
    otpUpdatedAt: now,
  };
  ord.updatedAt = now;
  await dbSet('orders', ord.id, ord);

  if (bot && /^\d+$/.test(String(ord.userId))) {
    const svcName = ord.productTitle || ord.serviceName;
    const msgText = [
      `🔐 <b>${escapeHtml(svcName)} Login OTP</b>`,
      '',
      `🆔 <b>Order ID:</b> <code>${escapeHtml(ord.id)}</code>`,
      '',
      `<blockquote>🔢 <b>OTP Code:</b> <code>${escapeHtml(otp)}</code></blockquote>`,
      '',
      `⚡ দ্রুত লগইন সম্পন্ন করুন — <b>${escapeHtml(BRAND_NAME)}</b>`,
    ].join('\n');

    bot.sendMessage(ord.userId, msgText, {
      parse_mode: 'HTML',
      disable_web_page_preview: true,
    }).catch(() => {});
  }

  res.json({ success: true, order: ord });
});

app.post('/api/admin/categories', async (req, res) => {
  const { platform, name, isNew, isPremium } = req.body || {};
  if (!String(name || '').trim()) return res.status(400).json({ error: 'Category name required' });
  const cat = {
    id: `cat-${Date.now()}`,
    platform: String(platform || 'facebook'),
    name: String(name).trim(),
    isNew: Boolean(isNew),
    isPremium: Boolean(isPremium),
    services: [],
  };
  await dbSet('categories', cat.id, cat);
  res.json({ success: true, category: cat });
});

app.put('/api/admin/categories/:id', async (req, res) => {
  const cat = memStore.categories.get(String(req.params.id));
  if (!cat) return res.status(404).json({ error: 'Category not found' });
  const { platform, name, isNew, isPremium } = req.body || {};
  const updated = {
    ...cat,
    platform: platform || cat.platform,
    name: String(name || cat.name).trim(),
    isNew: isNew !== undefined ? Boolean(isNew) : cat.isNew,
    isPremium: isPremium !== undefined ? Boolean(isPremium) : cat.isPremium,
  };
  await dbSet('categories', cat.id, updated);
  res.json({ success: true, category: updated });
});

app.delete('/api/admin/categories/:id', async (req, res) => {
  await dbDelete('categories', String(req.params.id));
  res.json({ success: true });
});

app.post('/api/admin/categories/:id/services', async (req, res) => {
  const cat = memStore.categories.get(String(req.params.id));
  if (!cat) return res.status(404).json({ error: 'Category not found' });
  const d = req.body || {};
  const cleanName = String(d.name || '').trim();
  if (!cleanName) return res.status(400).json({ error: 'Service name is required' });
  const srv = {
    id: Number(d.id) || Math.floor(700 + Math.random() * 299),
    name: cleanName,
    rateBdt: Math.max(0.01, parseFloat(d.rateBdt) || 10),
    min: Math.max(1, parseInt(d.min, 10) || 10),
    max: Math.max(10, parseInt(d.max, 10) || 10000),
    avgTime: String(d.avgTime || 'Instant ⚡').trim(),
    isInstant: Boolean(d.isInstant),
  };
  const updated = { ...cat, services: [...(cat.services || []), srv] };
  await dbSet('categories', cat.id, updated);
  res.json({ success: true, category: updated, service: srv });
});

app.put('/api/admin/categories/:id/services/:srvId', async (req, res) => {
  const cat = memStore.categories.get(String(req.params.id));
  if (!cat) return res.status(404).json({ error: 'Category not found' });
  const targetSrvId = Number(req.params.srvId);
  const d = req.body || {};
  const updatedServices = (cat.services || []).map((s) =>
    Number(s.id) === targetSrvId
      ? {
          id: Number(d.id) || s.id,
          name: String(d.name || s.name).trim(),
          rateBdt: Math.max(0.01, parseFloat(d.rateBdt) || s.rateBdt),
          min: Math.max(1, parseInt(d.min, 10) || s.min),
          max: Math.max(10, parseInt(d.max, 10) || s.max),
          avgTime: String(d.avgTime || s.avgTime).trim(),
          isInstant: d.isInstant !== undefined ? Boolean(d.isInstant) : s.isInstant,
        }
      : s
  );
  const updated = { ...cat, services: updatedServices };
  await dbSet('categories', cat.id, updated);
  res.json({ success: true, category: updated });
});

app.delete('/api/admin/categories/:id/services/:srvId', async (req, res) => {
  const cat = memStore.categories.get(String(req.params.id));
  if (!cat) return res.status(404).json({ error: 'Category not found' });
  const targetSrvId = Number(req.params.srvId);
  const updated = { ...cat, services: (cat.services || []).filter((s) => Number(s.id) !== targetSrvId) };
  await dbSet('categories', cat.id, updated);
  res.json({ success: true, category: updated });
});

app.post('/api/admin/deposits/:id/approve', async (req, res) => {
  const out = await approveDepositById(req.params.id);
  if (!out.ok) return res.status(400).json(out);
  res.json({ success: true, ...out });
});

app.post('/api/admin/deposits/:id/reject', async (req, res) => {
  const out = await rejectDepositById(req.params.id);
  if (!out.ok) return res.status(400).json(out);
  res.json({ success: true, ...out });
});

app.post('/api/admin/orders/:id/status', async (req, res) => {
  const existingOrd = memStore.orders.get(String(req.params.id));
  if (existingOrd?.providerOrderId) {
    return res.status(400).json({
      error: '⚡ এটি Auto API অর্ডার — অ্যাডমিন ম্যানুয়ালি Approve/Decline করতে পারবে না, API থেকে রিয়েল-টাইম আপডেট হবে।',
    });
  }
  const out = await updateOrderStatusById(req.params.id, req.body?.status);
  if (!out.ok) return res.status(400).json(out);
  res.json({ success: true, ...out });
});

app.post('/api/admin/settings', async (req, res) => {
  const current = getSettings();
  const nextUsdt = req.body?.usdtRateBdt !== undefined && Number(req.body.usdtRateBdt) > 0
    ? roundBdt(req.body.usdtRateBdt)
    : (Number(current.usdtRateBdt) > 0 ? Number(current.usdtRateBdt) : USDT_RATE_BDT);
  const nextGram = req.body?.gramRateBdt !== undefined && Number(req.body.gramRateBdt) > 0
    ? roundBdt(req.body.gramRateBdt)
    : (Number(current.gramRateBdt) > 0 ? Number(current.gramRateBdt) : GRAM_RATE_BDT);

  const baseMethods = Array.isArray(req.body?.paymentMethods) ? req.body.paymentMethods : current.paymentMethods;
  const currentMap = new Map((current.paymentMethods || []).map((m) => [m.id, m]));
  const syncedMethods = (baseMethods || []).map((m) => {
    if (m.id === 'usdt_bep20') {
      const lockedAddr = currentMap.get('usdt_bep20')?.address || '0x69B5684C1B02F0a930B3372a832370a2CD682B35';
      return { ...m, address: lockedAddr, rateNote: `1 USDT = ৳${nextUsdt.toFixed(2)}` };
    }
    if (m.id === 'gram_ton') {
      const lockedAddr = currentMap.get('gram_ton')?.address || 'UQDXy7XLX29M2M6eK9aj2P1QaPw_EkMmy9SYnL0XJui3ltJ5';
      return { ...m, address: lockedAddr, rateNote: `1 GRAM = ৳${nextGram.toFixed(2)} (Auto)` };
    }
    return m;
  });

  const nextOrderCh = req.body?.orderChannelId !== undefined && String(req.body.orderChannelId).trim() !== ''
    ? String(req.body.orderChannelId).trim()
    : current.orderChannelId;
  const nextDepositCh = req.body?.depositChannelId !== undefined && String(req.body.depositChannelId).trim() !== ''
    ? String(req.body.depositChannelId).trim()
    : current.depositChannelId;

  const next = {
    ...current,
    paymentMethods: syncedMethods,
    orderChannelId: nextOrderCh,
    depositChannelId: nextDepositCh,
    usdtRateBdt: nextUsdt,
    gramRateBdt: nextGram,
  };
  await dbSet('settings', 'main', next);
  res.json({ success: true, settings: next, cryptoRates: { usdtRateBdt: nextUsdt, gramRateBdt: nextGram, trustpayEnabled: Boolean(TRUSTPAY_API_KEY) } });
});

app.post('/api/admin/force-join-channels', async (req, res) => {
  const rawList = Array.isArray(req.body?.channels) ? req.body.channels : [];
  const cleaned = rawList
    .map((c, idx) => normalizeForceJoinChannel(c, idx))
    .filter((c) => c.url);
  const current = getSettings();
  const next = {
    ...current,
    forceJoinChannels: cleaned,
  };
  await dbSet('settings', 'main', next);
  return res.json({ success: true, forceJoinChannels: cleaned });
});

app.post('/api/admin/security-settings', async (req, res) => {
  const newTgId = String(req.body?.adminOtpTelegramId || '').replace(/\D/g, '').trim();
  if (!/^\d{5,15}$/.test(newTgId)) {
    return res.status(400).json({ error: 'সঠিক সংখ্যার Telegram User ID দিন (যেমন: 8799135330)।' });
  }
  const current = getSettings();
  const next = {
    ...current,
    adminOtpTelegramId: newTgId,
  };
  await dbSet('settings', 'main', next);

  if (bot) {
    bot.sendMessage(
      newTgId,
      `🛡️ <b>${escapeHtml(BRAND_NAME)} — Admin OTP ID Updated</b>\n\nএখন থেকে Admin Panel লগইন করার ৬ ডিজিটের ভেরিফিকেশন কোড এই Telegram ID (<code>${newTgId}</code>)-এ পাঠানো হবে।`,
      { parse_mode: 'HTML', disable_web_page_preview: true }
    ).catch(() => {});
  }

  return res.json({ success: true, adminOtpTelegramId: newTgId });
});

// ==================== ADMIN TRUSTPAY BALANCE & HISTORY ====================
app.get('/api/admin/trustpay/balance', async (_req, res) => {
  const out = await trustpayRequest('GET', '/api/v1/merchant/balance');
  if (!out.ok) return res.status(out.status || 400).json({ error: out.error });
  return res.json(out.data);
});

app.get('/api/admin/trustpay/transactions', async (_req, res) => {
  const out = await trustpayRequest('GET', '/api/v1/merchant/transactions');
  if (!out.ok) return res.status(out.status || 400).json({ error: out.error });
  return res.json(out.data);
});

app.post('/api/admin/trustpay/withdraw', async (req, res) => {
  const asset = String(req.body?.asset || '').trim().toUpperCase();
  const amount = Number(req.body?.amount || 0);
  const toAddress = String(req.body?.toAddress || '').trim();
  const comment = String(req.body?.comment || `${BRAND_NAME} Admin Withdraw`).trim();
  if ((asset !== 'GRAM' && asset !== 'USDT') || !toAddress || !Number.isFinite(amount) || amount <= 0) {
    return res.status(400).json({ error: 'Valid asset (GRAM/USDT), amount ও toAddress দিন।' });
  }
  const idempotencyKey = `wd_admin_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`;
  const out = await trustpayRequest('POST', '/api/v1/merchant/withdraw', {
    externalUserId: 'admin',
    asset,
    amount,
    toAddress,
    idempotencyKey,
    comment,
  });
  if (!out.ok) return res.status(out.status || 400).json({ error: out.error });
  return res.json(out.data);
});

// ==================== ADMIN USER MANAGEMENT (FAST PAGINATED + AVATAR + BALANCE + BAN) ====================
const avatarUrlCache = new Map();

app.get('/api/user-avatar/:id', async (req, res) => {
  const uid = String(req.params.id || '').trim();
  const u = memStore.users.get(uid);
  if (u?.photoUrl) return res.redirect(u.photoUrl);

  const cached = avatarUrlCache.get(uid);
  if (cached && cached.exp > Date.now()) {
    if (!cached.url) return res.status(404).end();
    return res.redirect(cached.url);
  }

  if (!bot || !/^\d+$/.test(uid)) return res.status(404).end();
  try {
    const photos = await bot.getUserProfilePhotos(Number(uid), { limit: 1 });
    const sizes = photos?.photos?.[0];
    const fileId = sizes?.[0]?.file_id;
    if (!fileId) {
      avatarUrlCache.set(uid, { url: '', exp: Date.now() + 30 * 60 * 1000 });
      return res.status(404).end();
    }
    const file = await bot.getFile(fileId);
    const fileUrl = `https://api.telegram.org/file/bot${BOT_TOKEN}/${file.file_path}`;
    const imgResp = await axios.get(fileUrl, { responseType: 'arraybuffer', timeout: 10000 });
    res.set('Cache-Control', 'public, max-age=1800');
    res.set('Content-Type', imgResp.headers['content-type'] || 'image/jpeg');
    return res.send(Buffer.from(imgResp.data));
  } catch (_) {
    avatarUrlCache.set(uid, { url: '', exp: Date.now() + 15 * 60 * 1000 });
    return res.status(404).end();
  }
});

app.get('/api/admin/users', (req, res) => {
  const filter = String(req.query.filter || 'all').toLowerCase();
  const q = String(req.query.q || '').trim().toLowerCase();
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(50, Math.max(5, parseInt(req.query.limit, 10) || 25));

  const allUsers = Array.from(memStore.users.values()).sort((a, b) => (b.ts || 0) - (a.ts || 0));
  const counts = {
    all: allUsers.length,
    active: allUsers.filter((u) => !u.banned && Number(u.totalDepositBdt || 0) >= 1).length,
    inactive: allUsers.filter((u) => !u.banned && Number(u.totalDepositBdt || 0) < 1).length,
    banned: allUsers.filter((u) => Boolean(u.banned)).length,
  };

  const filtered = allUsers.filter((u) => {
    if (filter === 'active' && (u.banned || Number(u.totalDepositBdt || 0) < 1)) return false;
    if (filter === 'inactive' && (u.banned || Number(u.totalDepositBdt || 0) >= 1)) return false;
    if (filter === 'banned' && !u.banned) return false;
    if (!q) return true;
    return (
      String(u.name || '').toLowerCase().includes(q) ||
      String(u.username || '').toLowerCase().includes(q) ||
      String(u.userId || '').toLowerCase().includes(q)
    );
  });

  const start = (page - 1) * limit;
  const slice = filtered.slice(start, start + limit).map((u) => ({
    userId: u.userId,
    name: u.name || 'User',
    username: u.username || '',
    photoUrl: u.photoUrl || '',
    balanceBdt: roundBdt(u.balanceBdt || 0),
    totalDepositBdt: roundBdt(u.totalDepositBdt || 0),
    totalSpentBdt: roundBdt(u.totalSpentBdt || 0),
    banned: Boolean(u.banned),
    createdAt: u.createdAt || '',
  }));

  res.json({
    success: true,
    counts,
    total: filtered.length,
    page,
    limit,
    hasMore: start + limit < filtered.length,
    users: slice,
  });
});

app.post('/api/admin/users/:id/balance', async (req, res) => {
  const uid = String(req.params.id || '').trim();
  const u = memStore.users.get(uid);
  if (!u) return res.status(404).json({ error: 'User not found' });

  const action = String(req.body?.action || '').toLowerCase();
  const amount = roundBdt(req.body?.amountBdt);
  const note = String(req.body?.note || '').trim();
  if (!Number.isFinite(amount) || amount <= 0) {
    return res.status(400).json({ error: 'সঠিক টাকার পরিমাণ দিন।' });
  }
  if (action !== 'add' && action !== 'minus') {
    return res.status(400).json({ error: 'Invalid action (use add or minus)' });
  }

  if (action === 'add') {
    u.balanceBdt = roundBdt((u.balanceBdt || 0) + amount);
  } else {
    u.balanceBdt = roundBdt(Math.max(0, (u.balanceBdt || 0) - amount));
  }
  await dbSet('users', u.userId, u);

  if (bot && /^\d+$/.test(u.userId)) {
    const msg = action === 'add'
      ? `💰 <b>অ্যাডমিন আপনার ব্যালেন্সে টাকা যোগ করেছেন!</b>\n\n<blockquote>➕ যোগ হয়েছে: <b>৳${amount.toFixed(2)}</b>\n💳 নতুন ব্যালেন্স: <b>৳${u.balanceBdt.toFixed(2)}</b>${note ? `\n📝 নোট: ${escapeHtml(note)}` : ''}</blockquote>`
      : `⚠️ <b>অ্যাডমিন আপনার ব্যালেন্স থেকে টাকা কেটে নিয়েছেন!</b>\n\n<blockquote>➖ কাটা হয়েছে: <b>৳${amount.toFixed(2)}</b>\n💳 নতুন ব্যালেন্স: <b>৳${u.balanceBdt.toFixed(2)}</b>${note ? `\n📝 নোট: ${escapeHtml(note)}` : ''}</blockquote>`;
    bot.sendMessage(u.userId, msg, { parse_mode: 'HTML', disable_web_page_preview: true }).catch(() => {});
  }

  res.json({ success: true, user: u });
});

app.post('/api/admin/users/:id/ban', async (req, res) => {
  const uid = String(req.params.id || '').trim();
  const u = memStore.users.get(uid);
  if (!u) return res.status(404).json({ error: 'User not found' });

  const nextBanned = Boolean(req.body?.banned);
  u.banned = nextBanned;
  await dbSet('users', u.userId, u);

  if (bot && /^\d+$/.test(u.userId)) {
    const msg = nextBanned
      ? `🚫 <b>আপনার অ্যাকাউন্টটি ব্যান (Suspended) করা হয়েছে!</b>\n\nবিস্তারিত জানতে অ্যাডমিন/সাপোর্টে যোগাযোগ করুন।`
      : `✅ <b>আপনার অ্যাকাউন্টটি আনব্যান (Unbanned) করা হয়েছে!</b>\n\nএখন থেকে আবার নিয়মিত সার্ভিস ব্যবহার করতে পারবেন। ⚡`;
    bot.sendMessage(u.userId, msg, { parse_mode: 'HTML', disable_web_page_preview: true }).catch(() => {});
  }

  res.json({ success: true, user: u });
});

// ==================== FAST SERVER-SIDE BACKGROUND BROADCAST ENGINE ====================
async function runBackgroundBroadcast(job, photoBuffer, photoUrl) {
  const BATCH_SIZE = 20;
  const targets = job.targetIds || [];
  const htmlCaption = [
    job.title ? `<b>📢 ${escapeHtml(job.title)}</b>` : '',
    job.title && job.body ? '' : null,
    job.body ? escapeHtml(job.body) : '',
  ].filter((x) => x !== null && x !== undefined).join('\n').trim();

  const sendOne = async (chatId) => {
    try {
      if (photoBuffer) {
        await bot.sendPhoto(chatId, photoBuffer, { caption: htmlCaption, parse_mode: 'HTML' });
      } else if (photoUrl) {
        await bot.sendPhoto(chatId, photoUrl, { caption: htmlCaption, parse_mode: 'HTML' });
      } else {
        await bot.sendMessage(chatId, htmlCaption, { parse_mode: 'HTML', disable_web_page_preview: true });
      }
      return true;
    } catch (err) {
      const retryAfter = err?.response?.body?.parameters?.retry_after;
      if (retryAfter && retryAfter <= 15) {
        await new Promise((r) => setTimeout(r, (retryAfter + 0.5) * 1000));
        try {
          if (photoBuffer) {
            await bot.sendPhoto(chatId, photoBuffer, { caption: htmlCaption, parse_mode: 'HTML' });
          } else if (photoUrl) {
            await bot.sendPhoto(chatId, photoUrl, { caption: htmlCaption, parse_mode: 'HTML' });
          } else {
            await bot.sendMessage(chatId, htmlCaption, { parse_mode: 'HTML', disable_web_page_preview: true });
          }
          return true;
        } catch (_) {
          return false;
        }
      }
      return false;
    }
  };

  try {
    for (let i = 0; i < targets.length; i += BATCH_SIZE) {
      const batch = targets.slice(i, i + BATCH_SIZE);
      const t0 = Date.now();
      const results = await Promise.all(batch.map((uid) => sendOne(uid)));
      for (const ok of results) {
        if (ok) job.sent += 1;
        else job.failed += 1;
      }
      memStore.broadcasts.set(job.id, { ...job, targetIds: undefined });
      const elapsed = Date.now() - t0;
      if (i + BATCH_SIZE < targets.length && elapsed < 950) {
        await new Promise((r) => setTimeout(r, 950 - elapsed));
      }
    }
    job.status = 'completed';
    job.completedAt = formatBdTime();
  } catch (e) {
    job.status = 'failed';
    job.error = e.message;
  }

  const finalRecord = { ...job, targetIds: undefined };
  await dbSet('broadcasts', job.id, finalRecord);
}

app.get('/api/admin/broadcasts', (_req, res) => {
  const list = Array.from(memStore.broadcasts.values())
    .sort((a, b) => (b.ts || 0) - (a.ts || 0))
    .slice(0, 15);
  res.json({ success: true, broadcasts: list });
});

app.post('/api/admin/broadcast', async (req, res) => {
  if (!bot) return res.status(503).json({ error: 'Telegram Bot চালু নেই (BOT_TOKEN চেক করুন)।' });
  const title = String(req.body?.title || '').trim();
  const body = String(req.body?.body || '').trim();
  const imageBase64 = String(req.body?.imageBase64 || '').trim();
  const imageUrl = String(req.body?.imageUrl || '').trim();
  const audience = String(req.body?.audience || 'all').toLowerCase();

  if (!title && !body) {
    return res.status(400).json({ error: 'Title অথবা Message লিখুন।' });
  }

  let photoBuffer = null;
  if (imageBase64) {
    const match = imageBase64.match(/^data:image\/[a-zA-Z0-9.+-]+;base64,(.+)$/);
    if (match?.[1]) {
      photoBuffer = Buffer.from(match[1], 'base64');
    }
  }

  const targetIds = Array.from(memStore.users.values())
    .filter((u) => /^\d+$/.test(String(u.userId || '')))
    .filter((u) => {
      if (audience === 'active') return !u.banned && Number(u.totalDepositBdt || 0) >= 1;
      if (audience === 'inactive') return !u.banned && Number(u.totalDepositBdt || 0) < 1;
      return !u.banned;
    })
    .map((u) => String(u.userId));

  const job = {
    id: `BC-${Date.now()}`,
    title,
    body,
    hasImage: Boolean(photoBuffer || imageUrl),
    audience,
    total: targetIds.length,
    sent: 0,
    failed: 0,
    status: targetIds.length > 0 ? 'running' : 'completed',
    createdAt: formatBdTime(),
    completedAt: targetIds.length > 0 ? '' : formatBdTime(),
    ts: Date.now(),
    targetIds,
  };

  await dbSet('broadcasts', job.id, { ...job, targetIds: undefined });

  if (targetIds.length > 0) {
    setImmediate(() => {
      runBackgroundBroadcast(job, photoBuffer, imageUrl).catch((e) =>
        console.warn('[Broadcast background error]:', e.message)
      );
    });
  }

  res.json({
    success: true,
    broadcast: { ...job, targetIds: undefined },
  });
});

// ==================== ADMIN SMM PROVIDER API v2 CONTROL ====================
app.post('/api/admin/provider/config', async (req, res) => {
  const current = getSettings();
  const prev = getSmmProviderConfig();
  const incomingKey = String(req.body?.apiKey || '').trim();
  const nextProvider = {
    ...prev,
    name: String(req.body?.name || prev.name || 'DisneySMM').trim(),
    apiUrl: String(req.body?.apiUrl || prev.apiUrl || 'https://disneysmm.com/api/v2').trim(),
    apiKey: incomingKey && !incomingKey.includes('****') ? incomingKey : prev.apiKey,
    enabled: req.body?.enabled !== undefined ? Boolean(req.body.enabled) : prev.enabled,
    usdToBdt: Math.max(1, Number(req.body?.usdToBdt || prev.usdToBdt || 125)),
    profitPercent: Math.max(0, Math.min(500, Number(req.body?.profitPercent ?? prev.profitPercent ?? 20))),
    autoForwardOrders: req.body?.autoForwardOrders !== undefined ? Boolean(req.body.autoForwardOrders) : prev.autoForwardOrders,
    hideManualServices: req.body?.hideManualServices !== undefined ? Boolean(req.body.hideManualServices) : prev.hideManualServices,
  };

  // Test live balance if key is present
  if (nextProvider.apiUrl && nextProvider.apiKey) {
    const bal = await callSmmProvider({ action: 'balance' }, nextProvider);
    if (bal.ok && bal.data?.balance !== undefined) {
      nextProvider.lastBalance = String(bal.data.balance);
      if (bal.data.currency) nextProvider.currency = String(bal.data.currency).toUpperCase();
    }
  }

  await dbSet('settings', 'main', {
    ...current,
    smmProvider: nextProvider,
  });

  // If enabled & key exists, optionally trigger immediate sync if requested
  if (req.body?.syncNow && nextProvider.apiUrl && nextProvider.apiKey) {
    const syncRes = await syncSmmProviderCatalog(nextProvider);
    if (!syncRes.ok) {
      return res.status(400).json({ error: syncRes.error, provider: getPublicProviderSummary() });
    }
    return res.json({
      success: true,
      synced: true,
      categoriesCount: syncRes.categoriesCount,
      servicesCount: syncRes.servicesCount,
      provider: syncRes.provider,
    });
  }

  return res.json({ success: true, provider: getPublicProviderSummary() });
});

app.post('/api/admin/provider/sync-services', async (req, res) => {
  const out = await syncSmmProviderCatalog();
  if (!out.ok) return res.status(400).json({ error: out.error });
  return res.json({
    success: true,
    balance: out.balance,
    currency: out.currency,
    categoriesCount: out.categoriesCount,
    servicesCount: out.servicesCount,
    provider: out.provider,
  });
});

app.post('/api/admin/provider/sync-orders', async (req, res) => {
  const out = await syncActiveProviderOrders();
  return res.json({ success: true, ...out });
});

app.post('/api/admin/orders/:id/refill', async (req, res) => {
  const ord = memStore.orders.get(String(req.params.id));
  if (!ord) return res.status(404).json({ error: 'Order not found' });
  if (!ord.providerOrderId) return res.status(400).json({ error: 'এটি API অর্ডার নয়।' });
  const out = await callSmmProvider({ action: 'refill', order: String(ord.providerOrderId) });
  if (!out.ok) return res.status(400).json({ error: out.error || 'Refill ব্যর্থ হয়েছে।' });
  const refillId = out.data?.refill ? String(out.data.refill) : 'requested';
  ord.refillId = refillId;
  ord.updatedAt = formatBdTime();
  await dbSet('orders', ord.id, ord);
  return res.json({ success: true, refillId, order: ord });
});

app.post('/api/admin/orders/:id/provider-cancel', async (req, res) => {
  const ord = memStore.orders.get(String(req.params.id));
  if (!ord) return res.status(404).json({ error: 'Order not found' });
  if (!ord.providerOrderId) return res.status(400).json({ error: 'এটি API অর্ডার নয়।' });
  const out = await callSmmProvider({ action: 'cancel', orders: String(ord.providerOrderId) });
  if (!out.ok) return res.status(400).json({ error: out.error || 'API Cancel ব্যর্থ হয়েছে।' });
  const firstItem = Array.isArray(out.data) ? out.data[0] : out.data;
  if (firstItem?.cancel && typeof firstItem.cancel === 'object' && firstItem.cancel.error) {
    return res.status(400).json({ error: String(firstItem.cancel.error) });
  }
  ord.providerCancelRequested = true;
  ord.updatedAt = formatBdTime();
  await dbSet('orders', ord.id, ord);
  return res.json({ success: true, data: out.data, order: ord });
});

// ==================== SERVE BUILT REACT FRONTEND ====================
const distDir = path.join(__dirname, 'dist');
if (fs.existsSync(distDir)) {
  const sendFreshIndex = (_req, res) => {
    res.set({
      'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
      Pragma: 'no-cache',
      Expires: '0',
    });
    res.sendFile(path.join(distDir, 'index.html'));
  };

  app.get('/', sendFreshIndex);
  app.use(
    express.static(distDir, {
      index: false,
      setHeaders: (res, filePath) => {
        if (filePath.endsWith('index.html')) {
          res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
          res.setHeader('Pragma', 'no-cache');
          res.setHeader('Expires', '0');
        }
      },
    })
  );
  app.use(sendFreshIndex);
}

initStore().then(() => {
  app.listen(PORT, () => {
    console.log(`[${BRAND_NAME}] Server live on port ${PORT}`);
  });

  // Auto-load provider catalog on boot if enabled
  const prov = getSmmProviderConfig();
  if (prov.enabled && prov.apiUrl && prov.apiKey) {
    syncSmmProviderCatalog(prov)
      .then((r) => {
        if (r.ok) console.log(`[SMM Provider] Boot synced ${r.servicesCount} services across ${r.categoriesCount} categories.`);
      })
      .catch(() => {});
  }

  // Background order status sync every 30 seconds for real-time API status updates
  setInterval(() => {
    syncActiveProviderOrders().catch(() => {});
  }, 30 * 1000);
});
