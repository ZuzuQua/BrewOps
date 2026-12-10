'use client';

import React, { useEffect, useState } from 'react';
import { X, AlertTriangle } from 'lucide-react';
import { CATEGORIES } from '@/data/seedData';
import { Category, MenuItem } from '@/types';

interface ProductFormModalProps {
  isOpen: boolean;
  editingItem: MenuItem | null;
  onClose: () => void;
  onSave: (data: {
    name: string;
    category: Category;
    price: number;
    stock: number;
    unit: string;
    description: string;
  }) => void;
}

export function ProductFormModal({
  isOpen,
  editingItem,
  onClose,
  onSave,
}: ProductFormModalProps) {
  const [name, setName] = useState('');
  const [category, setCategory] = useState<Category>('Kahveler');
  const [price, setPrice] = useState('140');
  const [stock, setStock] = useState('15');
  const [unit, setUnit] = useState('Fincan');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    if (editingItem) {
      setName(editingItem.name);
      setCategory(editingItem.category);
      setPrice(String(editingItem.price));
      setStock(String(editingItem.stock));
      setUnit(editingItem.unit);
      setDescription(editingItem.description);
    } else {
      setName('');
      setCategory('Kahveler');
      setPrice('140');
      setStock('15');
      setUnit('Fincan');
      setDescription('');
    }
    setError('');
  }, [isOpen, editingItem]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const parsedPrice = Number(price);
    const parsedStock = Number(stock);

    if (!trimmedName) {
      setError('Lütfen ürün adını girin.');
      return;
    }
    if (Number.isNaN(parsedPrice) || parsedPrice <= 0) {
      setError('Geçerli bir satış fiyatı (0 dan büyük) girin.');
      return;
    }
    if (Number.isNaN(parsedStock) || parsedStock < 0) {
      setError('Stok miktarı 0 veya pozitif bir sayı olmalıdır.');
      return;
    }

    onSave({
      name: trimmedName,
      category,
      price: Math.round(parsedPrice),
      stock: Math.floor(parsedStock),
      unit: unit.trim() || 'Adet',
      description: description.trim(),
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <div className="w-full max-w-lg rounded-2xl border border-zinc-800 bg-zinc-900 shadow-2xl">
        <div className="flex items-center justify-between border-b border-zinc-800 px-5 py-4">
          <h3 className="text-base font-bold text-zinc-100">
            {editingItem ? 'Ürünü Düzenle' : 'Yeni Ürün Ekle'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100"
            aria-label="Kapat"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-5">
          {error && (
            <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">
              {error}
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-xs font-medium text-zinc-300">
              Ürün Adı
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Örn: Oat Milk Latte"
              className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3.5 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-600 focus:border-amber-500 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-zinc-300">
                Kategori
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as Category)}
                className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2.5 text-sm text-zinc-100 focus:border-amber-500 focus:outline-none"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-zinc-300">
                Birim
              </label>
              <select
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3 py-2.5 text-sm text-zinc-100 focus:border-amber-500 focus:outline-none"
              >
                <option value="Fincan">Fincan</option>
                <option value="Bardak">Bardak</option>
                <option value="Porsiyon">Porsiyon</option>
                <option value="Adet">Adet</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-zinc-300">
                Satış Fiyatı (₺)
              </label>
              <input
                type="number"
                min="1"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3.5 py-2.5 text-sm text-zinc-100 font-mono-num focus:border-amber-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-zinc-300">
                Stok Adedi
              </label>
              <input
                type="number"
                min="0"
                value={stock}
                onChange={(e) => setStock(e.target.value)}
                className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3.5 py-2.5 text-sm text-zinc-100 font-mono-num focus:border-amber-500 focus:outline-none"
              />
            </div>
          </div>

          {Number(stock) === 0 && (
            <p className="text-xs text-rose-400">
              Not: Stok 0 girildiğinde ürün otomatik olarak &quot;Tükendi (Pasif)&quot; durumuna geçer.
            </p>
          )}
          {Number(stock) > 0 && Number(stock) < 5 && (
            <p className="text-xs text-amber-400">
              Not: Stok 5&apos;in altında olduğu için &quot;Kritik Stok&quot; uyarısı gösterilecektir.
            </p>
          )}

          <div>
            <label className="mb-1.5 block text-xs font-medium text-zinc-300">
              Kısa Açıklama
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="QR menüde müşterilere görünecek içerik notu..."
              className="w-full rounded-xl border border-zinc-700 bg-zinc-950 px-3.5 py-2 text-sm text-zinc-100 placeholder:text-zinc-600 focus:border-amber-500 focus:outline-none"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 border-t border-zinc-800 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-zinc-700 bg-zinc-800 px-4 py-2 text-xs font-semibold text-zinc-300 hover:bg-zinc-700 cursor-pointer"
            >
              İptal
            </button>
            <button
              type="submit"
              className="rounded-xl bg-amber-500 px-4 py-2 text-xs font-bold text-zinc-950 hover:bg-amber-400 cursor-pointer"
            >
              {editingItem ? 'Değişiklikleri Kaydet' : 'Ürünü Ekle'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

interface DeleteProductModalProps {
  item: MenuItem | null;
  onCancel: () => void;
  onConfirm: (id: string) => void;
}

export function DeleteProductModal({
  item,
  onCancel,
  onConfirm,
}: DeleteProductModalProps) {
  if (!item) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-2xl border border-zinc-800 bg-zinc-900 p-5 shadow-2xl">
        <div className="flex items-start gap-3.5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-500/15 text-rose-400 ring-1 ring-rose-500/30">
            <AlertTriangle className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-zinc-100">Ürünü Sil</h3>
            <p className="mt-1 text-xs leading-relaxed text-zinc-400">
              <span className="font-semibold text-zinc-200">{item.name}</span> ürününü
              menüden ve stok takibinden kalıcı olarak silmek istediğinize emin misiniz?
            </p>
          </div>
        </div>

        <div className="mt-5 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-xl border border-zinc-700 bg-zinc-800 px-4 py-2 text-xs font-semibold text-zinc-300 hover:bg-zinc-700 cursor-pointer"
          >
            Vazgeç
          </button>
          <button
            type="button"
            onClick={() => {
              onConfirm(item.id);
              onCancel();
            }}
            className="rounded-xl bg-rose-500 px-4 py-2 text-xs font-bold text-white hover:bg-rose-400 cursor-pointer"
          >
            Evet, Ürünü Sil
          </button>
        </div>
      </div>
    </div>
  );
}
