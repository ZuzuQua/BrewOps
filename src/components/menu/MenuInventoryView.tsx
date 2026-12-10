'use client';

import React, { useMemo, useState } from 'react';
import {
  Plus,
  Search,
  Edit3,
  Trash2,
  AlertTriangle,
  XCircle,
  CheckCircle2,
  ArrowUpDown,
  Minus,
} from 'lucide-react';
import { useBrewOps } from '@/context/BrewOpsContext';
import { CATEGORIES } from '@/data/seedData';
import { Category, MenuItem } from '@/types';
import {
  DeleteProductModal,
  ProductFormModal,
} from '@/components/menu/ProductModal';

type SortOption = 'stock-asc' | 'stock-desc' | 'price-asc' | 'price-desc' | 'name-asc';

export function MenuInventoryView() {
  const { menuItems, addMenuItem, updateMenuItem, deleteMenuItem } = useBrewOps();

  const [selectedCategory, setSelectedCategory] = useState<'Tümü' | Category>('Tümü');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('stock-asc');

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);
  const [deletingItem, setDeletingItem] = useState<MenuItem | null>(null);

  const criticalCount = menuItems.filter((m) => m.stock > 0 && m.stock < 5).length;
  const outCount = menuItems.filter((m) => m.stock === 0).length;

  const filteredAndSorted = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return menuItems
      .filter((item) => {
        const matchesCat =
          selectedCategory === 'Tümü' || item.category === selectedCategory;
        const matchesSearch =
          !q ||
          item.name.toLowerCase().includes(q) ||
          item.description.toLowerCase().includes(q);
        return matchesCat && matchesSearch;
      })
      .sort((a, b) => {
        switch (sortBy) {
          case 'stock-asc':
            return a.stock - b.stock;
          case 'stock-desc':
            return b.stock - a.stock;
          case 'price-asc':
            return a.price - b.price;
          case 'price-desc':
            return b.price - a.price;
          case 'name-asc':
            return a.name.localeCompare(b.name, 'tr');
        }
      });
  }, [menuItems, selectedCategory, searchQuery, sortBy]);

  const handleOpenCreate = () => {
    setEditingItem(null);
    setIsFormOpen(true);
  };

  const handleOpenEdit = (item: MenuItem) => {
    setEditingItem(item);
    setIsFormOpen(true);
  };

  return (
    <div className="space-y-5">
      {/* Top Status & Add Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-zinc-800/90 bg-zinc-900/75 p-4">
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-1.5 text-xs">
            <span className="text-zinc-400">Toplam Ürün: </span>
            <span className="font-bold text-zinc-100 font-mono-num">
              {menuItems.length}
            </span>
          </div>
          <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-1.5 text-xs text-amber-300">
            Kritik Stok (&lt;5):{' '}
            <span className="font-bold font-mono-num">{criticalCount}</span>
          </div>
          <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-1.5 text-xs text-rose-300">
            Tükendi (Pasif):{' '}
            <span className="font-bold font-mono-num">{outCount}</span>
          </div>
        </div>

        <button
          type="button"
          onClick={handleOpenCreate}
          className="inline-flex items-center gap-2 rounded-xl bg-amber-500 px-4 py-2.5 text-xs font-bold text-zinc-950 shadow-lg shadow-amber-500/15 transition hover:bg-amber-400 cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          <span>Yeni Ürün Ekle</span>
        </button>
      </div>

      {/* Filters, Search & Sort */}
      <div className="flex flex-col gap-3 rounded-2xl border border-zinc-800/90 bg-zinc-900/60 p-4 lg:flex-row lg:items-center lg:justify-between">
        {/* Category Pills */}
        <div className="flex flex-wrap items-center gap-1.5">
          {(['Tümü', ...CATEGORIES] as const).map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                  active
                    ? 'bg-zinc-100 text-zinc-950'
                    : 'bg-zinc-950 text-zinc-400 border border-zinc-800 hover:text-zinc-100'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* Search & Sort */}
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative flex-1 sm:w-64 sm:flex-none">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Ürün adına göre ara..."
              className="w-full rounded-xl border border-zinc-800 bg-zinc-950 py-2 pl-9 pr-3 text-xs text-zinc-100 placeholder:text-zinc-500 focus:border-amber-500/60 focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-1.5 rounded-xl border border-zinc-800 bg-zinc-950 px-2.5 py-1.5">
            <ArrowUpDown className="h-3.5 w-3.5 text-zinc-500" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="bg-transparent text-xs font-medium text-zinc-200 focus:outline-none"
              aria-label="Sıralama"
            >
              <option value="stock-asc" className="bg-zinc-900">
                Stok: Kritik Önce
              </option>
              <option value="stock-desc" className="bg-zinc-900">
                Stok: En Yüksek
              </option>
              <option value="price-asc" className="bg-zinc-900">
                Fiyat: Artan
              </option>
              <option value="price-desc" className="bg-zinc-900">
                Fiyat: Azalan
              </option>
              <option value="name-asc" className="bg-zinc-900">
                İsim: A-Z
              </option>
            </select>
          </div>
        </div>
      </div>

      {/* Product Inventory Table */}
      <div className="overflow-hidden rounded-2xl border border-zinc-800/90 bg-zinc-900/75 shadow-lg shadow-black/20">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-zinc-800 bg-zinc-950/70 text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
              <tr>
                <th className="px-5 py-3.5">Ürün</th>
                <th className="px-4 py-3.5">Kategori</th>
                <th className="px-4 py-3.5">Satış Fiyatı</th>
                <th className="px-4 py-3.5">Stok Miktarı</th>
                <th className="px-4 py-3.5">Durum</th>
                <th className="px-5 py-3.5 text-right">İşlemler</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/70">
              {filteredAndSorted.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-5 py-12 text-center text-xs text-zinc-500"
                  >
                    Arama veya filtre kriterlerine uygun ürün bulunamadı.
                  </td>
                </tr>
              ) : (
                filteredAndSorted.map((item) => {
                  const isOut = item.stock === 0 || !item.isAvailable;
                  const isCritical = item.stock > 0 && item.stock < 5;

                  return (
                    <tr
                      key={item.id}
                      className={`transition hover:bg-zinc-800/35 ${
                        isOut ? 'opacity-75 bg-rose-950/10' : ''
                      }`}
                    >
                      <td className="px-5 py-3.5">
                        <p className="font-semibold text-zinc-100">{item.name}</p>
                        {item.description && (
                          <p className="mt-0.5 max-w-xs truncate text-xs text-zinc-500">
                            {item.description}
                          </p>
                        )}
                      </td>

                      <td className="px-4 py-3.5">
                        <span className="rounded-lg border border-zinc-800 bg-zinc-950 px-2.5 py-1 text-xs text-zinc-300">
                          {item.category}
                        </span>
                      </td>

                      <td className="px-4 py-3.5 font-mono-num font-semibold text-zinc-100">
                        {item.price.toLocaleString('tr-TR')} ₺
                      </td>

                      <td className="px-4 py-3.5">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              updateMenuItem(item.id, {
                                stock: Math.max(0, item.stock - 1),
                              })
                            }
                            disabled={item.stock === 0}
                            className="flex h-6 w-6 items-center justify-center rounded-md border border-zinc-700 bg-zinc-950 text-zinc-300 hover:bg-zinc-800 disabled:opacity-40 cursor-pointer"
                            title="Stok Azalt"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="min-w-[4.5rem] text-center text-xs font-bold font-mono-num text-zinc-100">
                            {item.stock} {item.unit}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              updateMenuItem(item.id, { stock: item.stock + 1 })
                            }
                            className="flex h-6 w-6 items-center justify-center rounded-md border border-zinc-700 bg-zinc-950 text-zinc-300 hover:bg-zinc-800 cursor-pointer"
                            title="Stok Artır"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>
                      </td>

                      <td className="px-4 py-3.5">
                        {isOut ? (
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-500/35 bg-rose-500/15 px-2.5 py-1 text-xs font-semibold text-rose-300">
                            <XCircle className="h-3.5 w-3.5" />
                            Tükendi (Pasif)
                          </span>
                        ) : isCritical ? (
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/35 bg-amber-500/15 px-2.5 py-1 text-xs font-semibold text-amber-300">
                            <AlertTriangle className="h-3.5 w-3.5" />
                            Kritik Stok
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/35 bg-emerald-500/15 px-2.5 py-1 text-xs font-semibold text-emerald-300">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Satışta
                          </span>
                        )}
                      </td>

                      <td className="px-5 py-3.5 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleOpenEdit(item)}
                            className="rounded-lg border border-zinc-800 bg-zinc-950 p-2 text-zinc-300 transition hover:border-amber-500/40 hover:text-amber-300 cursor-pointer"
                            title="Fiyat & Stok Düzenle"
                          >
                            <Edit3 className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeletingItem(item)}
                            className="rounded-lg border border-zinc-800 bg-zinc-950 p-2 text-zinc-400 transition hover:border-rose-500/40 hover:text-rose-400 cursor-pointer"
                            title="Ürünü Sil"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      <ProductFormModal
        isOpen={isFormOpen}
        editingItem={editingItem}
        onClose={() => setIsFormOpen(false)}
        onSave={(data) => {
          if (editingItem) {
            updateMenuItem(editingItem.id, data);
          } else {
            addMenuItem(data);
          }
        }}
      />

      <DeleteProductModal
        item={deletingItem}
        onCancel={() => setDeletingItem(null)}
        onConfirm={(id) => deleteMenuItem(id)}
      />
    </div>
  );
}
