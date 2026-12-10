import React from 'react';

interface BrandLogoProps {
  collapsed?: boolean;
  size?: 'sm' | 'lg';
}

export function BrandLogo({ collapsed = false, size = 'sm' }: BrandLogoProps) {
  const iconBox =
    size === 'lg'
      ? 'h-12 w-12 rounded-2xl'
      : 'h-9 w-9 rounded-xl';

  return (
    <div className="flex items-center gap-3 select-none">
      <div
        className={`${iconBox} relative flex shrink-0 items-center justify-center bg-gradient-to-br from-amber-400 via-amber-500 to-orange-600 shadow-lg shadow-amber-500/20 ring-1 ring-amber-300/30`}
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          className={size === 'lg' ? 'h-7 w-7 text-zinc-950' : 'h-5 w-5 text-zinc-950'}
          stroke="currentColor"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {/* Modern espresso cup + operational pulse */}
          <path d="M4 10h12v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5v-5Z" fill="currentColor" fillOpacity="0.16" />
          <path d="M4 10h12v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5v-5Z" />
          <path d="M16 11h2a2.5 2.5 0 0 1 0 5h-2" />
          <path d="M7.5 6.5c0-1.2 1-1.8 1-3" />
          <path d="M12 6.5c0-1.2 1-1.8 1-3" />
          <path d="M7.5 14h2l1.2-2 1.6 4 1.2-2h1" />
        </svg>
      </div>
      {!collapsed && (
        <div className="flex flex-col leading-none">
          <div className="flex items-center gap-1.5">
            <span
              className={`font-bold tracking-tight text-zinc-50 ${
                size === 'lg' ? 'text-2xl' : 'text-lg'
              }`}
            >
              Brew<span className="text-amber-400">Ops</span>
            </span>
            {size === 'sm' && (
              <span className="rounded bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-amber-400 ring-1 ring-amber-500/30">
                POS
              </span>
            )}
          </div>
          <span
            className={`text-zinc-400 ${
              size === 'lg' ? 'mt-1 text-xs' : 'mt-0.5 text-[11px]'
            }`}
          >
            Operasyon &amp; Stok Merkezi
          </span>
        </div>
      )}
    </div>
  );
}
