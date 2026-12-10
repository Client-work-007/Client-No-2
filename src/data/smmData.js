export const BRAND_NAME = 'Ꮢᴏɴᴜᴋ Sᴍᴍ Ꮲᴀɴᴇʟ';
export const DEVELOPER_PROFILE_URL = 'https://t.me/DevByMaruf';
export const DEVELOPER_HANDLE = '@DevByMaruf';
export const DEVELOPER_NAME = 'Maruf Dev </>';

export const VIP_TIERS = [
  { name: 'Starter', minBdt: 0, discount: '0%', discountPct: 0, badge: 'Lv.1', color: 'from-slate-600 to-slate-800', perks: ['সব স্ট্যান্ডার্ড SMM সার্ভিস', '২৪/৭ অটো অর্ডার সুবিধা'] },
  { name: 'Bronze', minBdt: 500, discount: '2%', discountPct: 2, badge: 'Lv.2', color: 'from-amber-600 to-orange-600', perks: ['সকল অর্ডারে ২% ডিসকাউন্ট', '৫০০+ টাকা ডিপোজিটে ৫% বোনাস'] },
  { name: 'Silver', minBdt: 2000, discount: '4%', discountPct: 4, badge: 'Lv.3', color: 'from-slate-400 to-indigo-500', perks: ['সকল অর্ডারে ৪% ডিসকাউন্ট', 'প্রায়োরিটি অর্ডার প্রসেসিং'] },
  { name: 'Gold', minBdt: 5000, discount: '7%', discountPct: 7, badge: 'Lv.4', color: 'from-amber-400 to-yellow-600', perks: ['সকল অর্ডারে ৭% ডিসকাউন্ট', 'প্রিমিয়াম প্যাকেজে স্পেশাল অফার'] },
  { name: 'Platinum', minBdt: 15000, discount: '10%', discountPct: 10, badge: 'Lv.5', color: 'from-indigo-600 to-cyan-500', perks: ['সকল অর্ডারে ১০% ডিসকাউন্ট', 'VIP সাপোর্ট ও ইনস্ট্যান্ট ডেলিভারি'] },
];

export function getVipTierInfo({ balanceBdt = 0, totalDepositBdt = 0, totalSpentBdt = 0 }) {
  const scoreBdt = Math.max(Number(balanceBdt) || 0, Number(totalDepositBdt) || 0, Number(totalSpentBdt) || 0);
  let currentIdx = 0;
  for (let i = VIP_TIERS.length - 1; i >= 0; i--) {
    if (scoreBdt >= VIP_TIERS[i].minBdt) {
      currentIdx = i;
      break;
    }
  }
  const current = VIP_TIERS[currentIdx];
  const next = VIP_TIERS[currentIdx + 1] || null;
  const remainingBdt = next ? Math.max(0, next.minBdt - scoreBdt) : 0;
  const progressPct = next
    ? Math.min(100, Math.max(0, Math.round(((scoreBdt - current.minBdt) / Math.max(1, next.minBdt - current.minBdt)) * 100)))
    : 100;
  return { scoreBdt, current, next, remainingBdt, progressPct };
}

export const CURRENCIES = [
  { code: 'BDT', country: 'Bangladesh', flag: '🇧🇩', symbol: '৳', rateFromBdt: 1 },
  { code: 'USD', country: 'United States', flag: '🇺🇸', symbol: '$', rateFromBdt: 0.0082 },
  { code: 'INR', country: 'India', flag: '🇮🇳', symbol: '₹', rateFromBdt: 0.70 },
  { code: 'PKR', country: 'Pakistan', flag: '🇵🇰', symbol: 'Rs', rateFromBdt: 2.28 },
  { code: 'EUR', country: 'Europe', flag: '🇪🇺', symbol: '€', rateFromBdt: 0.0076 },
  { code: 'GBP', country: 'United Kingdom', flag: '🇬🇧', symbol: '£', rateFromBdt: 0.0065 },
  { code: 'AED', country: 'UAE', flag: '🇦🇪', symbol: 'AED', rateFromBdt: 0.030 },
  { code: 'SAR', country: 'Saudi Arabia', flag: '🇸🇦', symbol: 'SAR', rateFromBdt: 0.031 },
];

