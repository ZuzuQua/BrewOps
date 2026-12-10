import React from 'react';
import { ArrowUpRight } from 'lucide-react';

interface KpiCardProps {
  title: string;
  value: string;
  subtitle: string;
  icon: React.ReactNode;
  accent: 'amber' | 'emerald' | 'sky' | 'rose';
  trend?: string;
  onActionClick?: () => void;
  actionLabel?: string;
}

const ACCENT_CLASSES = {
  amber: {
    iconBg: 'bg-amber-500/15 text-amber-400 ring-amber-500/30',
    glow: 'from-amber-500/10 via-transparent to-transparent',
    badge: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  },
  emerald: {
    iconBg: 'bg-emerald-500/15 text-emerald-400 ring-emerald-500/30',
    glow: 'from-emerald-500/10 via-transparent to-transparent',
    badge: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  },
  sky: {
    iconBg: 'bg-sky-500/15 text-sky-400 ring-sky-500/30',
    glow: 'from-sky-500/10 via-transparent to-transparent',
    badge: 'bg-sky-500/15 text-sky-300 border-sky-500/30',
  },
  rose: {
    iconBg: 'bg-rose-500/15 text-rose-400 ring-rose-500/30',
    glow: 'from-rose-500/10 via-transparent to-transparent',
    badge: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
  },
};

export function KpiCard({
  title,
  value,
  subtitle,
  icon,
  accent,
  trend,
  onActionClick,
  actionLabel,
}: KpiCardProps) {
  const styles = ACCENT_CLASSES[accent];

  return (
    <div className="relative overflow-hidden rounded-2xl border border-zinc-800/90 bg-zinc-900/75 p-5 shadow-lg shadow-black/20 transition hover:border-zinc-700/80">
      <div
        className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${styles.glow}`}
      />
      <div className="relative flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-zinc-400">
            {title}
          </p>
          <p className="mt-2 text-2xl font-bold tracking-tight text-zinc-50 font-mono-num sm:text-3xl">
            {value}
          </p>
        </div>
        <div
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ring-1 ${styles.iconBg}`}
        >
          {icon}
        </div>
      </div>

      <div className="relative mt-4 flex items-center justify-between gap-2">
        <p className="text-xs text-zinc-400 truncate">{subtitle}</p>
        {trend && (
          <span
            className={`shrink-0 rounded-full border px-2 py-0.5 text-[11px] font-semibold ${styles.badge}`}
          >
            {trend}
          </span>
        )}
        {onActionClick && actionLabel && (
          <button
            type="button"
            onClick={onActionClick}
            className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-amber-400 hover:text-amber-300 cursor-pointer"
          >
            <span>{actionLabel}</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </button>
        )}
      </div>
    </div>
  );
}
