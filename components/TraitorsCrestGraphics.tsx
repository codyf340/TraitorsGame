import React from 'react';

export const TraitorsDaggerCrest: React.FC<{ className?: string }> = ({
  className = 'w-6 h-6'
}) => (
  <svg
    aria-hidden="true"
    viewBox="0 0 48 48"
    fill="none"
    className={className}
  >
    {/* Crossed Scottish Dirks */}
    <path
      d="M9 39L36 12M36 12L39 9M32.5 10.5L37.5 15.5"
      stroke="#C9A44C"
      strokeWidth="2.1"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M39 39L12 12M12 12L9 9M15.5 10.5L10.5 15.5"
      stroke="#C9A44C"
      strokeWidth="2.1"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    {/* Central Heraldic Shield */}
    <path
      d="M24 9L34 14V24.5C34 31.2 29.5 36.2 24 39C18.5 36.2 14 31.2 14 24.5V14L24 9Z"
      fill="#4D1017"
      stroke="#E2BF6E"
      strokeWidth="1.8"
    />
    {/* Inner Shield Trim & Faceted Diamond */}
    <path
      d="M24 13L30.5 16.5V24C30.5 28.8 27.6 32.5 24 34.7C20.4 32.5 17.5 28.8 17.5 24V16.5L24 13Z"
      stroke="#9E7B34"
      strokeWidth="1"
    />
    <path
      d="M24 17.5L27.5 23.5L24 29.5L20.5 23.5L24 17.5Z"
      fill="#D8B45E"
    />
  </svg>
);

export const ManorTartanStrip: React.FC<{ className?: string }> = ({
  className = ''
}) => (
  <div
    aria-hidden="true"
    className={`w-full h-[5px] ${className}`}
    style={{
      backgroundImage: `
        repeating-linear-gradient(
          90deg,
          #5E131B 0px,
          #5E131B 14px,
          #13291D 14px,
          #13291D 26px,
          #0E0908 26px,
          #0E0908 32px,
          #C9A44C 32px,
          #C9A44C 34px,
          #0E0908 34px,
          #0E0908 40px,
          #13291D 40px,
          #13291D 52px
        )
      `,
      opacity: 0.88
    }}
  />
);

export const ManorArchDivider: React.FC<{ label?: string; className?: string }> = ({
  label,
  className = ''
}) => (
  <div className={`flex items-center gap-3 w-full ${className}`} aria-hidden="true">
    <div className="flex-1 h-px bg-gradient-to-r from-transparent via-[#7A5D2E]/70 to-[#C9A44C]/80" />
    <div className="flex items-center gap-2 shrink-0">
      <span className="w-1.5 h-1.5 rotate-45 bg-[#8E2A34] border border-[#D4AF5A]/80" />
      {label ? (
        <span className="text-[10px] font-brand tracking-[0.24em] text-[#D4AF5A]">
          {label}
        </span>
      ) : (
        <TraitorsDaggerCrest className="w-5 h-5" />
      )}
      <span className="w-1.5 h-1.5 rotate-45 bg-[#8E2A34] border border-[#D4AF5A]/80" />
    </div>
    <div className="flex-1 h-px bg-gradient-to-l from-transparent via-[#7A5D2E]/70 to-[#C9A44C]/80" />
  </div>
);

export const TraitorsWaxSealBadge: React.FC<{ className?: string }> = ({
  className = 'w-10 h-10'
}) => (
  <div
    aria-hidden="true"
    className={`${className} rounded-full p-[2px] bg-gradient-to-b from-[#9E2A36] via-[#6B121B] to-[#3B080D] border border-[#D4AF5A]/65 shadow-[0_4px_12px_rgba(0,0,0,0.75)] shrink-0 overflow-hidden`}
  >
    <img
      src="/assets/aistudio/images__33__a5296e92.jpeg"
      alt=""
      className="w-full h-full object-cover rounded-full"
    />
  </div>
);
