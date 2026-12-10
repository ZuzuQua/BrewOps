'use client';

import React, { useState } from 'react';
import { useBrewOps } from '@/context/BrewOpsContext';
import { LoginScreen } from '@/components/auth/LoginScreen';
import { Sidebar } from '@/components/layout/Sidebar';
import { Topbar } from '@/components/layout/Topbar';
import { DashboardView } from '@/components/dashboard/DashboardView';
import { OrdersKanbanView } from '@/components/orders/OrdersKanbanView';
import { MenuInventoryView } from '@/components/menu/MenuInventoryView';
import { TablesView } from '@/components/tables/TablesView';
import { QrOrderDrawer } from '@/components/simulator/QrOrderDrawer';
import { BrandLogo } from '@/components/common/BrandLogo';

export default function HomePage() {
  const { isHydrated, role, activeTab } = useBrewOps();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  if (!isHydrated) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-zinc-950 gap-4">
        <BrandLogo size="lg" />
        <p className="text-xs text-zinc-500 animate-pulse">
          BrewOps Operasyon Merkezi yükleniyor...
        </p>
      </div>
    );
  }

  if (!role) {
    return <LoginScreen />;
  }

  return (
    <div className="flex min-h-screen bg-zinc-950 text-zinc-100">
      <Sidebar
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar onOpenMobileMenu={() => setMobileMenuOpen(true)} />

        <main className="flex-1 p-4 sm:p-6">
          <div className="mx-auto max-w-[1600px]">
            {activeTab === 'dashboard' && role === 'admin' && <DashboardView />}
            {activeTab === 'orders' && <OrdersKanbanView />}
            {activeTab === 'menu' && role === 'admin' && <MenuInventoryView />}
            {activeTab === 'tables' && <TablesView />}
          </div>
        </main>
      </div>

      <QrOrderDrawer />
    </div>
  );
}
