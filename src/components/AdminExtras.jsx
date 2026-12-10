import React, { useState, useEffect, useCallback } from 'react';
import {
  ArrowLeft,
  Search,
  Users,
  X,
  Plus,
  Minus,
  Ban,
  CheckCircle2,
  Copy,
  Check,
  Loader2,
  Megaphone,
  Image as ImageIcon,
  Send,
  RefreshCw,
} from 'lucide-react';

function UserAvatar({ user, size = 42 }) {
  const [imgFailed, setImgFailed] = useState(false);
  const src = user.photoUrl || `/api/user-avatar/${user.userId}`;
  const initials = String(user.name || 'U')
    .trim()
    .slice(0, 2)
    .toUpperCase();

  if (imgFailed) {
    return (
      <div
        style={{ width: size, height: size }}
        className="rounded-2xl bg-gradient-to-br from-indigo-600 to-cyan-500 text-white font-black text-[13px] flex items-center justify-center shrink-0 shadow-xs"
      >
        {initials}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={user.name}
      loading="lazy"
      onError={() => setImgFailed(true)}
      style={{ width: size, height: size }}
      className="rounded-2xl object-cover ring-2 ring-indigo-100 shrink-0 bg-indigo-50"
    />
  );
}

export function AdminUsersView({ adminHeaders, onBack, onUsersChanged }) {
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [users, setUsers] = useState([]);
  const [counts, setCounts] = useState({ all: 0, active: 0, inactive: 0, banned: 0 });
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);

  // Selected User Modal State
  const [selectedUser, setSelectedUser] = useState(null);
  const [amtDraft, setAmtDraft] = useState('');
  const [noteDraft, setNoteDraft] = useState('');
  const [actionBusy, setActionBusy] = useState(false);
  const [actionMsg, setActionMsg] = useState('');
  const [copiedUid, setCopiedUid] = useState(false);

  const fetchUsers = useCallback(
    async (nextPage = 1, append = false) => {
      if (append) setLoadingMore(true);
      else setLoading(true);
      try {
        const qs = new URLSearchParams({
          filter,
          q: search.trim(),
          page: String(nextPage),
          limit: '25',
        }).toString();
        const res = await fetch(`/api/admin/users?${qs}`, { headers: adminHeaders() });
        const data = await res.json().catch(() => ({}));
        if (res.ok && data.success) {
          setCounts(data.counts || { all: 0, active: 0, inactive: 0, banned: 0 });
          setHasMore(Boolean(data.hasMore));
          setPage(nextPage);
          setUsers((prev) => (append ? [...prev, ...(data.users || [])] : data.users || []));
        }
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    },
    [filter, search, adminHeaders]
  );

  useEffect(() => {
    const t = setTimeout(() => {
      fetchUsers(1, false);
    }, 220);
    return () => clearTimeout(t);
  }, [fetchUsers]);

  const handleBalanceAction = async (action) => {
    if (!selectedUser || actionBusy) return;
    const num = parseFloat(amtDraft);
    if (!Number.isFinite(num) || num <= 0) {
      setActionMsg('সঠিক টাকার পরিমাণ (৳) লিখুন।');
      return;
    }
    setActionBusy(true);
    setActionMsg('');
    try {
      const res = await fetch(`/api/admin/users/${encodeURIComponent(selectedUser.userId)}/balance`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...adminHeaders() },
        body: JSON.stringify({ action, amountBdt: num, note: noteDraft.trim() }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Failed');
      const updated = data.user;
      setSelectedUser((prev) => (prev ? { ...prev, balanceBdt: updated.balanceBdt } : null));
      setUsers((prev) =>
        prev.map((u) => (u.userId === updated.userId ? { ...u, balanceBdt: updated.balanceBdt } : u))
      );
      setAmtDraft('');
      setNoteDraft('');
      setActionMsg(action === 'add' ? `✅ +৳${num} ব্যালেন্স যোগ হয়েছে!` : `✅ -৳${num} ব্যালেন্স কাটা হয়েছে!`);
      onUsersChanged?.();
    } catch (e) {
      setActionMsg(`❌ ${e.message}`);
    } finally {
      setActionBusy(false);
    }
  };

  const handleToggleBan = async () => {
    if (!selectedUser || actionBusy) return;
    const nextBanned = !selectedUser.banned;
    setActionBusy(true);
    setActionMsg('');
    try {
      const res = await fetch(`/api/admin/users/${encodeURIComponent(selectedUser.userId)}/ban`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...adminHeaders() },
        body: JSON.stringify({ banned: nextBanned }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Failed');
      setSelectedUser((prev) => (prev ? { ...prev, banned: nextBanned } : null));
      fetchUsers(1, false);
      onUsersChanged?.();
      setActionMsg(nextBanned ? '🚫 ইউজার ব্যান করা হয়েছে!' : '✅ ইউজার আনব্যান করা হয়েছে!');
    } catch (e) {
      setActionMsg(`❌ ${e.message}`);
    } finally {
      setActionBusy(false);
    }
  };

  return (
    <div className="space-y-3.5">
      {/* Header */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onBack}
            className="w-9 h-9 rounded-xl bg-white border border-indigo-100 text-slate-700 flex items-center justify-center shadow-xs cursor-pointer"
          >
            <ArrowLeft size={16} />
          </button>
          <div>
            <h3 className="text-[15px] font-black text-slate-900 flex items-center gap-1.5">
              <Users size={16} className="text-indigo-600" /> All Users ({counts.all})
            </h3>
            <p className="text-[10.5px] font-semibold text-slate-500">
              Active (৳1+ Deposit) • Inactive • Banned
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => fetchUsers(1, false)}
          className="w-9 h-9 rounded-xl bg-white border border-indigo-100 text-indigo-600 flex items-center justify-center shadow-xs cursor-pointer"
        >
          <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
        </button>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-indigo-500" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="নাম, @username বা Telegram UID খুঁজুন..."
          className="w-full h-11 pl-10 pr-4 rounded-2xl bg-white border border-indigo-100 focus:border-indigo-500 focus:outline-none text-[12.5px] font-semibold"
        />
      </div>

      {/* Filter Tabs: All / Active / Inactive / Banned */}
      <div className="grid grid-cols-4 gap-1.5">
        {[
          { k: 'all', l: `All (${counts.all})`, active: 'bg-indigo-600 text-white border-indigo-600' },
          { k: 'active', l: `Active (${counts.active})`, active: 'bg-emerald-600 text-white border-emerald-600' },
          { k: 'inactive', l: `Inactive (${counts.inactive})`, active: 'bg-amber-500 text-white border-amber-500' },
          { k: 'banned', l: `Banned (${counts.banned})`, active: 'bg-rose-600 text-white border-rose-600' },
        ].map((tab) => (
          <button
            key={tab.k}
            type="button"
            onClick={() => setFilter(tab.k)}
            className={`h-9 rounded-xl text-[10px] font-black border transition cursor-pointer ${
              filter === tab.k ? tab.active : 'bg-white text-slate-600 border-indigo-100'
            }`}
          >
            {tab.l}
          </button>
        ))}
      </div>

      {/* Fast Paginated User List */}
      {loading ? (
        <div className="py-12 text-center">
          <Loader2 size={26} className="mx-auto text-indigo-600 animate-spin" />
          <p className="text-[12px] font-bold text-slate-400 mt-2">ইউজার লোড হচ্ছে...</p>
        </div>
      ) : users.length === 0 ? (
        <div className="py-12 text-center bg-white rounded-[20px] border border-indigo-100">
          <p className="text-[13px] font-extrabold text-slate-500">কোনো ইউজার পাওয়া যায়নি</p>
        </div>
      ) : (
        <div className="space-y-2">
          {users.map((u) => {
            const isActive = !u.banned && Number(u.totalDepositBdt || 0) >= 1;
            return (
              <button
                key={u.userId}
                type="button"
                onClick={() => {
                  setSelectedUser(u);
                  setAmtDraft('');
                  setNoteDraft('');
                  setActionMsg('');
                }}
                className="w-full rounded-[18px] bg-white border border-indigo-100 p-3 shadow-xs flex items-center justify-between gap-2.5 text-left active:scale-[0.99] transition cursor-pointer"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <UserAvatar user={u} size={42} />
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <p className="text-[13px] font-black text-slate-900 truncate">{u.name}</p>
                      <span
                        className={`px-1.5 py-0.5 rounded-full text-[8.5px] font-black shrink-0 ${
                          u.banned
                            ? 'bg-rose-100 text-rose-700'
                            : isActive
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'bg-slate-100 text-slate-500'
                        }`}
                      >
                        {u.banned ? 'BANNED' : isActive ? 'ACTIVE' : 'INACTIVE'}
                      </span>
                    </div>
                    <p className="text-[10.5px] font-semibold text-slate-400 truncate">
                      {u.username ? `@${u.username} · ` : ''}UID: {u.userId}
                    </p>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-[13.5px] font-black text-indigo-700 tabular-nums">
                    ৳{Number(u.balanceBdt || 0).toFixed(2)}
                  </p>
                  <p className="text-[9.5px] font-bold text-slate-400">
                    Dep: ৳{Number(u.totalDepositBdt || 0).toFixed(0)}
                  </p>
                </div>
              </button>
            );
          })}

          {hasMore && (
            <button
              type="button"
              disabled={loadingMore}
              onClick={() => fetchUsers(page + 1, true)}
              className="w-full h-10 rounded-xl bg-indigo-50 text-indigo-700 border border-indigo-200 text-[12px] font-black cursor-pointer"
            >
              {loadingMore ? 'Loading more...' : 'Load More Users ↓'}
            </button>
          )}
        </div>
      )}

      {/* User Full Details & Control Popup Modal */}
      {selectedUser && (
        <div
          onClick={() => setSelectedUser(null)}
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-[375px] rounded-[26px] bg-white p-5 shadow-2xl border border-indigo-100 space-y-4 max-h-[88vh] overflow-y-auto"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-3 min-w-0">
                <UserAvatar user={selectedUser} size={54} />
                <div className="min-w-0">
                  <h4 className="text-[15.5px] font-black text-slate-900 truncate">{selectedUser.name}</h4>
                  {selectedUser.username && (
                    <p className="text-[11.5px] font-bold text-indigo-600 truncate">@{selectedUser.username}</p>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(selectedUser.userId).catch(() => {});
                      setCopiedUid(true);
                      setTimeout(() => setCopiedUid(false), 1400);
                    }}
                    className="inline-flex items-center gap-1 text-[10.5px] font-bold text-slate-500 mt-0.5 cursor-pointer"
                  >
                    <span>UID: {selectedUser.userId}</span>
                    {copiedUid ? <Check size={11} className="text-emerald-600" /> : <Copy size={11} />}
                  </button>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedUser(null)}
                className="w-8 h-8 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            {/* Balance & Deposit Summary */}
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="rounded-xl bg-indigo-50 p-2.5">
                <p className="text-[9.5px] font-bold text-slate-500">Balance</p>
                <p className="text-[13.5px] font-black text-indigo-700 tabular-nums">
                  ৳{Number(selectedUser.balanceBdt || 0).toFixed(2)}
                </p>
              </div>
              <div className="rounded-xl bg-emerald-50 p-2.5">
                <p className="text-[9.5px] font-bold text-slate-500">Deposit</p>
                <p className="text-[13.5px] font-black text-emerald-700 tabular-nums">
                  ৳{Number(selectedUser.totalDepositBdt || 0).toFixed(2)}
                </p>
              </div>
              <div className="rounded-xl bg-amber-50 p-2.5">
                <p className="text-[9.5px] font-bold text-slate-500">Spent</p>
                <p className="text-[13.5px] font-black text-amber-700 tabular-nums">
                  ৳{Number(selectedUser.totalSpentBdt || 0).toFixed(2)}
                </p>
              </div>
            </div>

            {/* Add / Minus Balance Controls */}
            <div className="rounded-2xl bg-slate-50 border border-indigo-100 p-3.5 space-y-2.5">
              <p className="text-[10.5px] font-extrabold text-slate-600 uppercase">
                ব্যালেন্স যোগ / বিয়োগ (BDT ৳)
              </p>
              <input
                type="number"
                step="0.01"
                min="0.01"
                value={amtDraft}
                onChange={(e) => setAmtDraft(e.target.value)}
                placeholder="পরিমাণ লিখুন (যেমন: 100)"
                className="w-full h-10 px-3 rounded-xl bg-white border border-indigo-200 text-[13px] font-black"
              />
              <input
                type="text"
                value={noteDraft}
                onChange={(e) => setNoteDraft(e.target.value)}
                placeholder="নোট (ঐচ্ছিক — যেমন: Bonus / Adjustment)"
                className="w-full h-9 px-3 rounded-xl bg-white border border-indigo-100 text-[11.5px] font-semibold"
              />
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  disabled={actionBusy}
                  onClick={() => handleBalanceAction('add')}
                  className="h-10 rounded-xl bg-emerald-600 text-white text-[12px] font-black flex items-center justify-center gap-1 active:scale-95 transition cursor-pointer disabled:opacity-60"
                >
                  <Plus size={14} /> Add Balance
                </button>
                <button
                  type="button"
                  disabled={actionBusy}
                  onClick={() => handleBalanceAction('minus')}
                  className="h-10 rounded-xl bg-amber-500 text-white text-[12px] font-black flex items-center justify-center gap-1 active:scale-95 transition cursor-pointer disabled:opacity-60"
                >
                  <Minus size={14} /> Minus Balance
                </button>
              </div>
            </div>

            {actionMsg && (
              <p className="text-[11.5px] font-bold text-center text-indigo-700 bg-indigo-50 px-3 py-2 rounded-xl border border-indigo-100">
                {actionMsg}
              </p>
            )}

            {/* Ban / Unban Button */}
            <button
              type="button"
              disabled={actionBusy}
              onClick={handleToggleBan}
              className={`w-full h-11 rounded-2xl text-[13px] font-black flex items-center justify-center gap-1.5 active:scale-95 transition cursor-pointer disabled:opacity-60 ${
                selectedUser.banned
                  ? 'bg-emerald-50 text-emerald-700 border-2 border-emerald-300'
                  : 'bg-rose-600 text-white'
              }`}
            >
              {selectedUser.banned ? <CheckCircle2 size={16} /> : <Ban size={16} />}
              <span>{selectedUser.banned ? 'Unban This User' : 'Ban This User'}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export function AdminBroadcastView({ adminHeaders, onBack }) {
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [audience, setAudience] = useState('all');
  const [imageBase64, setImageBase64] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [sending, setSending] = useState(false);
  const [banner, setBanner] = useState(null);
  const [history, setHistory] = useState([]);

  const loadHistory = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/broadcasts', { headers: adminHeaders() });
      const data = await res.json().catch(() => ({}));
      if (res.ok && Array.isArray(data.broadcasts)) setHistory(data.broadcasts);
    } catch (_) {}
  }, [adminHeaders]);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  const handleImageFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 6 * 1024 * 1024) {
      setBanner({ type: 'err', text: 'ছবির সাইজ ৬ MB-এর কম হতে হবে।' });
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setImageBase64(String(reader.result || ''));
      setImageUrl('');
    };
    reader.readAsDataURL(file);
  };

  const handleSendBroadcast = async (e) => {
    e.preventDefault();
    if (sending) return;
    if (!title.trim() && !body.trim()) {
      setBanner({ type: 'err', text: 'Title অথবা Body Text লিখুন।' });
      return;
    }
    setSending(true);
    setBanner(null);
    try {
      const res = await fetch('/api/admin/broadcast', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...adminHeaders() },
        body: JSON.stringify({
          title: title.trim(),
          body: body.trim(),
          audience,
          imageBase64,
          imageUrl: imageUrl.trim(),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Broadcast failed');
      setBanner({
        type: 'ok',
        text: `✅ Broadcast সেন্ড শুরু হয়েছে (${data.broadcast?.total || 0} জন ইউজার)! আপনি ওয়েবসাইট কেটে দিলেও সার্ভার ব্যাকগ্রাউন্ডে দ্রুত সবার কাছে পাঠিয়ে দেবে।`,
      });
      setTitle('');
      setBody('');
      setImageBase64('');
      setImageUrl('');
      loadHistory();
    } catch (err) {
      setBanner({ type: 'err', text: `❌ ${err.message}` });
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onBack}
            className="w-9 h-9 rounded-xl bg-white border border-indigo-100 text-slate-700 flex items-center justify-center shadow-xs cursor-pointer"
          >
            <ArrowLeft size={16} />
          </button>
          <div>
            <h3 className="text-[15px] font-black text-slate-900 flex items-center gap-1.5">
              <Megaphone size={16} className="text-indigo-600" /> Fast Broadcast
            </h3>
            <p className="text-[10.5px] font-semibold text-slate-500">
              সার্ভার ব্যাকগ্রাউন্ডে ২০ msg/sec স্পিডে সবার কাছে যাবে
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={loadHistory}
          className="w-9 h-9 rounded-xl bg-white border border-indigo-100 text-indigo-600 flex items-center justify-center shadow-xs cursor-pointer"
        >
          <RefreshCw size={14} />
        </button>
      </div>

      <form onSubmit={handleSendBroadcast} className="rounded-[22px] bg-white border border-indigo-100 p-4 shadow-xs space-y-3">
        {/* Audience */}
        <div>
          <label className="block text-[10px] font-extrabold text-slate-500 uppercase mb-1.5">
            Target Audience
          </label>
          <div className="grid grid-cols-3 gap-1.5">
            {[
              { k: 'all', l: 'All Users' },
              { k: 'active', l: 'Active Only' },
              { k: 'inactive', l: 'Inactive Only' },
            ].map((a) => (
              <button
                key={a.k}
                type="button"
                onClick={() => setAudience(a.k)}
                className={`h-9 rounded-xl text-[11px] font-black border cursor-pointer ${
                  audience === a.k
                    ? 'bg-indigo-600 text-white border-indigo-600'
                    : 'bg-slate-50 text-slate-600 border-slate-200'
                }`}
              >
                {a.l}
              </button>
            ))}
          </div>
        </div>

        {/* Title */}
        <div>
          <label className="block text-[10px] font-extrabold text-slate-500 uppercase mb-1">
            Broadcast Title
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="যেমন: 🔥 নতুন ধামাকা অফার!"
            className="w-full h-10 px-3 rounded-xl bg-slate-50 border border-indigo-200 text-[12.5px] font-bold"
          />
        </div>

        {/* Body */}
        <div>
          <label className="block text-[10px] font-extrabold text-slate-500 uppercase mb-1">
            Message Body *
          </label>
          <textarea
            rows={4}
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="আপনার বিস্তারিত মেসেজ এখানে লিখুন..."
            className="w-full p-3 rounded-xl bg-slate-50 border border-indigo-200 text-[12.5px] font-semibold resize-none focus:outline-none focus:border-indigo-500"
          />
        </div>

        {/* Attach Image (File Upload or URL) */}
        <div className="space-y-2">
          <label className="block text-[10px] font-extrabold text-slate-500 uppercase">
            Attach Image (Optional)
          </label>
          <div className="flex items-center gap-2">
            <label className="h-10 px-3.5 rounded-xl bg-indigo-50 text-indigo-700 border border-indigo-200 text-[11.5px] font-black flex items-center gap-1.5 cursor-pointer shrink-0">
              <ImageIcon size={14} />
              <span>Upload Photo</span>
              <input type="file" accept="image/*" onChange={handleImageFile} className="hidden" />
            </label>
            <input
              type="text"
              value={imageUrl}
              onChange={(e) => {
                setImageUrl(e.target.value);
                setImageBase64('');
              }}
              placeholder="অথবা Image URL দিন..."
              className="flex-1 h-10 px-3 rounded-xl bg-slate-50 border border-indigo-100 text-[11.5px] font-semibold min-w-0"
            />
          </div>

          {(imageBase64 || imageUrl) && (
            <div className="relative rounded-xl overflow-hidden border border-indigo-200 bg-slate-50">
              <img
                src={imageBase64 || imageUrl}
                alt="Preview"
                className="w-full max-h-40 object-cover"
              />
              <button
                type="button"
                onClick={() => {
                  setImageBase64('');
                  setImageUrl('');
                }}
                className="absolute top-2 right-2 w-7 h-7 rounded-full bg-slate-900/75 text-white flex items-center justify-center cursor-pointer"
              >
                <X size={14} />
              </button>
            </div>
          )}
        </div>

        {banner && (
          <p
            className={`text-[11.5px] font-bold px-3.5 py-2.5 rounded-xl border leading-relaxed ${
              banner.type === 'ok'
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                : 'bg-rose-50 text-rose-600 border-rose-200'
            }`}
          >
            {banner.text}
          </p>
        )}

        <button
          type="submit"
          disabled={sending}
          className="w-full h-12 rounded-2xl text-white font-black text-[13.5px] flex items-center justify-center gap-2 cursor-pointer active:scale-[0.98] transition disabled:opacity-60"
          style={{ background: 'linear-gradient(100deg, #4338CA 0%, #6366F1 50%, #0EA5E9 100%)' }}
        >
          <Send size={15} />
          <span>{sending ? 'Starting Broadcast...' : '🚀 Send Broadcast to Users'}</span>
        </button>
      </form>

      {/* Recent Broadcasts */}
      {history.length > 0 && (
        <div className="space-y-2">
          <h4 className="px-1 text-[11px] font-extrabold text-slate-500 uppercase">
            সাম্প্রতিক Broadcast হিস্ট্রি
          </h4>
          {history.map((bc) => (
            <div
              key={bc.id}
              className="rounded-[18px] bg-white border border-indigo-100 p-3.5 shadow-xs space-y-1.5"
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-[12.5px] font-black text-slate-900 truncate">
                  {bc.title || bc.body?.slice(0, 35) || 'Broadcast'}
                </p>
                <span
                  className={`px-2 py-0.5 rounded-full text-[9.5px] font-black ${
                    bc.status === 'completed'
                      ? 'bg-emerald-50 text-emerald-700'
                      : bc.status === 'running'
                      ? 'bg-amber-50 text-amber-700'
                      : 'bg-rose-50 text-rose-700'
                  }`}
                >
                  {bc.status === 'running' ? 'Sending...' : bc.status}
                </span>
              </div>
              <div className="flex items-center justify-between text-[11px] font-bold text-slate-500">
                <span>
                  ✅ Sent: <b className="text-emerald-600">{bc.sent}</b> / {bc.total} · ❌ {bc.failed}
                </span>
                <span>{bc.createdAt}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
