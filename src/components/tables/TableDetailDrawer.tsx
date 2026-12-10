'use client';

import React from 'react';
import {
  X,
  Receipt,
  CreditCard,
  Clock,
  Users,
  QrCode,
  CheckCircle2,
} from 'lucide-react';
import { CafeTable, Order, OrderStatus } from '@/types';

interface TableDetailDrawerProps {
  table: CafeTable | null;
  unpaidOrders: Order[];
  onClose: () => void;
  onMarkPaymentPending: (tableId: string) => void;
  onCloseCheck: (tableId: string) => void;
  onSimulateOrderForTable: (tableId: string) => void;
}

const STATUS_BADGE: Record<OrderStatus, { label: string; cls: string }> = {
  new: { label: 'Yeni', cls: 'bg-rose-500/15 text-rose-300 border-rose-500/30' },
  preparing: {
    label: 'Hazırlanıyor',
    cls: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  },
  ready: {
    label: 'Servise Hazır',
    cls: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  },
  completed: {
    label: 'Teslim Edildi',
    cls: 'bg-zinc-800 text-zinc-300 border-zinc-700',
  },
};

export function TableDetailDrawer({
  table,
  unpaidOrders,
  onClose,
  onMarkPaymentPending,
  onCloseCheck,
  onSimulateOrderForTable,
}: TableDetailDrawerProps) {
  if (!table) return null;

  const grandTotal = unpaidOrders.reduce((s, o) => s + o.totalAmount, 0);

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-sm">
      <div className="fixed inset-0" onClick={onClose} />
      <div className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-zinc-800 bg-zinc-950 shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-zinc-800 px-5 py-4">
          <div>
            <div className="flex items-center gap-2.5">
              <h3 className="text-lg font-bold text-zinc-50">{table.name}</h3>
              <span
                className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                  table.status === 'empty'
                    ? 'bg-zinc-800 text-zinc-400'
                    : table.status === 'payment_pending'
                    ? 'bg-amber-500/20 text-amber-300 ring-1 ring-amber-500/30'
                    : 'bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-500/30'
                }`}
              >
                {table.status === 'empty'
                  ? 'Boş'
                  : table.status === 'payment_pending'
                  ? 'Ödeme Bekliyor'
                  : 'Dolu'}
              </span>
            </div>
            <div className="mt-1 flex items-center gap-3 text-xs text-zinc-400">
              <span>{table.zone}</span>
              <span>•</span>
              <span className="inline-flex items-center gap-1">
                <Users className="h-3.5 w-3.5" />
                {table.capacity} Kişilik
              </span>
              {table.openedAt && (
                <>
                  <span>•</span>
                  <span className="inline-flex items-center gap-1 font-mono-num">
                    <Clock className="h-3.5 w-3.5" />
                    {new Date(table.openedAt).toLocaleTimeString('tr-TR', {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                </>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-2 text-zinc-400 hover:bg-zinc-900 hover:text-zinc-100 cursor-pointer"
            aria-label="Paneli kapat"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body: Open Adisyon Orders */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm font-semibold text-zinc-200">
              <Receipt className="h-4 w-4 text-amber-400" />
              <span>Açık Adisyon Detayı</span>
            </div>
            <span className="text-xs text-zinc-400 font-mono-num">
              {unpaidOrders.length} sipariş
            </span>
          </div>

          {unpaidOrders.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-zinc-800 bg-zinc-900/40 p-8 text-center">
              <CheckCircle2 className="h-8 w-8 text-zinc-600" />
              <p className="mt-3 text-sm font-semibold text-zinc-300">
                Bu masada açık adisyon yok
              </p>
              <p className="mt-1 text-xs text-zinc-500">
                QR Menü simülatörü ile bu masa için hızlıca sipariş oluşturabilirsiniz.
              </p>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onSimulateOrderForTable(table.id);
                }}
                className="mt-4 inline-flex items-center gap-2 rounded-xl bg-amber-500 px-3.5 py-2 text-xs font-bold text-zinc-950 hover:bg-amber-400 cursor-pointer"
              >
                <QrCode className="h-4 w-4" />
                <span>Bu Masaya Sipariş Ekle</span>
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {unpaidOrders.map((order) => {
                const st = STATUS_BADGE[order.status];
                return (
                  <div
                    key={order.id}
                    className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-3.5"
                  >
                    <div className="flex items-center justify-between border-b border-zinc-800/80 pb-2">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-zinc-200 font-mono-num">
                          {order.orderNumber}
                        </span>
                        <span className="text-[11px] text-zinc-500 font-mono-num">
                          {new Date(order.createdAt).toLocaleTimeString('tr-TR', {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                      </div>
                      <span
                        className={`rounded-md border px-2 py-0.5 text-[11px] font-semibold ${st.cls}`}
                      >
                        {st.label}
                      </span>
                    </div>

                    <ul className="mt-2.5 space-y-1.5">
                      {order.items.map((item, i) => (
                        <li
                          key={`${order.id}-${i}`}
                          className="flex items-center justify-between text-xs"
                        >
                          <span className="text-zinc-300">
                            <span className="font-bold text-amber-400 font-mono-num">
                              {item.quantity}x{' '}
                            </span>
                            {item.name}
                          </span>
                          <span className="text-zinc-400 font-mono-num">
                            {(item.unitPrice * item.quantity).toLocaleString('tr-TR')} ₺
                          </span>
                        </li>
                      ))}
                    </ul>

                    <div className="mt-2.5 flex justify-end border-t border-zinc-800/60 pt-2 text-xs font-bold text-zinc-100 font-mono-num">
                      Ara Toplam: {order.totalAmount.toLocaleString('tr-TR')} ₺
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer Actions */}
        {(table.status !== 'empty' || unpaidOrders.length > 0) && (
          <div className="border-t border-zinc-800 bg-zinc-900/90 p-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-zinc-400">Toplam Adisyon Tutarı</span>
              <span className="text-2xl font-bold text-zinc-50 font-mono-num">
                {grandTotal.toLocaleString('tr-TR')} ₺
              </span>
            </div>

            <div className="grid gap-2.5">
              {table.status === 'occupied' && (
                <button
                  type="button"
                  onClick={() => onMarkPaymentPending(table.id)}
                  className="w-full rounded-xl border border-amber-500/40 bg-amber-500/15 px-4 py-2.5 text-xs font-bold text-amber-300 transition hover:bg-amber-500/25 cursor-pointer"
                >
                  Ödeme Bekliyor Olarak İşaretle
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  onCloseCheck(table.id);
                  onClose();
                }}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-3 text-sm font-bold text-zinc-950 shadow-lg shadow-emerald-500/20 transition hover:bg-emerald-400 cursor-pointer"
              >
                <CreditCard className="h-4 w-4" />
                <span>Hesabı Kapat / Ödeme Al</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
