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
} from 'lucide-react';
import { BRAND_NAME, PLATFORMS } from '../data/smmData';
import { PlatformBadgeIcon } from './PlatformIcons';

export default function AdminPanel({
  categories,
  onSaveCategoryApi,
  onDeleteCategoryApi,
  onSaveServiceApi,
  onDeleteServiceApi,
  orders,
  onUpdateOrderStatus,
  deposits,
  onApproveDeposit,
  onRejectDeposit,
  paymentMethods,
  onUpdatePaymentMethod,
  orderChannelId,
  depositChannelId,
  onSaveChannels,
  onExitAdmin,
}) {
  const [adminTab, setAdminTab] = useState('overview');
  const [selectedPlat, setSelectedPlat] = useState('all');
  const [orderChDraft, setOrderChDraft] = useState(orderChannelId || '');
  const [depositChDraft, setDepositChDraft] = useState(depositChannelId || '');
  const [channelSaved, setChannelSaved] = useState(false);

  // Category Form Modal State
  const [catModal, setCatModal] = useState(null); // null | { mode: 'add'|'edit', data }
  // Service Form Modal State
  const [srvModal, setSrvModal] = useState(null); // null | { mode: 'add'|'edit', categoryId, data }

  // Payment address edit state
  const [editingWalletId, setEditingWalletId] = useState(null);
  const [walletDraft, setWalletDraft] = useState('');

  const pendingDeposits = deposits.filter((d) => d.status === 'Pending');
  const pendingOrders = orders.filter((o) => o.status === 'Pending' || o.status === 'Processing');
  const totalServicesCount = categories.reduce((acc, c) => acc + c.services.length, 0);
  const totalRevenueBdt = orders
    .filter((o) => o.status !== 'Cancelled')
    .reduce((acc, o) => acc + (Number(o.chargeBdt) || 0), 0);

  const visibleCategories =
    selectedPlat === 'all'
      ? categories
      : categories.filter((c) => c.platform === selectedPlat);

  const handleSaveCategory = async (e) => {
    e.preventDefault();
    if (!catModal?.data?.name?.trim()) return;
    await onSaveCategoryApi(catModal.mode, catModal.data);
    setCatModal(null);
  };

  const handleDeleteCategory = async (catId) => {
    await onDeleteCategoryApi(catId);
  };

  const handleSaveService = async (e) => {
    e.preventDefault();
    if (!srvModal?.data?.name?.trim()) return;
    await onSaveServiceApi(srvModal.mode, srvModal.categoryId, srvModal.data);
    setSrvModal(null);
  };

  const handleDeleteService = async (catId, srvId) => {
    await onDeleteServiceApi(catId, srvId);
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
              <span>User App</span>
            </button>
          </div>
        </header>

        {/* ==================== ADMIN MAIN BODY ==================== */}
        <main className="flex-1 px-3.5 pt-4 pb-24 space-y-4">
          {/* 1. OVERVIEW TAB */}
          {adminTab === 'overview' && (
            <>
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
                    const isEditing = editingWalletId === m.id;
                    return (
                      <div
                        key={m.id}
                        className="p-3 rounded-2xl bg-slate-50 border border-indigo-100/80 space-y-1.5"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-[12px] font-black text-slate-900">{m.name}</span>
                          {!isEditing ? (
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

          {/* 2. SERVICES & CATEGORIES CRUD TAB */}
          {adminTab === 'services' && (
            <div className="space-y-3.5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-[14px] font-black text-slate-900">
                  Category & Service Control
                </h3>
                <button
                  type="button"
                  onClick={() =>
                    setCatModal({
                      mode: 'add',
                      data: {
                        platform: selectedPlat === 'all' ? 'facebook' : selectedPlat,
                        name: '',
                        isNew: true,
                        isPremium: false,
                      },
                    })
                  }
                  className="h-9 px-3.5 rounded-full bg-gradient-to-r from-indigo-600 to-cyan-500 text-white text-[11.5px] font-black flex items-center gap-1 shadow-md active:scale-95 transition cursor-pointer"
                >
                  <Plus size={14} /> Add Category
                </button>
              </div>

              {/* Platform Filter Chips */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                {PLATFORMS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setSelectedPlat(p.id)}
                    className={`shrink-0 h-8 px-3 rounded-full text-[11px] font-extrabold border transition cursor-pointer ${
                      selectedPlat === p.id
                        ? 'bg-indigo-600 text-white border-indigo-600'
                        : 'bg-white text-slate-700 border-indigo-100'
                    }`}
                  >
                    {p.name}
                  </button>
                ))}
              </div>

              {/* Categories + Services Cards */}
              <div className="space-y-3">
                {visibleCategories.map((cat) => (
                  <div
                    key={cat.id}
                    className="rounded-[22px] bg-white border border-indigo-100 p-3.5 shadow-xs space-y-2.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <PlatformBadgeIcon platform={cat.platform} size={24} />
                        <div className="min-w-0">
                          <p className="text-[13px] font-black text-slate-900 leading-snug">
                            {cat.name}
                          </p>
                          <p className="text-[10px] font-bold text-indigo-600">
                            {cat.services.length} টি সার্ভিস {cat.isPremium ? '• ⭐ Premium' : ''}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => setCatModal({ mode: 'edit', data: { ...cat } })}
                          className="w-7 h-7 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center cursor-pointer"
                        >
                          <Pencil size={13} />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteCategory(cat.id)}
                          className="w-7 h-7 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center cursor-pointer"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>

                    {/* Services Inside Category */}
                    <div className="space-y-2 pt-1 border-t border-slate-100">
                      {cat.services.map((srv) => (
                        <div
                          key={srv.id}
                          className="p-2.5 rounded-xl bg-slate-50 border border-indigo-50 flex items-center justify-between gap-2"
                        >
                          <div className="min-w-0">
                            <p className="text-[11.5px] font-extrabold text-slate-800 leading-snug">
                              <span className="text-indigo-600">#{srv.id}</span> · {srv.name}
                            </p>
                            <p className="text-[10px] font-bold text-slate-500 mt-0.5">
                              ৳{srv.rateBdt}/1k • Min {srv.min} – Max {srv.max} • {srv.avgTime}
                            </p>
                          </div>
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() =>
                                setSrvModal({
                                  mode: 'edit',
                                  categoryId: cat.id,
                                  data: { ...srv, originalId: srv.id },
                                })
                              }
                              className="w-7 h-7 rounded-lg bg-white border border-indigo-100 text-indigo-600 flex items-center justify-center cursor-pointer"
                            >
                              <Pencil size={12} />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteService(cat.id, srv.id)}
                              className="w-7 h-7 rounded-lg bg-white border border-rose-100 text-rose-600 flex items-center justify-center cursor-pointer"
                            >
                              <Trash2 size={12} />
                            </button>
                          </div>
                        </div>
                      ))}

                      <button
                        type="button"
                        onClick={() =>
                          setSrvModal({
                            mode: 'add',
                            categoryId: cat.id,
                            data: {
                              id: Math.floor(700 + Math.random() * 299),
                              name: '',
                              rateBdt: '15.00',
                              min: 50,
                              max: 50000,
                              avgTime: 'Instant ⚡',
                              isInstant: true,
                            },
                          })
                        }
                        className="w-full h-9 rounded-xl border border-dashed border-indigo-300 bg-indigo-50/50 text-indigo-700 text-[11.5px] font-extrabold flex items-center justify-center gap-1 cursor-pointer hover:bg-indigo-50"
                      >
                        <Plus size={13} /> Add Service to this Category
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 3. DEPOSITS APPROVAL TAB */}
          {adminTab === 'deposits' && (
            <div className="space-y-3">
              <h3 className="text-[14px] font-black text-slate-900">
                Manual Deposit Approvals ({pendingDeposits.length} Pending)
              </h3>
              {deposits.map((dep) => (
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

          {/* 4. ORDERS CONTROL TAB */}
          {adminTab === 'orders' && (
            <div className="space-y-3">
              <h3 className="text-[14px] font-black text-slate-900">
                All Incoming Orders ({orders.length})
              </h3>
              {orders.map((ord) => (
                <div
                  key={ord.id}
                  className="rounded-[20px] bg-white border border-indigo-100 p-3.5 shadow-xs space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 text-[11px] font-black">
                      {ord.id} • {ord.userName}
                    </span>
                    <span className="text-[13px] font-black text-slate-900">
                      ৳{Number(ord.chargeBdt).toFixed(2)}
                    </span>
                  </div>
                  <p className="text-[12px] font-extrabold text-slate-900">
                    #{ord.serviceId} · {ord.serviceName}
                  </p>
                  <p className="text-[11px] font-semibold text-indigo-600 truncate bg-indigo-50/50 px-2.5 py-1 rounded-lg">
                    🔗 {ord.link} (Qty: {ord.quantity})
                  </p>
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
                </div>
              ))}
            </div>
          )}

          {/* 5. DEDICATED PRIVATE CHANNELS (ORDER + DEPOSIT) */}
          {adminTab === 'channel' && (
            <div className="space-y-3.5">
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
          <div className="h-[62px] px-2 rounded-[24px] bg-[#0F172A] border border-cyan-400/25 shadow-2xl grid grid-cols-5 items-center">
            {[
              { id: 'overview', label: 'HOME', icon: LayoutDashboard },
              { id: 'services', label: 'SERVICES', icon: Layers },
              { id: 'deposits', label: 'DEPOSITS', icon: Wallet, badge: pendingDeposits.length },
              { id: 'orders', label: 'ORDERS', icon: ShoppingBag, badge: pendingOrders.length },
              { id: 'channel', label: 'CHANNEL', icon: Radio },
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
          <div
            onClick={() => setCatModal(null)}
            className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4"
          >
            <form
              onSubmit={handleSaveCategory}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-[360px] rounded-[24px] bg-white p-5 shadow-2xl space-y-3"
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
                  {PLATFORMS.filter((p) => p.id !== 'all').map((p) => (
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
          </div>
        )}

        {/* ==================== ADD / EDIT SERVICE MODAL ==================== */}
        {srvModal && (
          <div
            onClick={() => setSrvModal(null)}
            className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4"
          >
            <form
              onSubmit={handleSaveService}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-[360px] rounded-[24px] bg-white p-5 shadow-2xl space-y-2.5"
            >
              <div className="flex items-center justify-between">
                <h4 className="text-[15px] font-black text-slate-900">
                  {srvModal.mode === 'add' ? 'Add New Service' : 'Edit Service'}
                </h4>
                <button type="button" onClick={() => setSrvModal(null)} className="cursor-pointer">
                  <X size={16} />
                </button>
              </div>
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
          </div>
        )}
      </div>
    </div>
  );
}
