'use client';

import React from 'react';
import {
  ShieldCheck,
  ChefHat,
  ArrowRight,
  BarChart3,
  PackageCheck,
  QrCode,
  LayoutGrid,
  Sparkles,
} from 'lucide-react';
import { BrandLogo } from '@/components/common/BrandLogo';
import { useBrewOps } from '@/context/BrewOpsContext';

export function LoginScreen() {
  const { login } = useBrewOps();

  return (
    <div className="relative flex min-h-screen flex-col justify-center overflow-hidden bg-zinc-950 px-4 py-12 text-zinc-100 sm:px-6 lg:px-8">
      {/* Subtle enterprise grid & ambient glow */}
      <div
        className="pointer-events-none absolute inset-0 opacity-20"
        style={{
          backgroundImage:
            'radial-gradient(circle at 1px 1px, rgba(161, 161, 170, 0.25) 1px, transparent 0)',
          backgroundSize: '28px 28px',
        }}
      />
      <div className="pointer-events-none absolute -top-40 left-1/2 h-96 w-[620px] -translate-x-1/2 rounded-full bg-amber-500/10 blur-[120px]" />
      <div className="pointer-events-none absolute -bottom-40 right-1/4 h-80 w-96 rounded-full bg-emerald-500/10 blur-[120px]" />

      <div className="relative mx-auto w-full max-w-4xl">
        {/* Top brand bar */}
        <div className="mb-8 flex flex-col items-center text-center">
          <BrandLogo size="lg" />
          <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-zinc-800 bg-zinc-900/80 px-3.5 py-1.5 text-xs font-medium text-zinc-300 backdrop-blur">
            <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
            QR Menü &amp; POS Arka Mutfak Senkronizasyonu Aktif
          </div>
          <h1 className="mt-4 text-3xl font-bold tracking-tight text-zinc-50 sm:text-4xl">
            BrewOps Operasyon Merkezi
          </h1>
          <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-zinc-400 sm:text-base">
            Kafe ve restoran operasyonlarınızı, canlı QR sipariş akışını, 12 masalık salon düzenini
            ve gerçek zamanlı stok düşüşünü tek panelden yönetin.
          </p>
        </div>

        {/* One-Click Demo Role Cards */}
        <div className="grid gap-5 md:grid-cols-2">
          {/* Admin Card */}
          <div className="group relative flex flex-col justify-between rounded-2xl border border-zinc-800 bg-zinc-900/75 p-6 shadow-2xl shadow-black/40 backdrop-blur-xl transition-all hover:border-amber-500/50 hover:bg-zinc-900">
            <div>
              <div className="flex items-center justify-between">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-500/15 text-amber-400 ring-1 ring-amber-500/30">
                  <ShieldCheck className="h-6 w-6" />
                </div>
                <span className="rounded-full bg-amber-500/10 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-amber-400 ring-1 ring-amber-500/25">
                  Tam Yetki
                </span>
              </div>

              <h2 className="mt-5 text-xl font-bold text-zinc-50">
                Yönetici (Admin)
              </h2>
              <p className="mt-1.5 text-sm text-zinc-400">
                İşletme sahibi ve mağaza müdürü görünümü. Tüm analitik, fiyatlandırma ve stok
                işlemlerine tam erişim sağlar.
              </p>

              <ul className="mt-5 space-y-2.5 text-xs text-zinc-300">
                <li className="flex items-center gap-2.5">
                  <BarChart3 className="h-4 w-4 text-amber-400 shrink-0" />
                  <span>Günlük ciro, saatlik yoğunluk &amp; en çok satanlar analitiği</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <PackageCheck className="h-4 w-4 text-amber-400 shrink-0" />
                  <span>Menü &amp; stok tam CRUD (ekleme, fiyat/stok düzenleme, silme)</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <QrCode className="h-4 w-4 text-amber-400 shrink-0" />
                  <span>Canlı sipariş panosu, masa adisyonları ve QR sipariş simülatörü</span>
                </li>
              </ul>
            </div>

            <button
              type="button"
              onClick={() => login('admin')}
              className="mt-7 flex w-full items-center justify-center gap-2 rounded-xl bg-amber-500 px-4 py-3 text-sm font-semibold text-zinc-950 shadow-lg shadow-amber-500/20 transition hover:bg-amber-400 active:scale-[0.99] cursor-pointer"
            >
              <span>Yönetici (Admin) Olarak Gir</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </button>
          </div>

          {/* Kitchen / Staff Card */}
          <div className="group relative flex flex-col justify-between rounded-2xl border border-zinc-800 bg-zinc-900/75 p-6 shadow-2xl shadow-black/40 backdrop-blur-xl transition-all hover:border-emerald-500/50 hover:bg-zinc-900">
            <div>
              <div className="flex items-center justify-between">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400 ring-1 ring-emerald-500/30">
                  <ChefHat className="h-6 w-6" />
                </div>
                <span className="rounded-full bg-emerald-500/10 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-emerald-400 ring-1 ring-emerald-500/25">
                  Operasyon Odaklı
                </span>
              </div>

              <h2 className="mt-5 text-xl font-bold text-zinc-50">
                Mutfak / Personel
              </h2>
              <p className="mt-1.5 text-sm text-zinc-400">
                Barista, mutfak şefi ve servis ekibi görünümü. Sipariş hazırlık akışına ve masa
                adisyonlarına odaklanır.
              </p>

              <ul className="mt-5 space-y-2.5 text-xs text-zinc-300">
                <li className="flex items-center gap-2.5">
                  <Sparkles className="h-4 w-4 text-emerald-400 shrink-0" />
                  <span>Canlı Sipariş Panosu (Yeni → Hazırlanıyor → Hazır → Tamamlandı)</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <LayoutGrid className="h-4 w-4 text-emerald-400 shrink-0" />
                  <span>12 masalık salon düzeni, açık adisyon ve ödeme alma</span>
                </li>
                <li className="flex items-center gap-2.5 text-zinc-500">
                  <ShieldCheck className="h-4 w-4 text-zinc-600 shrink-0" />
                  <span>Finansal raporlar ve ürün fiyat/stok düzenleme kısıtlıdır</span>
                </li>
              </ul>
            </div>

            <button
              type="button"
              onClick={() => login('staff')}
              className="mt-7 flex w-full items-center justify-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-4 py-3 text-sm font-semibold text-emerald-300 transition hover:bg-emerald-500 hover:text-zinc-950 active:scale-[0.99] cursor-pointer"
            >
              <span>Mutfak / Personel Olarak Gir</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </button>
          </div>
        </div>

        <p className="mt-6 text-center text-xs text-zinc-500">
          Tek tıkla demo giriş • Tüm değişiklikler tarayıcınızda (<code className="text-zinc-400">localStorage</code>) saklanır.
        </p>
      </div>
    </div>
  );
}
