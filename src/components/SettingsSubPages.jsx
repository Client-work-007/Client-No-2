import React, { useState } from 'react';
import {
  ArrowLeft,
  Trophy,
  Crown,
  Users,
  BarChart3,
  History,
  HelpCircle,
  Heart,
  Code2,
  Copy,
  Check,
  ExternalLink,
  ChevronDown,
  Zap,
  ShieldCheck,
  Gift,
  Sparkles,
} from 'lucide-react';
import {
  BRAND_NAME,
  DEVELOPER_HANDLE,
  DEVELOPER_NAME,
  DEVELOPER_PROFILE_URL,
} from '../data/smmData';
import { PlatformBadgeIcon } from './PlatformIcons';

function SubPageHeader({ title, subtitle, icon, onBack }) {
  return (
    <div className="flex items-center gap-3 pb-1">
      <button
        type="button"
        onClick={onBack}
        className="w-10 h-10 rounded-2xl bg-white border border-indigo-100 text-slate-700 flex items-center justify-center shadow-xs active:scale-92 transition cursor-pointer shrink-0"
      >
        <ArrowLeft size={18} />
      </button>
      <div className="min-w-0 flex-1">
        <h2 className="text-[16px] font-black text-slate-900 truncate flex items-center gap-1.5">
          {icon}
          <span>{title}</span>
        </h2>
        {subtitle && <p className="text-[11px] font-semibold text-slate-500 truncate">{subtitle}</p>}
      </div>
    </div>
  );
}

