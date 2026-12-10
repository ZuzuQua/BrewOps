'use client';

import React from 'react';
import {
  QrCode,
  RotateCcw,
  LogOut,
  Menu,
  ShieldCheck,
  ChefHat,
} from 'lucide-react';
import { useBrewOps } from '@/context/BrewOpsContext';
import { NavTab } from '@/types';

interface TopbarProps {
  onOpenMobileMenu: () => void;
}

const TAB_TITLES: Record<NavTab, { title: string; subtitle: string }> = {
  dashboard: {
    title: 'Genel Bakış & Analitik',
    subtitle: 'Günlük ciro, sipariş yoğunluğu ve kritik stok özeti',
  },
  orders: {
    title: 'Canlı Sipariş Panosu',
    subtitle: 'QR menü ve salon siparişlerini mutfak aşamalarından geçirin',
  },
  menu: {
    title: 'Menü & Stok Yönetimi',
    subtitle: 'Ürün fiyatları, kritik stok uyarıları ve envanter kontrolü',
  },
  tables: {
    title: 'Masa ve Adisyon Takibi',
    subtitle: '12 masalık salon düzeni ve açık adisyon tahsilatı',
  },
};

export function Topbar({ onOpenMobileMenu }: TopbarProps) {
  const {
    role,
    activeTab,
    logout,
    resetDemoData,
    setIsQrDrawerOpen,
  } = useBrewOps();

  const meta = TAB_TITLES[activeTab];

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-zinc-800/80 bg-zinc-950/85 px-4 backdrop-blur-xl sm:px-6">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="rounded-xl border border-zinc-800 bg-zinc-900 p-2 text-zinc-300 hover:bg-zinc-800 md:hidden"
          aria-label="Navigasyonu aç"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="min-w-0">
          <h1 className="truncate text-base font-bold tracking-tight text-zinc-50 sm:text-lg">
            {meta.title}
          </h1>
          <p className="hidden truncate text-xs text-zinc-400 lg:block">
            {meta.subtitle}
          </p>
        </div>
      </div>

      {/* Right actions */}
      <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
        {/* Highlighted QR Simulator Trigger */}
        <button
          type="button"
          onClick={() => setIsQrDrawerOpen(true)}
          className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 px-3 py-2 text-xs font-bold text-zinc-950 shadow-lg shadow-amber-500/20 ring-1 ring-amber-300/40 transition hover:brightness-110 active:scale-[0.98] sm:px-3.5 sm:text-sm cursor-pointer"
        >
          <QrCode className="h-4 w-4 shrink-0" />
          <span className="hidden sm:inline">QR Menüden Sipariş Simüle Et</span>
          <span className="sm:hidden">QR Sipariş</span>
        </button>

        {/* Reset Demo Data */}
        <button
          type="button"
          onClick={resetDemoData}
          title="Demo Verilerini Sıfırla"
          className="flex items-center gap-1.5 rounded-xl border border-zinc-800 bg-zinc-900 px-2.5 py-2 text-xs font-medium text-zinc-300 transition hover:border-zinc-700 hover:bg-zinc-800 hover:text-zinc-50 sm:px-3 cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5 text-zinc-400" />
          <span className="hidden xl:inline">Demo Verilerini Sıfırla</span>
        </button>

        {/* Current Role Pill */}
        <div
          className={`hidden items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-xs font-medium sm:flex ${
            role === 'admin'
              ? 'border-amber-500/30 bg-amber-500/10 text-amber-300'
              : 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
          }`}
        >
          {role === 'admin' ? (
            <>
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>Yönetici</span>
            </>
          ) : (
            <>
              <ChefHat className="h-3.5 w-3.5" />
              <span>Mutfak / Personel</span>
            </>
          )}
        </div>

        {/* Logout */}
        <button
          type="button"
          onClick={logout}
          title="Çıkış Yap / Rol Değiştir"
          className="flex items-center gap-1.5 rounded-xl border border-zinc-800 bg-zinc-900 p-2 text-xs font-medium text-zinc-400 transition hover:border-rose-500/40 hover:bg-rose-500/10 hover:text-rose-300 cursor-pointer"
          aria-label="Çıkış Yap"
        >
          <LogOut className="h-4 w-4" />
        </button>
      </div>
    </header>
  );
}
