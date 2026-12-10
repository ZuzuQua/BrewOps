'use client';

import React, { useMemo, useState } from 'react';
import { Users, Receipt, Clock } from 'lucide-react';
import { useBrewOps } from '@/context/BrewOpsContext';
import { TableDetailDrawer } from '@/components/tables/TableDetailDrawer';
import { CafeTable, TableZone } from '@/types';

export function TablesView() {
  const {
    tables,
    orders,
    setTableStatus,
    closeTableCheck,
    setIsQrDrawerOpen,
  } = useBrewOps();

  const [selectedZone, setSelectedZone] = useState<'Tümü' | TableZone>('Tümü');
  const [selectedTableId, setSelectedTableId] = useState<string | null>(null);

  const selectedTable: CafeTable | null = useMemo(
    () => tables.find((t) => t.id === selectedTableId) ?? null,
    [tables, selectedTableId]
  );

  const emptyCount = tables.filter((t) => t.status === 'empty').length;
  const occupiedCount = tables.filter((t) => t.status === 'occupied').length;
  const pendingCount = tables.filter((t) => t.status === 'payment_pending').length;

  const visibleTables = useMemo(
    () =>
      tables.filter(
        (t) => selectedZone === 'Tümü' || t.zone === selectedZone
      ),
    [tables, selectedZone]
  );

  const getUnpaidOrdersForTable = (tableId: string) =>
    orders.filter((o) => o.tableId === tableId && !o.isPaid);

  return (
    <div className="space-y-5">
      {/* Legend & Zone Filter Bar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-zinc-800/90 bg-zinc-900/75 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          {(['Tümü', 'Salon', 'Pencere Kenarı', 'Teras'] as const).map((zone) => (
            <button
              key={zone}
              type="button"
              onClick={() => setSelectedZone(zone)}
              className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                selectedZone === zone
                  ? 'bg-zinc-100 text-zinc-950'
                  : 'border border-zinc-800 bg-zinc-950 text-zinc-400 hover:text-zinc-100'
              }`}
            >
              {zone}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3 text-xs">
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-950 px-2.5 py-1 text-zinc-300">
            <span className="h-2.5 w-2.5 rounded-full bg-zinc-500" />
            Boş ({emptyCount})
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-emerald-300">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
            Dolu ({occupiedCount})
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-amber-500/30 bg-amber-500/10 px-2.5 py-1 text-amber-300">
            <span className="h-2.5 w-2.5 rounded-full bg-amber-400 animate-pulse" />
            Ödeme Bekliyor ({pendingCount})
          </span>
        </div>
      </div>

      {/* 12-Table Visual Floor Plan Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {visibleTables.map((table) => {
          const unpaid = getUnpaidOrdersForTable(table.id);
          const openTotal = unpaid.reduce((sum, o) => sum + o.totalAmount, 0);

          const cardTheme =
            table.status === 'payment_pending'
              ? 'border-amber-500/50 bg-amber-500/[0.06] hover:border-amber-400'
              : table.status === 'occupied'
              ? 'border-emerald-500/45 bg-emerald-500/[0.06] hover:border-emerald-400'
              : 'border-zinc-800 bg-zinc-900/60 hover:border-zinc-700';

          const statusBadge =
            table.status === 'payment_pending'
              ? {
                  label: 'Ödeme Bekliyor',
                  cls: 'bg-amber-500/20 text-amber-300 ring-1 ring-amber-500/30',
                }
              : table.status === 'occupied'
              ? {
                  label: 'Dolu',
                  cls: 'bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-500/30',
                }
              : {
                  label: 'Boş',
                  cls: 'bg-zinc-800 text-zinc-400',
                };

          return (
            <button
              key={table.id}
              type="button"
              onClick={() => setSelectedTableId(table.id)}
              className={`group flex flex-col justify-between rounded-2xl border p-5 text-left transition-all hover:-translate-y-0.5 shadow-lg shadow-black/20 cursor-pointer ${cardTheme}`}
            >
              <div className="flex items-start justify-between gap-2 w-full">
                <div>
                  <span className="text-[11px] font-medium uppercase tracking-wider text-zinc-400">
                    {table.zone}
                  </span>
                  <h3 className="mt-0.5 text-lg font-bold text-zinc-50">
                    {table.name}
                  </h3>
                </div>
                <span
                  className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${statusBadge.cls}`}
                >
                  {statusBadge.label}
                </span>
              </div>

              <div className="mt-5 flex items-end justify-between border-t border-zinc-800/80 pt-3.5 w-full">
                <div className="space-y-1 text-xs text-zinc-400">
                  <div className="flex items-center gap-1.5">
                    <Users className="h-3.5 w-3.5 text-zinc-500" />
                    <span>{table.capacity} Kişilik</span>
                  </div>
                  {table.openedAt ? (
                    <div className="flex items-center gap-1.5 font-mono-num">
                      <Clock className="h-3.5 w-3.5 text-zinc-500" />
                      <span>
                        {new Date(table.openedAt).toLocaleTimeString('tr-TR', {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </div>
                  ) : (
                    <div className="text-[11px] text-zinc-500">Müsait</div>
                  )}
                </div>

                <div className="text-right">
                  {openTotal > 0 ? (
                    <>
                      <span className="inline-flex items-center gap-1 text-[11px] text-zinc-400">
                        <Receipt className="h-3 w-3" />
                        {unpaid.length} Adisyon
                      </span>
                      <p className="text-lg font-bold text-zinc-50 font-mono-num">
                        {openTotal.toLocaleString('tr-TR')} ₺
                      </p>
                    </>
                  ) : (
                    <span className="text-xs font-medium text-zinc-500 group-hover:text-zinc-300">
                      Detay →
                    </span>
                  )}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      <TableDetailDrawer
        table={selectedTable}
        unpaidOrders={selectedTable ? getUnpaidOrdersForTable(selectedTable.id) : []}
        onClose={() => setSelectedTableId(null)}
        onMarkPaymentPending={(id) => setTableStatus(id, 'payment_pending')}
        onCloseCheck={(id) => closeTableCheck(id)}
        onSimulateOrderForTable={() => setIsQrDrawerOpen(true)}
      />
    </div>
  );
}
