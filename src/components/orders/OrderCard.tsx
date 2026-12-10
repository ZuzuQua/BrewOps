'use client';

import React, { useEffect, useState } from 'react';
import {
  Clock,
  ArrowRight,
  CheckCircle2,
  MessageSquare,
  PackageMinus,
} from 'lucide-react';
import { Order, OrderStatus } from '@/types';

interface OrderCardProps {
  order: Order;
  onAdvance: (orderId: string) => void;
}

function formatElapsed(createdAtIso: string, completedAtIso?: string, nowMs?: number): {
  label: string;
  minutes: number;
} {
  const start = new Date(createdAtIso).getTime();
  const end = completedAtIso ? new Date(completedAtIso).getTime() : nowMs ?? Date.now();
  const diffSec = Math.max(0, Math.floor((end - start) / 1000));
  const mins = Math.floor(diffSec / 60);
  const secs = diffSec % 60;

  if (mins >= 60) {
    const hrs = Math.floor(mins / 60);
    const remMins = mins % 60;
    return { label: `${hrs} sa ${remMins} dk`, minutes: mins };
  }
  return {
    label: `${mins} dk ${String(secs).padStart(2, '0')} sn`,
    minutes: mins,
  };
}

const ACTION_META: Record<
  OrderStatus,
  { label: string; btnClass: string; badgeClass: string }
> = {
  new: {
    label: 'Hazırlamaya Başla',
    btnClass:
      'bg-amber-500 text-zinc-950 hover:bg-amber-400 shadow-amber-500/15',
    badgeClass: 'border-rose-500/30 bg-rose-500/15 text-rose-300',
  },
  preparing: {
    label: 'Servise Hazırla',
    btnClass:
      'bg-emerald-500 text-zinc-950 hover:bg-emerald-400 shadow-emerald-500/15',
    badgeClass: 'border-amber-500/30 bg-amber-500/15 text-amber-300',
  },
  ready: {
    label: 'Tamamla & Stok Düş',
    btnClass:
      'bg-zinc-100 text-zinc-950 hover:bg-white shadow-zinc-500/10',
    badgeClass: 'border-emerald-500/30 bg-emerald-500/15 text-emerald-300',
  },
  completed: {
    label: 'Tamamlandı',
    btnClass: '',
    badgeClass: 'border-zinc-700 bg-zinc-800 text-zinc-300',
  },
};

export function OrderCard({ order, onAdvance }: OrderCardProps) {
  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  useEffect(() => {
    if (order.status === 'completed') return;
    const timer = setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => clearInterval(timer);
  }, [order.status]);

  const orderTime = new Date(order.createdAt).toLocaleTimeString('tr-TR', {
    hour: '2-digit',
    minute: '2-digit',
  });

  const elapsed = formatElapsed(order.createdAt, order.completedAt, nowMs);
  const meta = ACTION_META[order.status];

  const isUrgent = order.status !== 'completed' && elapsed.minutes >= 12;

  return (
    <div className="flex flex-col justify-between rounded-2xl border border-zinc-800 bg-zinc-950/80 p-4 shadow-md transition hover:border-zinc-700">
      <div>
        {/* Card Header: Order # + Table + Time */}
        <div className="flex items-start justify-between gap-2">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-zinc-400 font-mono-num">
                {order.orderNumber}
              </span>
              <span className="rounded-lg bg-zinc-800 px-2 py-0.5 text-xs font-semibold text-zinc-100 ring-1 ring-zinc-700">
                {order.tableName}
              </span>
            </div>
            <p className="mt-1 text-[11px] text-zinc-500 font-mono-num">
              Sipariş Saati: {orderTime}
            </p>
          </div>

          <div
            className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[11px] font-semibold font-mono-num ${
              isUrgent
                ? 'border-rose-500/40 bg-rose-500/15 text-rose-300'
                : meta.badgeClass
            }`}
          >
            <Clock className="h-3 w-3" />
            <span>{elapsed.label}</span>
          </div>
        </div>

        {/* Items List */}
        <ul className="mt-3.5 space-y-1.5 border-t border-zinc-800/80 pt-3">
          {order.items.map((item, idx) => (
            <li
              key={`${order.id}-${item.menuItemId}-${idx}`}
              className="flex items-center justify-between gap-2 text-xs"
            >
              <div className="flex items-center gap-2 min-w-0">
                <span className="flex h-5 min-w-5 items-center justify-center rounded bg-zinc-800 px-1 font-bold text-amber-400 font-mono-num">
                  {item.quantity}x
                </span>
                <span className="truncate font-medium text-zinc-200">
                  {item.name}
                </span>
              </div>
              <span className="shrink-0 text-zinc-400 font-mono-num">
                {(item.unitPrice * item.quantity).toLocaleString('tr-TR')} ₺
              </span>
            </li>
          ))}
        </ul>

        {/* Customer Note */}
        {order.customerNote && (
          <div className="mt-3 flex items-start gap-2 rounded-xl border border-amber-500/25 bg-amber-500/10 p-2.5 text-xs text-amber-200">
            <MessageSquare className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400" />
            <p className="leading-relaxed">{order.customerNote}</p>
          </div>
        )}
      </div>

      {/* Footer: Total + Action Button */}
      <div className="mt-4 border-t border-zinc-800/80 pt-3">
        <div className="mb-2.5 flex items-center justify-between">
          <span className="text-xs text-zinc-400">Toplam Tutar</span>
          <span className="text-base font-bold text-zinc-50 font-mono-num">
            {order.totalAmount.toLocaleString('tr-TR')} ₺
          </span>
        </div>

        {order.status !== 'completed' ? (
          <button
            type="button"
            onClick={() => onAdvance(order.id)}
            className={`flex w-full items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-xs font-bold shadow-lg transition active:scale-[0.98] cursor-pointer ${meta.btnClass}`}
          >
            <span>{meta.label}</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        ) : (
          <div className="flex items-center justify-between rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-3 py-2 text-[11px] font-medium text-emerald-300">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Teslim Edildi
            </span>
            <span className="inline-flex items-center gap-1 text-emerald-400/90">
              <PackageMinus className="h-3.5 w-3.5" />
              Stok Düşüldü
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