export const PLATFORMS = [
  { id: 'all', name: 'All Services' },
  { id: 'others', name: 'Discord & Others' },
  { id: 'facebook', name: 'Facebook' },
  { id: 'instagram', name: 'Instagram' },
  { id: 'youtube', name: 'YouTube' },
  { id: 'tiktok', name: 'TikTok' },
  { id: 'telegram', name: 'Telegram' },
  { id: 'twitter', name: 'X (Twitter)' },
  { id: 'whatsapp', name: 'WhatsApp' },
  { id: 'seo', name: 'Traffic & SEO' },
  { id: 'freefire', name: 'Free Fire' },
];

export const PREMIUM_PLATFORMS = [
  { id: 'tiktok_coin', name: 'TikTok Coins 🪙' },
  { id: 'youtube', name: 'YouTube' },
  { id: 'telegram', name: 'Telegram' },
  { id: 'netflix', name: 'Netflix' },
  { id: 'spotify', name: 'Spotify' },
  { id: 'canva', name: 'Canva Pro' },
  { id: 'chatgpt', name: 'ChatGPT' },
  { id: 'capcut', name: 'CapCut Pro' },
  { id: 'primevideo', name: 'Prime Video' },
  { id: 'disney', name: 'Disney+' },
  { id: 'crunchyroll', name: 'Crunchyroll' },
  { id: 'grammarly', name: 'Grammarly' },
  { id: 'vpn', name: 'VPN / NordVPN' },
  { id: 'discord', name: 'Discord Nitro' },
  { id: 'facebook', name: 'Facebook' },
  { id: 'instagram', name: 'Instagram' },
  { id: 'tiktok', name: 'TikTok' },
  { id: 'others', name: 'Other Premium' },
];

