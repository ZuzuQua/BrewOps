'use client';

import React from 'react';
import {
  LayoutDashboard,
  ClipboardList,
  Package,
  Armchair,
  PanelLeftClose,
  PanelLeftOpen,
  Lock,
  X,
} from 'lucide-react';
import { BrandLogo } from '@/components/common/BrandLogo';
import { useBrewOps } from '@/context/BrewOpsContext';
import { NavTab } from '@/types';

interface SidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export function Sidebar({
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const { role, activeTab, setActiveTab, orders, menuItems, tables } = useBrewOps();

  const activeOrderCount = orders.filter((o) => o.status !== 'completed').length;
  const criticalStockCount = menuItems.filter((m) => m.stock < 5).length;
  const occupiedTableCount = tables.filter((t) => t.status !== 'empty').length;

  const navItems: {
    id: NavTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    adminOnly?: boolean;
    badge?: number;
    badgeStyle?: string;
  }[] = [
    {
      id: 'dashboard',
      label: 'Genel Bakış',
      icon: LayoutDashboard,
      adminOnly: true,
    },
    {
      id: 'orders',
      label: 'Canlı Sipariş Panosu',
      icon: ClipboardList,
      badge: activeOrderCount,
      badgeStyle: 'bg-amber-500/20 text-amber-300 ring-1 ring-amber-500/30',
    },
    {
      id: 'menu',
      label: 'Menü & Stok Yönetimi',
      icon: Package,
      adminOnly: true,
      badge: criticalStockCount > 0 ? criticalStockCount : undefined,
      badgeStyle: 'bg-rose-500/20 text-rose-300 ring-1 ring-rose-500/30',
    },
    {
      id: 'tables',
      label: 'Masa ve Adisyonlar',
      icon: Armchair,
      badge: occupiedTableCount,
      badgeStyle: 'bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-500/30',
    },
  ];

  const visibleNavItems = navItems.filter((item) => !item.adminOnly || role === 'admin');

  const handleSelect = (tab: NavTab) => {
    setActiveTab(tab);
    onCloseMobile();
  };

  const sidebarContent = (isMobile: boolean) => (
    <div className="flex h-full flex-col justify-between bg-zinc-950 border-r border-zinc-800/80">
      <div>
        {/* Brand Header */}
        <div
          className={`flex h-16 items-center border-b border-zinc-800/80 px-4 ${
            collapsed && !isMobile ? 'justify-center' : 'justify-between'
          }`}
        >
          <BrandLogo collapsed={collapsed && !isMobile} />
          {isMobile && (
            <button
              type="button"
              onClick={onCloseMobile}
              className="rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-900 hover:text-zinc-100"
              aria-label="Menüyü kapat"
            >
              <X className="h-5 w-5" />
            </button>
          )}
        </div>

        {/* Navigation Links */}
        <nav className="mt-4 space-y-1.5 px-3">
          {visibleNavItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                title={collapsed && !isMobile ? item.label : undefined}
                className={`group flex w-full items-center rounded-xl px-3 py-2.5 text-sm font-medium transition-all cursor-pointer ${
                  collapsed && !isMobile ? 'justify-center' : 'justify-between'
                } ${
                  isActive
                    ? 'bg-zinc-900 text-zinc-50 ring-1 ring-zinc-700/80 shadow-sm'
                    : 'text-zinc-400 hover:bg-zinc-900/60 hover:text-zinc-100'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <Icon
                    className={`h-5 w-5 shrink-0 transition-colors ${
                      isActive
                        ? 'text-amber-400'
                        : 'text-zinc-500 group-hover:text-zinc-300'
                    }`}
                  />
                  {(!collapsed || isMobile) && (
                    <span className="truncate">{item.label}</span>
                  )}
                </div>

                {(!collapsed || isMobile) && item.badge !== undefined && (
                  <span
                    className={`ml-2 rounded-full px-2 py-0.5 text-[11px] font-semibold font-mono-num ${item.badgeStyle}`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}

          {/* Locked notice for staff role */}
          {role === 'staff' && (!collapsed || isMobile) && (
            <div className="mt-6 rounded-xl border border-zinc-800/80 bg-zinc-900/40 p-3 text-xs text-zinc-500">
              <div className="flex items-center gap-2 font-medium text-zinc-400">
                <Lock className="h-3.5 w-3.5 text-zinc-500" />
                <span>Personel Görünümü</span>
              </div>
              <p className="mt-1 leading-relaxed">
                Finansal raporlar ve stok fiyat düzenlemeleri yönetici yetkisi gerektirir.
              </p>
            </div>
          )}
        </nav>
      </div>

      {/* Bottom Collapse Toggle (Desktop/Tablet) */}
      {!isMobile && (
        <div className="border-t border-zinc-800/80 p-3">
          <button
            type="button"
            onClick={onToggleCollapse}
            className={`flex w-full items-center rounded-xl px-3 py-2 text-xs font-medium text-zinc-400 transition hover:bg-zinc-900 hover:text-zinc-100 cursor-pointer ${
              collapsed ? 'justify-center' : 'gap-2.5'
            }`}
            title={collapsed ? 'Menüyü Genişlet' : 'Menüyü Daralt'}
          >
            {collapsed ? (
              <PanelLeftOpen className="h-4 w-4" />
            ) : (
              <>
                <PanelLeftClose className="h-4 w-4" />
                <span>Menüyü Daralt</span>
              </>
            )}
          </button>
        </div>
      )}
    </div>
  );

  return (
    <>
      {/* Desktop / Tablet Sidebar */}
      <aside
        className={`hidden md:block shrink-0 transition-all duration-200 ${
          collapsed ? 'w-[74px]' : 'w-64'
        }`}
      >
        <div className="sticky top-0 h-screen">{sidebarContent(false)}</div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 flex md:hidden">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
            onClick={onCloseMobile}
          />
          <aside className="relative z-10 w-68 max-w-[82vw] h-full">
            {sidebarContent(true)}
          </aside>
        </div>
      )}
    </>
  );
}
