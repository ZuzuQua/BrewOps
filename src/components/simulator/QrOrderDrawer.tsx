'use client';

import React, { useMemo, useState } from 'react';
import {
  X,
  QrCode,
  Plus,
  Minus,
  ShoppingBag,
  Send,
  Search,
  MessageSquare,
  Sparkles,
} from 'lucide-react';
import { useBrewOps } from '@/context/BrewOpsContext';
import { CATEGORIES } from '@/data/seedData';
import { Category } from '@/types';

export function QrOrderDrawer() {
  const {
    isQrDrawerOpen,
    setIsQrDrawerOpen,
    tables,
    menuItems,
    addOrderFromSimulator,
  } = useBrewOps();

  const [selectedTableId, setSelectedTableId] = useState<string>('table-2');
  const [selectedCategory, setSelectedCategory] = useState<'Tümü' | Category>('Tümü');
  const [search, setSearch] = useState('');
  const [customerNote, setCustomerNote] = useState('');
  const [cart, setCart] = useState<Record<string, number>>({});

  const filteredMenu = useMemo(() => {
    const q = search.trim().toLowerCase();
    return menuItems.filter((item) => {
      const catOk = selectedCategory === 'Tümü' || item.category === selectedCategory;
      const searchOk = !q || item.name.toLowerCase().includes(q);
      return catOk && searchOk;
    });
  }, [menuItems, selectedCategory, search]);

  const cartEntries = useMemo(() => {
    return Object.entries(cart)
      .filter(([, qty]) => qty > 0)
      .map(([menuItemId, qty]) => {
        const item = menuItems.find((m) => m.id === menuItemId);
        return item ? { item, qty } : null;
      })
      .filter((x): x is { item: (typeof menuItems)[number]; qty: number } => x !== null);
  }, [cart, menuItems]);

  const cartCount = cartEntries.reduce((s, e) => s + e.qty, 0);
  const cartTotal = cartEntries.reduce((s, e) => s + e.item.price * e.qty, 0);

  if (!isQrDrawerOpen) return null;

  const updateCartQty = (menuItemId: string, delta: number, maxStock: number) => {
    setCart((prev) => {
      const current = prev[menuItemId] ?? 0;
      const next = Math.max(0, Math.min(maxStock, current + delta));
      if (next === 0) {
        const copy = { ...prev };
        delete copy[menuItemId];
        return copy;
      }
      return { ...prev, [menuItemId]: next };
    });
  };

  const handleSubmitOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (cartEntries.length === 0) return;

    const order = addOrderFromSimulator(
      selectedTableId,
      cartEntries.map((e) => ({ menuItemId: e.item.id, quantity: e.qty })),
      customerNote
    );

    if (order) {
      setCart({});
      setCustomerNote('');
      setIsQrDrawerOpen(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/75 backdrop-blur-sm">
      <div className="fixed inset-0" onClick={() => setIsQrDrawerOpen(false)} />

      <div className="relative z-10 flex h-full w-full max-w-lg flex-col border-l border-zinc-800 bg-zinc-950 shadow-2xl">
        {/* Drawer Header */}
        <div className="flex items-center justify-between border-b border-zinc-800 bg-zinc-900/80 px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/15 text-amber-400 ring-1 ring-amber-500/30">
              <QrCode className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-zinc-50">
                  QR Menü Sipariş Simülatörü
                </h3>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
                  <Sparkles className="h-2.5 w-2.5" />
                  Müşteri Görünümü
                </span>
              </div>
              <p className="text-xs text-zinc-400">
                Masadaki QR kodu okutan müşteri gibi sipariş gönderin
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setIsQrDrawerOpen(false)}
            className="rounded-xl p-2 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100 cursor-pointer"
            aria-label="Simülatörü kapat"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Table Picker + Menu Search */}
        <div className="border-b border-zinc-800/80 bg-zinc-900/40 p-4 space-y-3">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-zinc-300">
              1. Sipariş Verilen Masayı Seçin
            </label>
            <select
              value={selectedTableId}
              onChange={(e) => setSelectedTableId(e.target.value)}
              className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3.5 py-2.5 text-sm font-medium text-zinc-100 focus:border-amber-500 focus:outline-none"
            >
              {tables.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name} — {t.zone} (
                  {t.status === 'empty'
                    ? 'Boş'
                    : t.status === 'occupied'
                    ? 'Dolu'
                    : 'Ödeme Bekliyor'}
                  )
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {(['Tümü', ...CATEGORIES] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-amber-500 text-zinc-950'
                    : 'border border-zinc-800 bg-zinc-950 text-zinc-400 hover:text-zinc-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="QR menüde ürün ara..."
              className="w-full rounded-xl border border-zinc-800 bg-zinc-950 py-2 pl-9 pr-3 text-xs text-zinc-100 placeholder:text-zinc-500 focus:border-amber-500/60 focus:outline-none"
            />
          </div>
        </div>

        {/* Scrollable Product Catalog */}
        <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
          {filteredMenu.map((item) => {
            const qty = cart[item.id] ?? 0;
            const isOut = !item.isAvailable || item.stock <= 0;

            return (
              <div
                key={item.id}
                className={`flex items-center justify-between gap-3 rounded-xl border p-3 transition ${
                  isOut
                    ? 'border-zinc-800/60 bg-zinc-900/30 opacity-55'
                    : qty > 0
                    ? 'border-amber-500/40 bg-amber-500/[0.06]'
                    : 'border-zinc-800/90 bg-zinc-900/70'
                }`}
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p className="truncate text-sm font-semibold text-zinc-100">
                      {item.name}
                    </p>
                    {isOut ? (
                      <span className="rounded bg-rose-500/20 px-1.5 py-0.5 text-[10px] font-semibold text-rose-300">
                        Tükendi
                      </span>
                    ) : item.stock < 5 ? (
                      <span className="rounded bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-semibold text-amber-300 font-mono-num">
                        Son {item.stock}
                      </span>
                    ) : null}
                  </div>
                  <p className="mt-0.5 truncate text-xs text-zinc-400">
                    {item.description || item.category}
                  </p>
                  <p className="mt-1 text-xs font-bold text-amber-400 font-mono-num">
                    {item.price.toLocaleString('tr-TR')} ₺
                  </p>
                </div>

                {/* Add / Stepper */}
                <div className="shrink-0">
                  {isOut ? (
                    <span className="rounded-lg border border-zinc-800 px-2.5 py-1.5 text-[11px] font-medium text-zinc-500">
                      Stok Yok
                    </span>
                  ) : qty === 0 ? (
                    <button
                      type="button"
                      onClick={() => updateCartQty(item.id, 1, item.stock)}
                      className="inline-flex items-center gap-1 rounded-xl border border-zinc-700 bg-zinc-800 px-3 py-1.5 text-xs font-semibold text-zinc-100 transition hover:border-amber-500/50 hover:bg-amber-500 hover:text-zinc-950 cursor-pointer"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>Ekle</span>
                    </button>
                  ) : (
                    <div className="flex items-center gap-1.5 rounded-xl border border-amber-500/40 bg-zinc-950 p-1">
                      <button
                        type="button"
                        onClick={() => updateCartQty(item.id, -1, item.stock)}
                        className="flex h-6 w-6 items-center justify-center rounded-lg bg-zinc-800 text-zinc-200 hover:bg-zinc-700 cursor-pointer"
                        aria-label="Azalt"
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="min-w-6 text-center text-xs font-bold text-amber-300 font-mono-num">
                        {qty}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateCartQty(item.id, 1, item.stock)}
                        disabled={qty >= item.stock}
                        className="flex h-6 w-6 items-center justify-center rounded-lg bg-amber-500 text-zinc-950 hover:bg-amber-400 disabled:opacity-40 cursor-pointer"
                        aria-label="Artır"
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Cart & Note Footer */}
        <form
          onSubmit={handleSubmitOrder}
          className="border-t border-zinc-800 bg-zinc-900/90 p-4 space-y-3"
        >
          <div className="relative">
            <MessageSquare className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-zinc-500" />
            <input
              type="text"
              value={customerNote}
              onChange={(e) => setCustomerNote(e.target.value)}
              placeholder="Müşteri notu (Örn: Yulaf sütü ile, sıcak olsun...)"
              className="w-full rounded-xl border border-zinc-700 bg-zinc-950 py-2 pl-9 pr-3 text-xs text-zinc-100 placeholder:text-zinc-500 focus:border-amber-500 focus:outline-none"
            />
          </div>

          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-2 text-zinc-300">
              <ShoppingBag className="h-4 w-4 text-amber-400" />
              <span>Sepet ({cartCount} ürün)</span>
            </div>
            <span className="text-lg font-bold text-zinc-50 font-mono-num">
              {cartTotal.toLocaleString('tr-TR')} ₺
            </span>
          </div>

          <button
            type="submit"
            disabled={cartEntries.length === 0}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 px-4 py-3 text-sm font-bold text-zinc-950 shadow-lg shadow-amber-500/20 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
          >
            <Send className="h-4 w-4" />
            <span>QR Siparişi Gönder</span>
          </button>
        </form>
      </div>
    </div>
  );
}