export function SettingsSubPage({
  pageKey,
  onBack,
  tgUser,
  balanceBdt,
  totalDepositBdt,
  totalSpentBdt,
  orders,
  deposits,
  categories,
  favorites,
  leaderboard,
  botStats,
  referralData,
  formatPrice,
  onSelectFavoriteService,
}) {
  const [copied, setCopied] = useState('');
  const [depFilter, setDepFilter] = useState('all');
  const [openFaqIdx, setOpenFaqIdx] = useState(0);

  const copyText = (key, text) => {
    navigator.clipboard?.writeText(String(text || '')).catch(() => {});
    setCopied(key);
    setTimeout(() => setCopied(''), 1600);
  };

  /* 1. MONTHLY LEADERBOARD PAGE */
  if (pageKey === 'leaderboard') {
    const list = leaderboard && leaderboard.length > 0
      ? leaderboard
      : [{ rank: 1, userId: tgUser?.id || '8799135330', name: tgUser?.name || 'User', totalSpentBdt }];

    return (
      <div className="space-y-4">
        <SubPageHeader
          title="মাসিক লিডারবোর্ড"
          subtitle="এই মাসের শীর্ষ অর্ডারকারী ও স্পেন্ডারদের তালিকা"
          icon={<Trophy size={17} className="text-amber-500" />}
          onBack={onBack}
        />

        <div
          className="rounded-[24px] p-4 text-white shadow-lg space-y-2"
          style={{ background: 'linear-gradient(135deg, #312E81 0%, #4F46E5 55%, #0EA5E9 100%)' }}
        >
          <div className="flex items-center justify-between">
            <span className="px-2.5 py-0.5 rounded-full bg-amber-300 text-slate-950 text-[10px] font-black uppercase">
              Monthly Rewards
            </span>
            <Trophy size={20} className="text-amber-300" />
          </div>
          <p className="text-[15px] font-black">টপ ৩ অর্ডারকারী প্রতি মাসে এক্সট্রা বোনাস পাবেন!</p>
          <p className="text-[11px] font-semibold text-indigo-100/90">
            ১ম স্থান: ৳৫০০ বোনাস • ২য় স্থান: ৳৩০০ বোনাস • ৩য় স্থান: ৳১৫০ বোনাস
          </p>
        </div>

        <div className="space-y-2.5">
          {list.map((u, idx) => {
            const medal = idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : `#${idx + 1}`;
            const isMe = String(u.userId) === String(tgUser?.id);
            return (
              <div
                key={u.userId || idx}
                className={`rounded-[20px] p-3.5 bg-white border flex items-center justify-between gap-3 shadow-xs ${
                  isMe ? 'border-indigo-500 ring-2 ring-indigo-500/15' : 'border-indigo-100'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-10 h-10 rounded-2xl bg-indigo-50 text-indigo-700 font-black text-[15px] flex items-center justify-center shrink-0">
                    {medal}
                  </span>
                  <div className="min-w-0">
                    <p className="text-[13.5px] font-black text-slate-900 truncate">
                      {u.name} {isMe && <span className="text-indigo-600 text-[10.5px]">(আপনি)</span>}
                    </p>
                    <p className="text-[10.5px] font-bold text-slate-400">UID: {u.userId}</p>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-[13.5px] font-black text-indigo-700 tabular-nums">
                    {formatPrice(u.totalSpentBdt)}
                  </p>
                  <p className="text-[9.5px] font-bold text-slate-400">মোট খরচ</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  /* 2. VIP LEVELS & BENEFITS PAGE */
  if (pageKey === 'vip') {
    const tiers = [
      { name: 'Starter', minBdt: 0, discount: '0%', badge: 'Lv.1', color: 'from-slate-600 to-slate-800', perks: ['সব স্ট্যান্ডার্ড SMM সার্ভিস', '২৪/৭ অটো অর্ডার সুবিধা'] },
      { name: 'Bronze', minBdt: 500, discount: '2%', badge: 'Lv.2', color: 'from-amber-600 to-orange-600', perks: ['সকল অর্ডারে ২% ডিসকাউন্ট', '৫০০+ টাকা ডিপোজিটে ৫% বোনাস'] },
      { name: 'Silver', minBdt: 2000, discount: '4%', badge: 'Lv.3', color: 'from-slate-400 to-indigo-500', perks: ['সকল অর্ডারে ৪% ডিসকাউন্ট', 'প্রায়োরিটি অর্ডার প্রসেসিং'] },
      { name: 'Gold', minBdt: 5000, discount: '7%', badge: 'Lv.4', color: 'from-amber-400 to-yellow-600', perks: ['সকল অর্ডারে ৭% ডিসকাউন্ট', 'প্রিমিয়াম প্যাকেজে স্পেশাল অফার'] },
      { name: 'Platinum', minBdt: 15000, discount: '10%', badge: 'Lv.5', color: 'from-indigo-600 to-cyan-500', perks: ['সকল অর্ডারে ১০% ডিসকাউন্ট', 'VIP সাপোর্ট ও ইনস্ট্যান্ট ডেলিভারি'] },
    ];

    const currentTier = [...tiers].reverse().find((t) => totalSpentBdt >= t.minBdt) || tiers[0];

    return (
      <div className="space-y-4">
        <SubPageHeader
          title="ভিআইপি লেভেল ও সুবিধাসমূহ"
          subtitle="অর্ডার বাড়ান এবং অটোমেটিক ডিসকাউন্ট আনলক করুন"
          icon={<Crown size={17} className="text-amber-500" />}
          onBack={onBack}
        />

        <div className="rounded-[22px] bg-white border border-indigo-100 p-4 shadow-xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-extrabold text-slate-500 uppercase">আপনার বর্তমান লেভেল</span>
            <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10.5px] font-black border border-emerald-200">
              {currentTier.discount} ডিসকাউন্ট
            </span>
          </div>
          <p className="text-[20px] font-black text-slate-900">👑 {currentTier.name} ({currentTier.badge})</p>
          <p className="text-[11.5px] font-bold text-slate-500">
            মোট খরচ: <b className="text-indigo-700">{formatPrice(totalSpentBdt)}</b>
          </p>
        </div>

        <div className="space-y-2.5">
          {tiers.map((tier) => {
            const unlocked = totalSpentBdt >= tier.minBdt;
            return (
              <div
                key={tier.name}
                className={`rounded-[20px] bg-white border p-4 shadow-xs space-y-2 ${
                  unlocked ? 'border-indigo-300' : 'border-slate-200/80 opacity-90'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className={`w-10 h-10 rounded-2xl bg-gradient-to-br ${tier.color} text-white font-black text-[11px] flex items-center justify-center shadow-sm`}>
                      {tier.badge}
                    </span>
                    <div>
                      <p className="text-[14px] font-black text-slate-900">{tier.name} সদস্য</p>
                      <p className="text-[10.5px] font-bold text-slate-500">
                        প্রয়োজন: {tier.minBdt === 0 ? 'ফ্রি' : formatPrice(tier.minBdt)} খরচ
                      </p>
                    </div>
                  </div>
                  <span className={`px-2.5 py-1 rounded-full text-[10px] font-black ${unlocked ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
                    {unlocked ? '✓ আনলকড' : `${tier.discount} অফ`}
                  </span>
                </div>
                <ul className="space-y-1 pl-1">
                  {tier.perks.map((pk) => (
                    <li key={pk} className="text-[11.5px] font-semibold text-slate-600 flex items-center gap-1.5">
                      <Sparkles size={11} className="text-indigo-500 shrink-0" /> {pk}
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  /* 3. MY TEAM & REFERRAL PAGE */
  if (pageKey === 'team') {
    const botUser = referralData?.botUsername || 'RounukSmmPanel_Bot';
    const uid = tgUser?.id || '8799135330';
    const refLink = `https://t.me/${botUser}?start=ref_${uid}`;
    const shareText = encodeURIComponent(`⚡ ${BRAND_NAME} — বাংলাদেশের দ্রুততম SMM Panel ও প্রিমিয়াম সার্ভিস! আমার লিংকে জয়েন করুন:`);
    const shareUrl = `https://t.me/share/url?url=${encodeURIComponent(refLink)}&text=${shareText}`;
    const invitedUsers = referralData?.invitedUsers || [];
    const commissionLogs = referralData?.commissionLogs || [];
    const totalInvited = referralData?.totalInvited || invitedUsers.length;
    const totalEarnedBdt = Number(referralData?.totalEarnedBdt || 0);

    return (
      <div className="space-y-4">
        <SubPageHeader
          title="আমার টিম ও রেফারেল"
          subtitle="বন্ধুদের ইনভাইট করে প্রতিটি ডিপোজিটে ৫% ফ্রি বোনাস পান"
          icon={<Users size={17} className="text-indigo-600" />}
          onBack={onBack}
        />

        <div
          className="rounded-[24px] p-5 text-white shadow-lg space-y-2.5"
          style={{ background: 'linear-gradient(135deg, #1E1B4B 0%, #4338CA 52%, #0EA5E9 100%)' }}
        >
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-white/15 text-[10px] font-black uppercase">
            <Gift size={11} /> 5% Lifetime Deposit Bonus
          </span>
          <h3 className="text-[18px] font-black leading-snug">প্রতিটি রেফার ডিপোজিটে ৫% ফ্রি বোনাস!</h3>
          <p className="text-[11.5px] font-semibold text-indigo-100/90 leading-relaxed">
            আপনার রেফার লিংকে বন্ধু জয়েন করে যখনই ব্যালেন্স ডিপোজিট করবে (bKash, Nagad, USDT বা GRAM), সাথে সাথে ডিপোজিটের ৫% টাকা আপনার মেইন ব্যালেন্সে অটো যোগ হয়ে যাবে!
          </p>
        </div>

        {/* Live Referral Stats Grid */}
        <div className="grid grid-cols-2 gap-2.5">
          <div className="rounded-[18px] bg-white border border-indigo-100 p-3.5 shadow-xs">
            <p className="text-[10.5px] font-bold text-slate-500">মোট রেফার</p>
            <p className="text-[20px] font-black text-indigo-700 mt-0.5 tabular-nums">{totalInvited} জন</p>
          </div>
          <div className="rounded-[18px] bg-white border border-emerald-100 p-3.5 shadow-xs">
            <p className="text-[10.5px] font-bold text-slate-500">মোট রেফার আয়</p>
            <p className="text-[20px] font-black text-emerald-600 mt-0.5 tabular-nums">{formatPrice(totalEarnedBdt)}</p>
          </div>
          <div className="rounded-[18px] bg-white border border-indigo-100 p-3.5 shadow-xs">
            <p className="text-[10.5px] font-bold text-slate-500">ডিপোজিট কমিশন</p>
            <p className="text-[18px] font-black text-indigo-700 mt-0.5">5% (লাইফটাইম)</p>
          </div>
          <div className="rounded-[18px] bg-white border border-indigo-100 p-3.5 shadow-xs">
            <p className="text-[10.5px] font-bold text-slate-500">আপনার ইউআইডি</p>
            <p className="text-[14px] font-black text-slate-900 mt-1.5">{uid}</p>
          </div>
        </div>

        {/* Unique Referral Link + Copy + Share */}
        <div className="rounded-[22px] bg-white border border-indigo-100 p-4 shadow-xs space-y-3">
          <p className="text-[10.5px] font-extrabold text-indigo-700 uppercase">আপনার ইউনিক রেফার লিংক</p>
          <div className="rounded-xl bg-indigo-50/75 border border-indigo-200/80 p-3 flex items-center justify-between gap-2">
            <code className="text-[11.5px] font-bold text-slate-800 break-all">{refLink}</code>
            <button
              type="button"
              onClick={() => copyText('ref', refLink)}
              className="shrink-0 px-3 py-1.5 rounded-xl bg-indigo-600 text-white text-[11px] font-black flex items-center gap-1 cursor-pointer"
            >
              {copied === 'ref' ? <Check size={12} /> : <Copy size={12} />}
              <span>{copied === 'ref' ? 'Copied' : 'Copy'}</span>
            </button>
          </div>
          <a
            href={shareUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full h-11 rounded-2xl text-white font-black text-[13px] flex items-center justify-center gap-2 shadow-sm"
            style={{ background: 'linear-gradient(100deg, #4338CA 0%, #0EA5E9 100%)' }}
          >
            <span>Telegram-এ বন্ধুদের শেয়ার করুন</span>
            <ExternalLink size={14} />
          </a>
        </div>

        {/* Invited Members List */}
        <div className="space-y-2">
          <h4 className="px-1 text-[11px] font-extrabold tracking-wider text-slate-500 uppercase">
            👥 আপনার রেফার করা সদস্যরা ({invitedUsers.length})
          </h4>
          {invitedUsers.length === 0 ? (
            <div className="rounded-[20px] bg-white border border-indigo-100 p-5 text-center space-y-1">
              <p className="text-[12.5px] font-black text-slate-600">এখনো কেউ আপনার লিংকে জয়েন করেনি</p>
              <p className="text-[11px] font-semibold text-slate-400">
                উপরের লিংক বন্ধুদের পাঠান — তারা জয়েন করে ডিপোজিট করলেই ৫% বোনাস পাবেন!
              </p>
            </div>
          ) : (
            invitedUsers.map((mem) => (
              <div
                key={mem.userId}
                className="rounded-[18px] bg-white border border-indigo-100 p-3.5 flex items-center justify-between gap-2 shadow-xs"
              >
                <div className="min-w-0">
                  <p className="text-[13px] font-black text-slate-900 truncate">{mem.name}</p>
                  <p className="text-[10.5px] font-semibold text-slate-400">
                    UID: {mem.userId} · {mem.createdAt}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-[12px] font-black text-indigo-700 tabular-nums">
                    {formatPrice(mem.totalDepositBdt)}
                  </p>
                  <span className={`text-[9.5px] font-black px-2 py-0.5 rounded-full ${mem.totalDepositBdt > 0 ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
                    {mem.totalDepositBdt > 0 ? 'Active' : 'Joined'}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Recent 5% Commission History */}
        {commissionLogs.length > 0 && (
          <div className="space-y-2">
            <h4 className="px-1 text-[11px] font-extrabold tracking-wider text-slate-500 uppercase">
              💰 সাম্প্রতিক ৫% বোনাস হিস্ট্রি
            </h4>
            {commissionLogs.map((log) => (
              <div
                key={log.id}
                className="rounded-[18px] bg-white border border-emerald-100 p-3.5 flex items-center justify-between gap-2 shadow-xs"
              >
                <div className="min-w-0">
                  <p className="text-[12.5px] font-black text-slate-900 truncate">
                    {log.referredUserName} · Deposit {formatPrice(log.depositAmountBdt)}
                  </p>
                  <p className="text-[10.5px] font-semibold text-slate-400">{log.createdAt}</p>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-[12px] font-black shrink-0 tabular-nums">
                  +{formatPrice(log.bonusBdt)}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  /* 4. BOT STATISTICS PAGE */
  if (pageKey === 'stats') {
    const cards = [
      { label: 'মোট রেজিস্টার্ড ইউজার', val: `${botStats?.totalUsers || 1}+`, grad: 'from-indigo-600 to-violet-600' },
      { label: 'মোট সম্পন্ন অর্ডার', val: `${botStats?.totalOrders || orders.length} টি`, grad: 'from-cyan-500 to-blue-600' },
      { label: 'অ্যাক্টিভ SMM সার্ভিস', val: `${botStats?.totalServices || 12} টি`, grad: 'from-emerald-500 to-teal-600' },
      { label: 'প্রিমিয়াম প্যাকেজ', val: `${botStats?.totalPremiumProducts || 6} টি`, grad: 'from-amber-500 to-orange-500' },
    ];
    return (
      <div className="space-y-4">
        <SubPageHeader
          title="বট পরিসংখ্যান"
          subtitle="লাইভ সার্ভার ও অর্ডার পারফরম্যান্স"
          icon={<BarChart3 size={17} className="text-indigo-600" />}
          onBack={onBack}
        />

        <div className="grid grid-cols-2 gap-2.5">
          {cards.map((c) => (
            <div key={c.label} className={`rounded-[20px] p-4 text-white bg-gradient-to-br ${c.grad} shadow-md`}>
              <p className="text-[10.5px] font-bold text-white/90">{c.label}</p>
              <p className="text-[22px] font-black mt-1 tabular-nums">{c.val}</p>
            </div>
          ))}
        </div>

        <div className="rounded-[22px] bg-white border border-indigo-100 p-4 shadow-xs space-y-2.5 text-[12px] font-bold text-slate-700">
          <div className="flex items-center justify-between py-1 border-b border-slate-100">
            <span className="text-slate-500">সার্ভার স্ট্যাটাস</span>
            <span className="text-emerald-600 font-black flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" /> 100% Online
            </span>
          </div>
          <div className="flex items-center justify-between py-1 border-b border-slate-100">
            <span className="text-slate-500">আপটাইম (Uptime)</span>
            <span className="text-slate-900 font-black">99.98%</span>
          </div>
          <div className="flex items-center justify-between py-1 border-b border-slate-100">
            <span className="text-slate-500">Crypto Auto-Deposit</span>
            <span className="text-indigo-700 font-black">TrustPay Zero-Trust ⚡</span>
          </div>
          <div className="flex items-center justify-between py-1">
            <span className="text-slate-500">আপনার মোট ডিপোজিট</span>
            <span className="text-slate-900 font-black">{formatPrice(totalDepositBdt)}</span>
          </div>
        </div>
      </div>
    );
  }

  /* 5. DEPOSIT HISTORY PAGE */
  if (pageKey === 'depositHistory') {
    const filtered = deposits.filter((d) => depFilter === 'all' || d.status === depFilter);
    return (
      <div className="space-y-4">
        <SubPageHeader
          title="ব্যালেন্স যোগের ইতিহাস"
          subtitle={`মোট ${deposits.length}টি ডিপোজিট রিকোয়েস্ট`}
          icon={<History size={17} className="text-indigo-600" />}
          onBack={onBack}
        />

        <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
          {[
            { k: 'all', l: 'সব' },
            { k: 'Approved', l: 'Approved' },
            { k: 'Pending', l: 'Pending' },
            { k: 'Rejected', l: 'Rejected' },
          ].map((t) => (
            <button
              key={t.k}
              type="button"
              onClick={() => setDepFilter(t.k)}
              className={`shrink-0 h-8 px-3.5 rounded-full text-[11.5px] font-black cursor-pointer border transition ${
                depFilter === t.k
                  ? 'bg-indigo-600 text-white border-indigo-600'
                  : 'bg-white text-slate-600 border-indigo-100'
              }`}
            >
              {t.l}
            </button>
          ))}
        </div>

        {filtered.length === 0 ? (
          <div className="py-14 text-center space-y-2 bg-white rounded-[22px] border border-indigo-100">
            <History size={32} className="mx-auto text-indigo-300" />
            <p className="text-[13px] font-extrabold text-slate-500">কোনো ডিপোজিট হিস্ট্রি পাওয়া যায়নি</p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {filtered.map((dep) => (
              <div
                key={dep.id}
                className="rounded-[20px] bg-white border border-indigo-100 p-3.5 shadow-xs space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className="px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 text-[10.5px] font-black truncate">
                      {dep.methodName}
                    </span>
                    {dep.autoVerified && (
                      <span className="px-2 py-0.5 rounded-full bg-cyan-50 text-cyan-700 text-[9.5px] font-black">
                        ⚡ Auto
                      </span>
                    )}
                  </div>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-black ${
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

                <div className="flex items-center justify-between gap-2 bg-slate-50 rounded-xl px-3 py-2">
                  <div className="min-w-0">
                    <p className="text-[9.5px] font-bold text-slate-400 uppercase">TrxID / TX Hash</p>
                    <code className="text-[11.5px] font-black text-indigo-700 break-all">{dep.trxId}</code>
                  </div>
                  <button
                    type="button"
                    onClick={() => copyText(dep.id, dep.trxId)}
                    className="shrink-0 w-8 h-8 rounded-lg bg-white border border-indigo-100 text-indigo-600 flex items-center justify-center cursor-pointer"
                  >
                    {copied === dep.id ? <Check size={13} /> : <Copy size={13} />}
                  </button>
                </div>

                <div className="flex items-center justify-between text-[11px] font-bold text-slate-500 pt-0.5">
                  <span>{dep.id} · {dep.createdAt}</span>
                  <span className="text-[14px] font-black text-emerald-600 tabular-nums">
                    +{formatPrice(dep.amountBdt)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  /* 6. HELP CENTER & FAQ PAGE */
  if (pageKey === 'faq') {
    const faqs = [
      {
        q: 'bKash ও Nagad দিয়ে ব্যালেন্স যোগ হতে কত সময় লাগে?',
        a: 'আপনি সঠিক নাম্বারে Send Money করে TrxID সাবমিট করার ১–৫ মিনিটের মধ্যে অ্যাডমিন যাচাই করে আপনার ব্যালেন্সে টাকা যোগ করে দেবেন।',
      },
      {
        q: 'USDT (BEP-20) এবং GRAM (TON) ডিপোজিট কি অটোমেটিক?',
        a: 'হ্যাঁ! TrustPay Zero-Trust API-এর মাধ্যমে GRAM-এর ক্ষেত্রে আপনার ইউনিক Comment Code দিয়ে পাঠিয়ে Verify ক্লিক করলে এবং USDT BEP-20-এর ক্ষেত্রে TX Hash দিয়ে Verify ক্লিক করলেই সাথে সাথে অটো-ব্যালেন্স যোগ হয়ে যাবে।',
      },
      {
        q: 'প্রিমিয়াম অ্যাকাউন্ট (YouTube, Telegram, Netflix) কীভাবে পাব?',
        a: 'Premium ট্যাব থেকে প্যাকেজ সিলেক্ট করে Buy Now ক্লিক করুন। অর্ডার Processing অবস্থায় থাকবে; অ্যাডমিন Username ও Password ডেলিভারি করলেই বটে নোটিফিকেশন পাবেন এবং Orders পেজে ক্লিক করেও দেখতে পারবেন।',
      },
      {
        q: 'প্রিমিয়াম লগইন করার সময় OTP চাইলে কী করব?',
        a: 'লগইন করার সময় OTP এলে অ্যাডমিন Admin Panel থেকে Set OTP করে দিলেই বট সরাসরি আপনাকে <Service Name> Login OTP নোটিফিকেশন পাঠিয়ে দেবে এবং Orders পেজেও দেখতে পারবেন।',
      },
      {
        q: 'SMM অর্ডার করার সময় কী সতর্কতা মানতে হবে?',
        a: 'অর্ডার করার আগে নিশ্চিত করুন আপনার প্রোফাইল/পোস্ট Public আছে। প্রাইভেট অ্যাকাউন্টে অর্ডার করলে সেটি বাতিল হতে পারে।',
      },
    ];

    return (
      <div className="space-y-4">
        <SubPageHeader
          title="হেল্প কেন্দ্র ও FAQ"
          subtitle="সর্বাধিক জিজ্ঞাসিত প্রশ্ন ও উত্তর"
          icon={<HelpCircle size={17} className="text-indigo-600" />}
          onBack={onBack}
        />

        <div className="space-y-2.5">
          {faqs.map((item, idx) => {
            const isOpen = openFaqIdx === idx;
            return (
              <div key={idx} className="rounded-[20px] bg-white border border-indigo-100 overflow-hidden shadow-xs">
                <button
                  type="button"
                  onClick={() => setOpenFaqIdx(isOpen ? -1 : idx)}
                  className="w-full p-4 flex items-center justify-between gap-2 text-left cursor-pointer"
                >
                  <span className="text-[13px] font-black text-slate-900 leading-snug">{item.q}</span>
                  <ChevronDown
                    size={16}
                    className={`text-indigo-500 shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`}
                  />
                </button>
                {isOpen && (
                  <div className="px-4 pb-4 pt-0 text-[12px] font-semibold text-slate-600 leading-relaxed border-t border-slate-100 pt-2.5">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  /* 7. FAVORITE SERVICES PAGE */
  if (pageKey === 'favorites') {
    const favList = [];
    for (const cat of categories || []) {
      for (const srv of cat.services || []) {
        if (favorites?.[srv.id]) {
          favList.push({ ...srv, categoryId: cat.id, platform: cat.platform, categoryName: cat.name });
        }
      }
    }

    return (
      <div className="space-y-4">
        <SubPageHeader
          title="ফেভারিট সার্ভিসেস"
          subtitle={`আপনার পছন্দের ${favList.length}টি সার্ভিস`}
          icon={<Heart size={17} className="text-rose-500" />}
          onBack={onBack}
        />

        {favList.length === 0 ? (
          <div className="py-14 px-4 text-center space-y-2.5 bg-white rounded-[22px] border border-indigo-100">
            <Heart size={34} className="mx-auto text-rose-300" />
            <p className="text-[13.5px] font-black text-slate-700">এখনো কোনো সার্ভিস ফেভারিট করা হয়নি</p>
            <p className="text-[11.5px] font-semibold text-slate-400">
              হোম পেজে সার্ভিস সিলেক্ট করার সময় ❤️ আইকনে ক্লিক করলে এখানে সেভ হয়ে থাকবে।
            </p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {favList.map((srv) => (
              <div
                key={srv.id}
                className="rounded-[20px] bg-white border border-indigo-100 p-3.5 shadow-xs space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <PlatformBadgeIcon platform={srv.platform} size={24} />
                    <span className="px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 text-[10.5px] font-black">
                      #{srv.id}
                    </span>
                  </div>
                  <span className="text-[13px] font-black text-rose-600 tabular-nums">
                    {formatPrice(srv.rateBdt)} / 1K
                  </span>
                </div>
                <p className="text-[12.5px] font-extrabold text-slate-900 leading-snug">{srv.name}</p>
                <button
                  type="button"
                  onClick={() => onSelectFavoriteService?.(srv)}
                  className="w-full h-9 rounded-xl bg-indigo-600 text-white text-[11.5px] font-black flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Zap size={13} /> Order Now
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  /* 8. DEVELOPER INFO PAGE */
  if (pageKey === 'developer') {
    return (
      <div className="space-y-4">
        <SubPageHeader
          title="ডেভেলপার তথ্য"
          subtitle="সিস্টেম আর্কিটেকচার ও ডেভেলপার প্রোফাইল"
          icon={<Code2 size={17} className="text-indigo-600" />}
          onBack={onBack}
        />

        <div className="rounded-[26px] bg-white border border-indigo-100 p-6 shadow-sm text-center space-y-4">
          <div className="w-20 h-20 mx-auto rounded-3xl bg-gradient-to-br from-indigo-600 to-cyan-500 text-white flex items-center justify-center shadow-lg">
            <Code2 size={36} />
          </div>
          <div>
            <h3 className="text-[19px] font-black text-slate-900">{DEVELOPER_NAME}</h3>
            <p className="text-[13px] font-bold text-indigo-600 mt-0.5">{DEVELOPER_HANDLE}</p>
            <p className="text-[12px] font-semibold text-slate-500 mt-2 leading-relaxed">
              Full-Stack Telegram Mini App, SMM Panel, Crypto Auto-Payment & Custom Bot Developer.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2 text-[10.5px] font-black text-indigo-700">
            <span className="py-2 rounded-xl bg-indigo-50">React + Vite</span>
            <span className="py-2 rounded-xl bg-cyan-50 text-cyan-700">Node + Bot</span>
            <span className="py-2 rounded-xl bg-emerald-50 text-emerald-700">TrustPay API</span>
          </div>

          <a
            href={DEVELOPER_PROFILE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full h-12 rounded-2xl text-white font-black text-[13.5px] flex items-center justify-center gap-2 shadow-md"
            style={{ background: 'linear-gradient(100deg, #4338CA 0%, #0EA5E9 100%)' }}
          >
            <span>Contact {DEVELOPER_HANDLE}</span>
            <ExternalLink size={15} />
          </a>
        </div>

        <div className="rounded-[20px] bg-white border border-indigo-100 p-4 text-[11.5px] font-semibold text-slate-500 flex items-center gap-2.5">
          <ShieldCheck size={18} className="text-emerald-600 shrink-0" />
          <span>Built exclusively for <b>{BRAND_NAME}</b> with Zero-Trust API security.</span>
        </div>
      </div>
    );
  }

  return null;
}
