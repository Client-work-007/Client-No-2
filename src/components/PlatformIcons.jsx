import React from 'react';
import { BRAND_NAME } from '../data/smmData';

export function PlatformBadgeIcon({ platform, size = 28, active = false }) {
  switch (platform) {
    case 'all':
      return (
        <svg width={size} height={size} viewBox="0 0 28 28" fill="none">
          <circle cx="9.5" cy="9.5" r="3.2" fill={active ? '#FFFFFF' : '#4F46E5'} />
          <circle cx="18.5" cy="9.5" r="3.2" fill={active ? '#FFFFFF' : '#0EA5E9'} />
          <circle cx="9.5" cy="18.5" r="3.2" fill={active ? '#FFFFFF' : '#0EA5E9'} />
          <circle cx="18.5" cy="18.5" r="3.2" fill={active ? '#FFFFFF' : '#6366F1'} />
        </svg>
      );

    case 'others':
      return (
        <div className="grid grid-cols-2 gap-[3px] p-0.5" style={{ width: size + 4, height: size + 4 }}>
          <span className="rounded-[5px] bg-[#5865F2] flex items-center justify-center text-[8px] text-white font-black">D</span>
          <span className="rounded-[5px] bg-[#1DB954] flex items-center justify-center text-[8px] text-white font-black">S</span>
          <span className="rounded-[5px] bg-[#9146FF] flex items-center justify-center text-[8px] text-white font-black">T</span>
          <span className="rounded-[5px] bg-[#0A66C2] flex items-center justify-center text-[8px] text-white font-black">in</span>
        </div>
      );

    case 'facebook':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
          <circle cx="16" cy="16" r="15" fill={active ? '#FFFFFF' : '#1877F2'} />
          <path
            d="M20.6 16.9L21.3 12.6H17.2V9.8C17.2 8.6 17.8 7.5 19.6 7.5H21.5V3.8C21.5 3.8 19.8 3.5 18.2 3.5C14.8 3.5 12.6 5.6 12.6 9.3V12.6H8.8V16.9H12.6V27.4C13.7 27.6 14.8 27.7 16 27.7C17.2 27.7 18.3 27.6 19.4 27.4V16.9H20.6Z"
            fill={active ? '#1877F2' : '#FFFFFF'}
          />
        </svg>
      );

    case 'instagram':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
          <defs>
            <linearGradient id="igGrad" x1="4" y1="28" x2="28" y2="4" gradientUnits="userSpaceOnUse">
              <stop stopColor="#FFDC80" />
              <stop offset="0.3" stopColor="#F56040" />
              <stop offset="0.65" stopColor="#C13584" />
              <stop offset="1" stopColor="#405DE6" />
            </linearGradient>
          </defs>
          <rect x="2" y="2" width="28" height="28" rx="8.5" fill={active ? '#FFFFFF' : 'url(#igGrad)'} />
          <rect x="7.5" y="7.5" width="17" height="17" rx="5" stroke={active ? '#C13584' : '#FFFFFF'} strokeWidth="2.2" />
          <circle cx="16" cy="16" r="4" stroke={active ? '#C13584' : '#FFFFFF'} strokeWidth="2.2" />
          <circle cx="21.2" cy="10.8" r="1.3" fill={active ? '#C13584' : '#FFFFFF'} />
        </svg>
      );

    case 'youtube':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
          <rect x="1.5" y="5.5" width="29" height="21" rx="6.5" fill={active ? '#FFFFFF' : '#FF0000'} />
          <path d="M13 11.5L21.5 16L13 20.5V11.5Z" fill={active ? '#FF0000' : '#FFFFFF'} />
        </svg>
      );

    case 'tiktok':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
          <rect x="2" y="2" width="28" height="28" rx="8.5" fill={active ? '#FFFFFF' : '#0F172A'} />
          <path
            d="M19.2 8.5C19.8 10.4 21.4 11.8 23.4 12V15C21.8 14.9 20.3 14.4 19.1 13.5V19.2C19.1 22.5 16.5 25 13.3 25C10.1 25 7.6 22.5 7.6 19.3C7.6 16.1 10.2 13.6 13.4 13.6C13.8 13.6 14.1 13.6 14.5 13.7V16.8C14.1 16.7 13.8 16.6 13.4 16.6C11.9 16.6 10.7 17.8 10.7 19.3C10.7 20.8 11.9 22 13.4 22C15 22 16.1 20.9 16.1 19.1V8.5H19.2Z"
            fill={active ? '#0F172A' : '#FFFFFF'}
          />
          {!active && (
            <path d="M19.8 8.5C20.4 10.2 21.8 11.4 23.6 11.7" stroke="#25F4EE" strokeWidth="1.4" strokeLinecap="round" />
          )}
        </svg>
      );

    case 'telegram':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
          <circle cx="16" cy="16" r="15" fill={active ? '#FFFFFF' : '#26A5E4'} />
          <path
            d="M22.8 10.2L20.2 22.2C20 23.1 19.4 23.3 18.6 22.9L14.6 19.9L12.7 21.7C12.5 21.9 12.3 22.1 11.9 22.1L12.2 18L19.6 11.3C19.9 11 19.5 10.8 19.1 11.1L10 16.8L6.1 15.6C5.2 15.3 5.2 14.7 6.3 14.3L21.5 8.5C22.3 8.2 23 8.7 22.8 10.2Z"
            fill={active ? '#26A5E4' : '#FFFFFF'}
          />
        </svg>
      );

    case 'twitter':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
          <rect x="2" y="2" width="28" height="28" rx="8.5" fill={active ? '#FFFFFF' : '#09090B'} />
          <path
            d="M17.8 14.6L24.2 7.2H22.7L17.1 13.7L12.7 7.2H7.6L14.3 17L7.6 24.8H9.1L15 17.9L19.7 24.8H24.8L17.8 14.6ZM15.7 17L15 16L9.7 8.4H12L16.3 14.5L17 15.5L22.6 23.6H20.3L15.7 17Z"
            fill={active ? '#09090B' : '#FFFFFF'}
          />
        </svg>
      );

    case 'whatsapp':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
          <circle cx="16" cy="16" r="15" fill={active ? '#FFFFFF' : '#25D366'} />
          <path
            d="M16 7.8C11.5 7.8 7.8 11.4 7.8 15.9C7.8 17.4 8.2 18.8 8.9 20L7.7 24.3L12.1 23.1C13.3 23.7 14.6 24.1 16 24.1C20.5 24.1 24.2 20.5 24.2 16C24.2 11.4 20.5 7.8 16 7.8ZM20.2 19.3C20 19.8 19.1 20.3 18.6 20.4C18.1 20.5 17.5 20.5 16.8 20.3C16.4 20.1 15.8 19.9 15.1 19.6C12.2 18.4 10.4 15.5 10.2 15.3C10.1 15.1 9.1 13.8 9.1 12.4C9.1 11 9.8 10.3 10.1 10C10.4 9.7 10.7 9.6 10.9 9.6H11.5C11.7 9.6 12 9.6 12.2 10.2C12.5 10.8 13.1 12.3 13.2 12.5C13.3 12.7 13.3 12.9 13.2 13.1C13.1 13.3 13 13.5 12.8 13.7L12.4 14.2C12.2 14.4 12.1 14.6 12.3 14.9C12.5 15.2 13.2 16.3 14.2 17.2C15.5 18.3 16.5 18.7 16.9 18.9C17.2 19 17.4 19 17.6 18.8C17.8 18.6 18.4 17.9 18.6 17.6C18.8 17.3 19.1 17.3 19.4 17.4C19.7 17.5 21.2 18.3 21.5 18.4C21.8 18.6 22 18.7 22.1 18.8C22.2 19 22.2 19.7 22 20.2L20.2 19.3Z"
            fill={active ? '#25D366' : '#FFFFFF'}
          />
        </svg>
      );

    case 'seo':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
          <rect x="6" y="17" width="4.5" height="9.5" rx="2" fill={active ? '#FFFFFF' : '#F59E0B'} />
          <rect x="13.75" y="11" width="4.5" height="15.5" rx="2" fill={active ? '#FFFFFF' : '#FB923C'} />
          <rect x="21.5" y="6" width="4.5" height="20.5" rx="2" fill={active ? '#FFFFFF' : '#F97316'} />
        </svg>
      );

    case 'freefire':
      return (
        <div
          className="rounded-full flex flex-col items-center justify-center font-black leading-none shadow-sm border-2 border-amber-400"
          style={{
            width: size + 4,
            height: size + 4,
            background: 'radial-gradient(circle at 30% 30%, #7C3AED 0%, #1E1B4B 100%)',
          }}
        >
          <span className="text-[7px] text-amber-300 tracking-tighter">FREE</span>
          <span className="text-[7.5px] text-white tracking-tighter -mt-0.5">FIRE</span>
        </div>
      );

    default:
      return <span className="w-6 h-6 rounded-full bg-indigo-500 inline-block" />;
  }
}

