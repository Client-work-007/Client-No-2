import React from 'react';
import { BRAND_NAME } from '../data/smmData';

export function PlatformBadgeIcon({ platform, size = 28, active = false, logoUrl = '' }) {
  if (logoUrl) {
    return (
      <img
        src={logoUrl}
        alt={platform || 'Platform'}
        style={{ width: size, height: size }}
        className="rounded-lg object-contain shrink-0"
      />
    );
  }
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
          <circle cx="16" cy="16" r="14.5" fill={active ? '#FFFFFF' : '#1877F2'} />
          <path
            d="M17.5 25V17.1H20.1L20.5 14H17.5V12.1C17.5 11.2 17.8 10.6 19.1 10.6H20.6V7.8C20.3 7.8 19.3 7.7 18.2 7.7C15.8 7.7 14.2 9.1 14.2 11.8V14H11.6V17.1H14.2V25H17.5Z"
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
        <svg width={size} height={size} viewBox="0 0 48 48" fill="none">
          <defs>
            <linearGradient id="waRealGrad" x1="8" y1="6" x2="40" y2="42" gradientUnits="userSpaceOnUse">
              <stop stopColor="#5FF57C" />
              <stop offset="0.5" stopColor="#25D366" />
              <stop offset="1" stopColor="#128C7E" />
            </linearGradient>
          </defs>
          <circle cx="24" cy="24" r="22" fill={active ? '#FFFFFF' : 'url(#waRealGrad)'} />
          <path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M34.6 13.3C31.8 10.5 28 9 24.1 9C15.9 9 9.2 15.7 9.2 23.9C9.2 26.5 9.9 29.1 11.2 31.3L9.1 39L17 36.9C19.2 38.1 21.6 38.7 24.1 38.7H24.1C32.3 38.7 39 32 39 23.8C39 19.9 37.4 16.1 34.6 13.3ZM24.1 36.2C21.9 36.2 19.7 35.6 17.8 34.5L17.3 34.2L12.6 35.4L13.9 30.8L13.6 30.3C12.3 28.4 11.7 26.2 11.7 23.9C11.7 17.1 17.3 11.5 24.1 11.5C27.4 11.5 30.5 12.8 32.8 15.1C35.2 17.5 36.5 20.6 36.5 23.9C36.5 30.7 30.9 36.2 24.1 36.2Z"
            fill={active ? '#25D366' : '#FFFFFF'}
          />
          <path
            d="M30.9 26.9C30.5 26.7 28.7 25.8 28.3 25.7C28 25.6 27.7 25.5 27.5 25.9C27.2 26.3 26.5 27.1 26.3 27.4C26.1 27.6 25.9 27.7 25.5 27.5C25.1 27.3 23.9 26.9 22.5 25.6C21.4 24.6 20.6 23.4 20.4 23C20.2 22.6 20.4 22.4 20.6 22.2C20.8 22 21 21.7 21.2 21.5C21.4 21.3 21.4 21.1 21.6 20.9C21.7 20.6 21.6 20.4 21.5 20.2C21.4 20 20.7 18.2 20.4 17.5C20.1 16.8 19.8 16.9 19.6 16.9H18.9C18.6 16.9 18.2 17 17.9 17.4C17.5 17.8 16.6 18.6 16.6 20.4C16.6 22.2 17.9 23.9 18.1 24.2C18.3 24.4 20.7 28.1 24.3 29.7C25.2 30.1 25.9 30.3 26.4 30.5C27.3 30.8 28.1 30.7 28.7 30.6C29.4 30.5 30.9 29.7 31.2 28.9C31.5 28.1 31.5 27.4 31.4 27.2C31.3 27.1 31.2 27 30.9 26.9Z"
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

    case 'tiktok_coin':
      return (
        <svg width={size} height={size} viewBox="0 0 36 36" fill="none">
          <defs>
            <linearGradient id="ttCoinOuter" x1="4" y1="4" x2="32" y2="32" gradientUnits="userSpaceOnUse">
              <stop stopColor="#FDE047" />
              <stop offset="0.5" stopColor="#F59E0B" />
              <stop offset="1" stopColor="#D97706" />
            </linearGradient>
            <linearGradient id="ttCoinInner" x1="8" y1="6" x2="28" y2="30" gradientUnits="userSpaceOnUse">
              <stop stopColor="#FEF08A" />
              <stop offset="1" stopColor="#F59E0B" />
            </linearGradient>
          </defs>
          <circle cx="18" cy="18" r="16.5" fill="url(#ttCoinOuter)" stroke="#B45309" strokeWidth="1.2" />
          <circle cx="18" cy="18" r="13" fill="url(#ttCoinInner)" stroke="#FFFBEB" strokeOpacity="0.65" strokeWidth="1.2" />
          <path
            d="M21.2 10.5C21.8 12.2 23.2 13.4 25 13.6V16.2C23.6 16.1 22.3 15.6 21.2 14.8V20.1C21.2 23.1 18.8 25.4 15.9 25.4C13 25.4 10.7 23.1 10.7 20.2C10.7 17.3 13 15 15.9 15C16.3 15 16.6 15.1 16.9 15.2V18C16.6 17.9 16.3 17.8 15.9 17.8C14.6 17.8 13.5 18.9 13.5 20.2C13.5 21.5 14.6 22.6 15.9 22.6C17.3 22.6 18.4 21.6 18.4 20V10.5H21.2Z"
            fill="#78350F"
          />
        </svg>
      );

    case 'netflix':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
          <rect x="2" y="2" width="28" height="28" rx="8.5" fill="#141414" />
          <path d="M10 7.5H13.6L18.4 20.5V7.5H22V24.5H18.4L13.6 11.5V24.5H10V7.5Z" fill="#E50914" />
        </svg>
      );

    case 'spotify':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
          <circle cx="16" cy="16" r="14.5" fill="#1DB954" />
          <path d="M9.5 12.6C13.8 11.3 19.2 11.6 22.8 13.7" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M10.6 16.7C14.2 15.6 18.6 15.9 21.6 17.7" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
          <path d="M11.6 20.6C14.5 19.8 18 20 20.4 21.4" stroke="#FFFFFF" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );

    case 'canva':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
          <defs>
            <linearGradient id="canvaGrad" x1="2" y1="2" x2="30" y2="30" gradientUnits="userSpaceOnUse">
              <stop stopColor="#00C4CC" />
              <stop offset="0.55" stopColor="#3B82F6" />
              <stop offset="1" stopColor="#7D2AE8" />
            </linearGradient>
          </defs>
          <circle cx="16" cy="16" r="14.5" fill="url(#canvaGrad)" />
          <path d="M21 12.2C20 10.6 18.2 9.8 16.2 9.8C12.7 9.8 10.2 12.6 10.2 16.2C10.2 19.8 12.6 22.4 16.1 22.4C18.3 22.4 20.1 21.4 21.2 19.6" stroke="#FFFFFF" strokeWidth="2.8" strokeLinecap="round" />
        </svg>
      );

    case 'chatgpt':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
          <rect x="2" y="2" width="28" height="28" rx="8.5" fill="#10A37F" />
          <circle cx="16" cy="16" r="6.5" stroke="#FFFFFF" strokeWidth="2" />
          <path d="M16 7.5V12.5M16 19.5V24.5M8.6 11.8L13 14.3M19 17.7L23.4 20.2M23.4 11.8L19 14.3M13 17.7L8.6 20.2" stroke="#FFFFFF" strokeWidth="1.9" strokeLinecap="round" />
        </svg>
      );

    case 'capcut':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
          <rect x="2" y="2" width="28" height="28" rx="8.5" fill="#0F172A" />
          <path d="M9.5 11.5L22.5 20.5M22.5 11.5L9.5 20.5" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" />
          <rect x="8.5" y="10" width="9" height="4.5" rx="1.8" stroke="#FFFFFF" strokeWidth="1.8" />
          <rect x="8.5" y="17.5" width="9" height="4.5" rx="1.8" stroke="#FFFFFF" strokeWidth="1.8" />
        </svg>
      );

    case 'primevideo':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
          <rect x="2" y="2" width="28" height="28" rx="8.5" fill="#00A8E1" />
          <path d="M8.5 19.5C12.5 22.8 19.5 22.8 23.5 19.5" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M21.5 18.6L24.2 19.4L23.2 22.2" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M12.5 10.5L19.5 14L12.5 17.5V10.5Z" fill="#FFFFFF" />
        </svg>
      );

    case 'disney':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
          <rect x="2" y="2" width="28" height="28" rx="8.5" fill="#113CCF" />
          <path d="M8 14.5C11.5 9.8 20.5 9.8 24 14.5" stroke="#38BDF8" strokeWidth="2" strokeLinecap="round" />
          <path d="M12 15.5V22M12 15.5H15.5C17.8 15.5 19 16.8 19 18.7C19 20.6 17.8 22 15.5 22H12M21.5 16.5V21M19.3 18.7H23.7" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case 'crunchyroll':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
          <circle cx="16" cy="16" r="14.5" fill="#F47521" />
          <circle cx="17" cy="16" r="7.5" fill="#FFFFFF" />
          <circle cx="19.5" cy="14.5" r="3.5" fill="#F47521" />
        </svg>
      );

    case 'grammarly':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
          <circle cx="16" cy="16" r="14.5" fill="#15C39A" />
          <path d="M21.5 16.5C21.5 19.6 19.1 22 16 22C12.9 22 10.5 19.6 10.5 16.5C10.5 13.4 12.9 11 16 11C17.8 11 19.3 11.8 20.3 13" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M16.5 16.5H21.5V19.5" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case 'vpn':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
          <rect x="2" y="2" width="28" height="28" rx="8.5" fill="#4687FF" />
          <path d="M16 7.5L23.5 11V16.8C23.5 21 20.3 23.9 16 25C11.7 23.9 8.5 21 8.5 16.8V11L16 7.5Z" stroke="#FFFFFF" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M12.5 16.5L15 19L19.8 13.8" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case 'discord':
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
          <rect x="2" y="2" width="28" height="28" rx="8.5" fill="#5865F2" />
          <path d="M21.5 11.2C20.2 10.6 18.8 10.2 17.4 10L16.9 11C15.5 10.8 14.1 10.8 12.7 11L12.2 10C10.8 10.2 9.4 10.6 8.1 11.2C6.4 14 5.9 16.7 6.2 19.4C7.8 20.6 9.5 21.3 11.3 21.8L12.1 20.5C11.2 20.2 10.4 19.8 9.7 19.3C10 19.1 10.3 18.8 10.6 18.6C13.9 20.1 17.7 20.1 21 18.6C21.3 18.8 21.6 19.1 21.9 19.3C21.2 19.8 20.4 20.2 19.5 20.5L20.3 21.8C22.1 21.3 23.8 20.6 25.4 19.4C25.8 16.3 24.9 13.6 21.5 11.2Z" fill="#FFFFFF" />
          <circle cx="12.8" cy="16" r="1.4" fill="#5865F2" />
          <circle cx="18.8" cy="16" r="1.4" fill="#5865F2" />
        </svg>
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
