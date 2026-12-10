'use client';

import React, { useMemo, useState } from 'react';
import {
  BellRing,
  Flame,
  CheckCircle,
  CheckCheck,
  Search,
} from 'lucide-react';
import { useBrewOps } from '@/context/BrewOpsContext';
import { OrderCard } from '@/components/orders/OrderCard';
import { OrderStatus } from '@/types';

const COLUMNS: {
  status: OrderStatus;
  title: string;
  subtitle: string;
  dotColor: string;
  headerBorder: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    status: 'new',
    title: 'Yeni Sipariş',
    subtitle: 'Onay ve hazırlık bekliyor',
    dotColor: 'bg-rose-500',
    headerBorder: 'border-t-rose-500',
    icon: BellRing,
  },
  {
    status: 'preparing',
    title: 'Hazırlanıyor',
    subtitle: 'Barista & mutfak tezgahında',
    dotColor: 'bg-amber-500',
    headerBorder: 'border-t-amber-500',
    icon: Flame,
  },
  {
    status: 'ready',
    title: 'Servise Hazır',
    subtitle: 'Masaya teslim edilecek',
    dotColor: 'bg-emerald-500',
    headerBorder: 'border-t-emerald-500',
    icon: CheckCircle,
  },
  {
    status: 'completed',
    title: 'Tamamlandı',
    subtitle: 'Teslim edildi & stok düşüldü',
    dotColor: 'bg-zinc-500',
    headerBorder: 'border-t-zinc-500',
    icon: CheckCheck,
  },
];

export function OrdersKanbanView() {
  const { orders, advanceOrderStatus } = useBrewOps();
  const [tableFilter, setTableFilter] = useState('');

  const filteredOrders = useMemo(() => {
    const q = tableFilter.trim().toLowerCase();
    if (!q) return orders;
    return orders.filter(
      (o) =>
        o.tableName.toLowerCase().includes(q) ||
        o.orderNumber.toLowerCase().includes(q) ||
        o.items.some((i) => i.name.toLowerCase().includes(q))
    );
  }, [orders, tableFilter]);

  return (
    <div className="space-y-5">
      {/* Top Kanban Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-zinc-800/90 bg-zinc-900/60 p-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative w-64 max-w-full">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
            <input
              type="text"
              value={tableFilter}
              onChange={(e) => setTableFilter(e.target.value)}
              placeholder="Masa, sipariş no veya ürün ara..."
              className="w-full rounded-xl border border-zinc-800 bg-zinc-950 py-2 pl-9 pr-3 text-xs text-zinc-100 placeholder:text-zinc-500 focus:border-amber-500/60 focus:outline-none"
            />
          </div>
          <p className="text-xs text-zinc-400">
            Bir siparişi <span className="font-semibold text-zinc-200">Tamamlandı</span>{' '}
            aşamasına taşıdığınızda stok miktarları otomatik olarak düşer.
          </p>
        </div>
      </div>

      {/* 4-Column Kanban Board */}
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {COLUMNS.map((col) => {
          const colOrders = filteredOrders
            .filter((o) => o.status === col.status)
            .sort((a, b) =>
              col.status === 'completed'
                ? new Date(b.completedAt ?? b.createdAt).getTime() -
                  new Date(a.completedAt ?? a.createdAt).getTime()
                : new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
            );

          const Icon = col.icon;

          return (
            <div
              key={col.status}
              className={`flex min-h-[420px] flex-col rounded-2xl border border-zinc-800/90 border-t-2 ${col.headerBorder} bg-zinc-900/55`}
            >
              {/* Column Header */}
              <div className="flex items-center justify-between border-b border-zinc-800/80 px-4 py-3.5">
                <div className="flex items-center gap-2.5">
                  <span className={`h-2.5 w-2.5 rounded-full ${col.dotColor}`} />
                  <div>
                    <h3 className="text-sm font-bold text-zinc-100">{col.title}</h3>
                    <p className="text-[11px] text-zinc-500">{col.subtitle}</p>
                  </div>
                </div>
                <span className="flex h-6 min-w-6 items-center justify-center rounded-full bg-zinc-800 px-2 text-xs font-bold text-zinc-200 font-mono-num">
                  {colOrders.length}
                </span>
              </div>

              {/* Column Cards */}
              <div className="flex-1 space-y-3 overflow-y-auto p-3 max-h-[calc(100vh-270px)]">
                {colOrders.length === 0 ? (
                  <div className="flex h-40 flex-col items-center justify-center rounded-xl border border-dashed border-zinc-800 text-center p-4">
                    <Icon className="h-5 w-5 text-zinc-600" />
                    <p className="mt-2 text-xs font-medium text-zinc-500">
                      Bu aşamada sipariş yok
                    </p>
                  </div>
                ) : (
                  colOrders.map((order) => (
                    <OrderCard
                      key={order.id}
                      order={order}
                      onAdvance={(id) => advanceOrderStatus(id)}
                    />
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
