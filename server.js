require('dotenv').config();
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const express = require('express');
const cors = require('cors');
const { createClient } = require('@supabase/supabase-js');
const TelegramBot = require('node-telegram-bot-api');

const PORT = Number(process.env.PORT || 3000);
const BRAND_NAME = 'Ꮢᴏɴᴜᴋ Sᴍᴍ Ꮲᴀɴᴇʟ';
const SUPABASE_URL = String(process.env.SUPABASE_URL || '').trim();
const SUPABASE_KEY = String(process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
const BOT_TOKEN = String(process.env.BOT_TOKEN || '').trim();
const RAW_APP_URL = String(process.env.APP_URL || process.env.RENDER_EXTERNAL_URL || '').trim().replace(/\/+$/, '');
const APP_URL = (!RAW_APP_URL || RAW_APP_URL.includes('YOUR-RENDER-URL'))
  ? 'https://ronuk-smm-panel.onrender.com'
  : RAW_APP_URL;
const ADMIN_USERNAME = String(process.env.ADMIN_USERNAME || 'ronukadmin').trim();
const ADMIN_PASSWORD = String(process.env.ADMIN_PASSWORD || 'Ronuk@2026#Admin').trim();
const ADMIN_SECRET_PATH = '/rnk-admin-vault-99x';
const TOKEN_SIGN_SECRET = crypto
  .createHash('sha256')
  .update(`${BOT_TOKEN || 'ronuk'}:${ADMIN_PASSWORD}:vault_v1`)
  .digest('hex');

function signAdminToken(username) {
  const payload = Buffer.from(JSON.stringify({ u: username, exp: Date.now() + 7 * 24 * 3600 * 1000 })).toString('base64url');
  const sig = crypto.createHmac('sha256', TOKEN_SIGN_SECRET).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

function verifyAdminToken(token) {
  try {
    const [payload, sig] = String(token || '').split('.');
    if (!payload || !sig) return false;
    const expected = crypto.createHmac('sha256', TOKEN_SIGN_SECRET).update(payload).digest('base64url');
    if (sig !== expected) return false;
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    return Boolean(parsed && parsed.exp > Date.now());
  } catch (_) {
    return false;
  }
}

function requireAdminAuth(req, res, next) {
  const auth = String(req.headers.authorization || '');
  const token = auth.startsWith('Bearer ') ? auth.slice(7).trim() : '';
  if (!verifyAdminToken(token)) {
    return res.status(401).json({ error: 'Unauthorized — Admin login required' });
  }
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
  { id: 'bkash', name: 'bKash', subtitle: 'Personal Send Money • Manual Approval', badge: 'Popular', type: 'fiat', accountLabel: 'bKash Personal Number', address: '01700-000000', minBdt: 50, rateNote: '1 BDT = ৳1.00', accent: '#E2136E' },
  { id: 'nagad', name: 'Nagad', subtitle: 'Personal Send Money • Manual Approval', badge: 'Fast', type: 'fiat', accountLabel: 'Nagad Personal Number', address: '01800-000000', minBdt: 50, rateNote: '1 BDT = ৳1.00', accent: '#F6921E' },
  { id: 'usdt_bep20', name: 'USDT (BEP-20)', subtitle: 'BNB Smart Chain • Manual Approval', badge: 'Crypto', type: 'crypto', accountLabel: 'USDT BEP-20 Wallet Address', address: '0x71C7656EC7ab88b098defB751B7401B5f6d8976F', minBdt: 125, rateNote: '1 USDT = ৳125.00', accent: '#26A17B' },
  { id: 'gram_ton', name: 'GRAM (TON)', subtitle: 'TON Network • Manual Approval', badge: 'Crypto', type: 'crypto', accountLabel: 'GRAM / TON Wallet Address', address: 'UQDaMgqOpvhdqNXHicYl_muvjEHVkDjJRn3-2iUFKhZPn4Ck', minBdt: 100, rateNote: 'Live GRAM Rate (Admin Verified)', accent: '#0098EA' },
];

// ==================== SUPABASE + MEMORY STORE ====================
const memStore = {
  users: new Map(),
  categories: new Map(),
  orders: new Map(),
  deposits: new Map(),
  settings: new Map(),
};
let supabaseReady = false;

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
      const { data, error } = await supabase.from('ronuk_docs').select('collection, id, data');
      if (!error && Array.isArray(data)) {
        supabaseReady = true;
        for (const row of data) {
          if (memStore[row.collection]) {
            memStore[row.collection].set(String(row.id), row.data || {});
          }
        }
        console.log(`[Supabase] ✓ Loaded ${data.length} docs from ronuk_docs.`);
      } else {
        console.warn('[Supabase] Table ronuk_docs not ready yet — run supabase_schema.sql in Supabase SQL Editor. Using memory store until table exists:', error?.message);
      }
    } catch (e) {
      console.warn('[Supabase] Init warning:', e.message);
    }
  }

  // Seed default categories if empty
  if (memStore.categories.size === 0) {
    for (const cat of DEFAULT_CATEGORIES) {
      await dbSet('categories', cat.id, cat);
    }
  }

  // Seed default settings if empty
  const existingSettings = memStore.settings.get('main') || {};
  const mergedSettings = {
    paymentMethods: Array.isArray(existingSettings.paymentMethods) && existingSettings.paymentMethods.length > 0
      ? existingSettings.paymentMethods
      : DEFAULT_PAYMENT_METHODS,
    orderChannelId: String(existingSettings.orderChannelId || process.env.ORDER_CHANNEL_ID || '').trim(),
    depositChannelId: String(existingSettings.depositChannelId || process.env.DEPOSIT_CHANNEL_ID || '').trim(),
  };
  await dbSet('settings', 'main', mergedSettings);
}