export const INITIAL_PREMIUM_PRODUCTS = [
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

// Clean 6 starter categories — Admin can Add, Edit, or Delete any Category & Service from the Admin Panel!
export const INITIAL_CATEGORIES = [
  {
    id: 'cat-fb-1',
    platform: 'facebook',
    name: 'Facebook Followers [ Global 🌐 ] PROVIDER',
    isNew: true,
    isPremium: true,
    services: [
      { id: 101, name: 'Facebook Followers | Max 1M | Global 🌐 | Instant Start', rateBdt: 18.90, min: 10, max: 1000000, avgTime: 'Instant ⚡', isInstant: true },
      { id: 102, name: 'Facebook Page Followers | 30 Days Non-Drop | Fast', rateBdt: 34.50, min: 100, max: 500000, avgTime: '5 মিনিট', isInstant: false },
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
      { id: 202, name: 'YouTube Views | High Retention | Non-Drop', rateBdt: 42.00, min: 100, max: 500000, avgTime: 'Instant ⚡', isInstant: true },
    ],
  },
  {
    id: 'cat-ig-1',
    platform: 'instagram',
    name: 'Instagram Followers [ High Quality - Refill ♻️ ]',
    isNew: true,
    isPremium: true,
    services: [
      { id: 301, name: 'Instagram Followers | 365 Days Refill | Super Fast', rateBdt: 28.50, min: 50, max: 500000, avgTime: 'Instant ⚡', isInstant: true },
      { id: 302, name: 'Instagram Likes | Real Mix | Instant Start', rateBdt: 6.40, min: 20, max: 200000, avgTime: 'Instant ⚡', isInstant: true },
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
      { id: 402, name: 'TikTok Followers | Real Global | 30D Refill', rateBdt: 36.80, min: 50, max: 200000, avgTime: '6 মিনিট', isInstant: false },
    ],
  },
  {
    id: 'cat-tg-1',
    platform: 'telegram',
    name: 'Telegram Channel Members & Views [ Non Drop ]',
    isNew: true,
    isPremium: true,
    services: [
      { id: 501, name: 'Telegram Channel Members | 30 Days Non-Drop | Fast', rateBdt: 48.00, min: 50, max: 200000, avgTime: 'Instant ⚡', isInstant: true },
      { id: 502, name: 'Telegram Post Views | Instant Delivery', rateBdt: 2.80, min: 100, max: 1000000, avgTime: 'Instant ⚡', isInstant: true },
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

export const INITIAL_PAYMENT_METHODS = [
  {
    id: 'bkash',
    name: 'bKash',
    subtitle: 'Personal Send Money • Manual Approval',
    badge: 'Popular',
    type: 'fiat',
    accountLabel: 'bKash Personal Number',
    address: '01700-000000',
    minBdt: 50,
    rateNote: '1 BDT = ৳1.00',
    accent: '#E2136E',
  },
  {
    id: 'nagad',
    name: 'Nagad',
    subtitle: 'Personal Send Money • Manual Approval',
    badge: 'Fast',
    type: 'fiat',
    accountLabel: 'Nagad Personal Number',
    address: '01800-000000',
    minBdt: 50,
    rateNote: '1 BDT = ৳1.00',
    accent: '#F6921E',
  },
  {
    id: 'usdt_bep20',
    name: 'USDT (BEP-20)',
    subtitle: 'BNB Smart Chain • Auto-Deposit ⚡',
    badge: 'Auto',
    type: 'crypto',
    accountLabel: 'USDT BEP-20 Wallet Address',
    address: '0x69B5684C1B02F0a930B3372a832370a2CD682B35',
    minBdt: 125,
    rateNote: '1 USDT = ৳125.00',
    accent: '#26A17B',
  },
  {
    id: 'gram_ton',
    name: 'GRAM (TON)',
    subtitle: 'TON Network • Auto-Deposit ⚡',
    badge: 'Auto',
    type: 'crypto',
    accountLabel: 'GRAM / TON Wallet Address',
    address: 'UQDXy7XLX29M2M6eK9aj2P1QaPw_EkMmy9SYnL0XJui3ltJ5',
    minBdt: 100,
    rateNote: '1 GRAM = ৳2.50 (Auto Verified)',
    accent: '#0098EA',
  },
];

export const INITIAL_ORDERS = [
  {
    id: 'RNK-88421',
    userId: '8799135330',
    userName: 'Maruf Dev </>',
    platform: 'youtube',
    categoryName: 'YouTube Subscribers [ Fast Start ⚡ ]',
    serviceId: 201,
    serviceName: 'YouTube Subscribers | Max 10K | Fast Start | No Refill',
    link: 'https://youtube.com/@ronuksmm',
    quantity: 500,
    chargeBdt: 1.84,
    status: 'Completed',
    createdAt: 'আজ, ৭:১৫ PM',
  },
  {
    id: 'RNK-88419',
    userId: '8799135330',
    userName: 'Maruf Dev </>',
    platform: 'facebook',
    categoryName: 'Facebook Followers [ Global 🌐 ] PROVIDER',
    serviceId: 101,
    serviceName: 'Facebook Followers | Max 1M | Global 🌐 | Instant Start',
    link: 'https://facebook.com/ronukpanel',
    quantity: 1000,
    chargeBdt: 18.90,
    status: 'Processing',
    createdAt: 'আজ, ৭:২৮ PM',
  },
];

export const INITIAL_DEPOSITS = [
  {
    id: 'DEP-5012',
    userId: '8799135330',
    userName: 'Maruf Dev </>',
    methodId: 'bkash',
    methodName: 'bKash',
    amountBdt: 250,
    trxId: 'BKS9X84KLP',
    senderInfo: '01712-345678',
    status: 'Pending',
    createdAt: 'আজ, ৭:৩০ PM',
  },
  {
    id: 'DEP-5011',
    userId: '8799135330',
    userName: 'Maruf Dev </>',
    methodId: 'usdt_bep20',
    methodName: 'USDT (BEP-20)',
    amountBdt: 500,
    trxId: '0x94a8f2...e71b4c',
    senderInfo: '4.00 USDT',
    status: 'Approved',
    createdAt: 'আজ, ৬:৪০ PM',
  },
];