export function RonukHeroBanner() {
  return (
    <div
      className="relative overflow-hidden rounded-[24px] p-4 shadow-[0_14px_32px_-10px_rgba(79,70,229,0.45)] border border-indigo-300/40"
      style={{
        background: 'linear-gradient(125deg, #0F172A 0%, #1E1B4B 38%, #312E81 70%, #0E7490 100%)',
      }}
    >
      {/* Ambient Neon Cyan & Indigo Orbs */}
      <div
        className="pointer-events-none absolute -top-10 -right-8 w-44 h-44 rounded-full opacity-45 blur-2xl"
        style={{ background: 'radial-gradient(circle, #22D3EE 0%, transparent 70%)' }}
      />
      <div
        className="pointer-events-none absolute -bottom-12 -left-10 w-44 h-44 rounded-full opacity-40 blur-2xl"
        style={{ background: 'radial-gradient(circle, #6366F1 0%, transparent 70%)' }}
      />

      <div className="relative z-10 flex items-center gap-3.5">
        {/* Official Ronuk SMM Panel Logo */}
        <div className="relative shrink-0">
          <div className="w-[78px] h-[78px] rounded-[22px] p-[2px] bg-gradient-to-br from-cyan-400 via-indigo-400 to-sky-300 shadow-[0_10px_24px_-6px_rgba(34,211,238,0.6)]">
            <img
              src="/ronuk-logo.jpg"
              alt={BRAND_NAME}
              className="w-full h-full rounded-[20px] object-cover bg-slate-950"
            />
          </div>
          <span className="absolute -bottom-1 -right-1 px-1.5 py-0.5 rounded-full bg-emerald-500 text-white text-[8.5px] font-black border border-slate-950 shadow-xs">
            LIVE
          </span>
        </div>

        {/* Center Brand Identity */}
        <div className="flex-1 min-w-0">
          <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-cyan-400/18 border border-cyan-300/35 text-cyan-200 text-[9px] font-black tracking-wider uppercase mb-1">
            <span>⚡ OFFICIAL SMM HUB</span>
            <span>🇧🇩</span>
          </div>
          <h1 className="text-[20px] font-black text-white tracking-tight leading-tight truncate drop-shadow-xs">
            {BRAND_NAME}
          </h1>
          <p className="text-[11px] font-semibold text-indigo-100/85 mt-0.5">
            BUY • GROW • INSTANT DELIVERY
          </p>
          <div className="flex items-center gap-1.5 mt-2">
            {['facebook', 'instagram', 'youtube', 'tiktok', 'telegram', 'whatsapp'].map((p) => (
              <span
                key={p}
                className="w-6 h-6 rounded-lg bg-white/12 backdrop-blur-xs border border-white/15 flex items-center justify-center"
              >
                <PlatformBadgeIcon platform={p} size={15} />
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