function getSettings() {
  return memStore.settings.get('main') || {
    paymentMethods: DEFAULT_PAYMENT_METHODS,
    orderChannelId: String(process.env.ORDER_CHANNEL_ID || '').trim(),
    depositChannelId: String(process.env.DEPOSIT_CHANNEL_ID || '').trim(),
  };
}

async function getOrCreateUser(userId, name = '', username = '') {
  const uid = String(userId || 'guest').trim();
  let u = memStore.users.get(uid);
  if (!u) {
    u = {
      userId: uid,
      name: name || 'User',
      username: username || '',
      balanceBdt: 0,
      totalDepositBdt: 0,
      totalSpentBdt: 0,
      createdAt: formatBdTime(),
      ts: Date.now(),
    };
    await dbSet('users', uid, u);
  } else if ((name && u.name !== name) || (username && u.username !== username)) {
    u = { ...u, name: name || u.name, username: username || u.username };
    await dbSet('users', uid, u);
  }
  return u;
}

// ==================== TELEGRAM BOT SETUP ====================
let bot = null;
if (BOT_TOKEN) {
  bot = new TelegramBot(BOT_TOKEN, { polling: true });
  bot.on('polling_error', (err) => {
    if (!String(err?.message || '').includes('409')) {
      console.warn('[Bot polling warning]:', err?.message || err);
    }
  });

  // /start command -> Launch Mini App
  bot.onText(/^\/start/i, async (msg) => {
    const chatId = msg.chat.id;
    const u = msg.from || {};
    await getOrCreateUser(u.id, [u.first_name, u.last_name].filter(Boolean).join(' ') || 'User', u.username || '');
    const webAppUrl = APP_URL || 'https://t.me/RounukSmmPanel_Bot';
    const keyboard = APP_URL
      ? [[{ text: `🚀 Open ${BRAND_NAME}`, web_app: { url: webAppUrl } }]]
      : [[{ text: `🚀 ${BRAND_NAME}`, url: 'https://t.me/RounukSmmPanel_Bot' }]];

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
        const res = await updateOrderStatusById(targetId, 'Completed');
        await bot.answerCallbackQuery(query.id, {
          text: res.ok ? `✅ Order ${targetId} Accepted!` : res.error,
          show_alert: !res.ok,
        }).catch(() => {});
      } else if (action === 'ord_reject') {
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
    `<b>💳 NEW DEPOSIT REQUEST — ${escapeHtml(BRAND_NAME)}</b>`,
    '',
    `🆔 <b>Deposit ID:</b> <code>${escapeHtml(dep.id)}</code>`,
    `👤 <b>User:</b> ${escapeHtml(dep.userName)} (<code>${escapeHtml(dep.userId)}</code>)`,
    `🏦 <b>Method:</b> <b>${escapeHtml(dep.methodName)}</b>`,
    `💰 <b>Amount:</b> <b>৳${Number(dep.amountBdt).toFixed(2)}</b>`,
    `🔑 <b>TrxID / Hash:</b> <code>${escapeHtml(dep.trxId)}</code>`,
    `📱 <b>Sender / Note:</b> <code>${escapeHtml(dep.senderInfo || '-')}</code>`,
    `🕒 <b>Time:</b> ${escapeHtml(dep.createdAt)}`,
    statusBanner ? `\n${statusBanner}` : '\n⏳ <b>Status:</b> Waiting for Admin Review',
  ].join('\n');
}

function buildOrderChannelHtml(ord, statusBanner = '') {
  return [
    `<b>🛒 NEW ORDER REQUEST — ${escapeHtml(BRAND_NAME)}</b>`,
    '',
    `🆔 <b>Order ID:</b> <code>${escapeHtml(ord.id)}</code>`,
    `👤 <b>User:</b> ${escapeHtml(ord.userName)} (<code>${escapeHtml(ord.userId)}</code>)`,
    `⚡ <b>Service:</b> #${ord.serviceId} — ${escapeHtml(ord.serviceName)}`,
    `🔗 <b>Link:</b> ${escapeHtml(ord.link)}`,
    `📦 <b>Quantity:</b> <b>${Number(ord.quantity).toLocaleString()}</b>`,
    `💰 <b>Charge:</b> <b>৳${Number(ord.chargeBdt).toFixed(2)}</b>`,
    `🕒 <b>Time:</b> ${escapeHtml(ord.createdAt)}`,
    statusBanner ? `\n${statusBanner}` : '\n⏳ <b>Status:</b> Pending Admin Action',
  ].join('\n');
}

async function postDepositToChannel(dep) {
  const chId = getSettings().depositChannelId;
  if (!bot || !chId) return;
  try {
    const sent = await bot.sendMessage(chId, buildDepositChannelHtml(dep), {
      parse_mode: 'HTML',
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
    const sent = await bot.sendMessage(chId, buildOrderChannelHtml(ord), {
      parse_mode: 'HTML',
      reply_markup: {
        inline_keyboard: [[
          { text: '✅ Order Accepted', callback_data: `ord_accept:${ord.id}` },
          { text: '❌ Order Rejected (Refund)', callback_data: `ord_reject:${ord.id}` },
        ]],
      },
    });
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
      { chat_id: ord.channelChatId, message_id: ord.channelMessageId, parse_mode: 'HTML' }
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
app.use(cors());
app.use(express.json({ limit: '2mb' }));

app.get('/healthz', (req, res) => res.status(200).json({ ok: true, supabaseReady, brand: BRAND_NAME }));

app.get('/api/bootstrap', async (req, res) => {
  try {
    const userId = String(req.query.userId || '8799135330').trim();
    const name = String(req.query.name || '').trim();
    const username = String(req.query.username || '').trim();
    const user = await getOrCreateUser(userId, name, username);
    const settings = getSettings();
    const categories = Array.from(memStore.categories.values());
    const userOrders = Array.from(memStore.orders.values())
      .filter((o) => String(o.userId) === userId)
      .sort((a, b) => (b.ts || 0) - (a.ts || 0));
    const userDeposits = Array.from(memStore.deposits.values())
      .filter((d) => String(d.userId) === userId)
      .sort((a, b) => (b.ts || 0) - (a.ts || 0));

    res.json({
      success: true,
      user,
      categories,
      orders: userOrders,
      deposits: userDeposits,
      paymentMethods: settings.paymentMethods,
      orderChannelId: settings.orderChannelId,
      depositChannelId: settings.depositChannelId,
    });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.post('/api/orders', async (req, res) => {
  try {
    const { userId, userName, categoryId, serviceId, link, quantity } = req.body || {};
    const uid = String(userId || '8799135330').trim();
    const cat = memStore.categories.get(String(categoryId));
    if (!cat) return res.status(400).json({ error: 'Category not found' });
    const srv = (cat.services || []).find((s) => Number(s.id) === Number(serviceId));
    if (!srv) return res.status(400).json({ error: 'Service not found' });

    const qty = parseInt(quantity, 10);
    if (!Number.isFinite(qty) || qty < srv.min || qty > srv.max) {
      return res.status(400).json({ error: `Quantity must be between ${srv.min} and ${srv.max}` });
    }
    if (!String(link || '').trim()) {
      return res.status(400).json({ error: 'Target link is required' });
    }

    const chargeBdt = roundBdt((qty / 1000) * Number(srv.rateBdt));
    const user = await getOrCreateUser(uid, userName);
    if (user.balanceBdt < chargeBdt) {
      return res.status(400).json({ error: `পর্যাপ্ত ব্যালেন্স নেই! প্রয়োজন ৳${chargeBdt.toFixed(2)}, আপনার ব্যালেন্স ৳${user.balanceBdt.toFixed(2)}` });
    }

    user.balanceBdt = roundBdt(user.balanceBdt - chargeBdt);
    user.totalSpentBdt = roundBdt((user.totalSpentBdt || 0) + chargeBdt);
    await dbSet('users', uid, user);

    const order = {
      id: `RNK-${Math.floor(10000 + Math.random() * 89999)}`,
      userId: uid,
      userName: user.name || userName || 'User',
      platform: cat.platform,
      categoryName: cat.name,
      serviceId: srv.id,
      serviceName: srv.name,
      link: String(link).trim(),
      quantity: qty,
      chargeBdt,
      status: 'Pending',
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

// ==================== SECURE ADMIN AUTH & APIs ====================
app.post('/api/admin/login', (req, res) => {
  const username = String(req.body?.username || '').trim();
  const password = String(req.body?.password || '').trim();
  if (username === ADMIN_USERNAME && password === ADMIN_PASSWORD) {
    return res.json({ success: true, token: signAdminToken(username), username });
  }
  return res.status(401).json({ error: 'ভুল ইউজারনেম অথবা পাসওয়ার্ড!' });
});

app.use('/api/admin', requireAdminAuth);

app.get('/api/admin/overview', (req, res) => {
  const settings = getSettings();
  const categories = Array.from(memStore.categories.values());
  const orders = Array.from(memStore.orders.values()).sort((a, b) => (b.ts || 0) - (a.ts || 0));
  const deposits = Array.from(memStore.deposits.values()).sort((a, b) => (b.ts || 0) - (a.ts || 0));
  res.json({
    success: true,
    categories,
    orders,
    deposits,
    paymentMethods: settings.paymentMethods,
    orderChannelId: settings.orderChannelId,
    depositChannelId: settings.depositChannelId,
    totalUsers: memStore.users.size,
  });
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
  const srv = {
    id: Number(d.id) || Math.floor(700 + Math.random() * 299),
    name: String(d.name || '').trim(),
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
  const out = await updateOrderStatusById(req.params.id, req.body?.status);
  if (!out.ok) return res.status(400).json(out);
  res.json({ success: true, ...out });
});

app.post('/api/admin/settings', async (req, res) => {
  const current = getSettings();
  const next = {
    paymentMethods: Array.isArray(req.body?.paymentMethods) ? req.body.paymentMethods : current.paymentMethods,
    orderChannelId: req.body?.orderChannelId !== undefined ? String(req.body.orderChannelId).trim() : current.orderChannelId,
    depositChannelId: req.body?.depositChannelId !== undefined ? String(req.body.depositChannelId).trim() : current.depositChannelId,
  };
  await dbSet('settings', 'main', next);
  res.json({ success: true, settings: next });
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
});
