'use client';

import React, { useMemo } from 'react';
import {
  Banknote,
  Clock,
  Armchair,
  AlertTriangle,
  TrendingUp,
  Award,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { useBrewOps } from '@/context/BrewOpsContext';
import { HISTORICAL_HOURLY_BASELINE, CATEGORIES } from '@/data/seedData';
import { KpiCard } from '@/components/dashboard/KpiCard';
import { Category } from '@/types';

const CATEGORY_COLORS: Record<Category, string> = {
  Kahveler: '#f59e0b',
  'Soğuk İçecekler': '#0ea5e9',
  Tatlılar: '#f43f5e',
  Atıştırmalıklar: '#10b981',
};

export function DashboardView() {
  const { orders, tables, menuItems, setActiveTab } = useBrewOps();

  // KPIs
  const liveOrdersRevenue = useMemo(
    () => orders.reduce((sum, o) => sum + o.totalAmount, 0),
    [orders]
  );
  const shiftBaselineRevenue = 24800; // Morning shift closed batch baseline
  const totalDailyRevenue = shiftBaselineRevenue + liveOrdersRevenue;

  const activeOrders = useMemo(
    () => orders.filter((o) => o.status !== 'completed'),
    [orders]
  );
  const newCount = activeOrders.filter((o) => o.status === 'new').length;
  const prepCount = activeOrders.filter((o) => o.status === 'preparing').length;
  const readyCount = activeOrders.filter((o) => o.status === 'ready').length;

  const occupiedTables = tables.filter((t) => t.status !== 'empty').length;
  const occupancyRate =
    tables.length > 0 ? Math.round((occupiedTables / tables.length) * 100) : 0;

  const criticalItems = menuItems.filter((m) => m.stock > 0 && m.stock < 5);
  const outOfStockItems = menuItems.filter((m) => m.stock === 0);
  const totalStockAlerts = criticalItems.length + outOfStockItems.length;

  // Hourly traffic combining historical baseline + live orders mapped by hour
  const hourlyData = useMemo(() => {
    const map = new Map<string, { hour: string; orders: number; revenue: number }>();
    HISTORICAL_HOURLY_BASELINE.forEach((pt) => {
      map.set(pt.hour, { ...pt });
    });

    orders.forEach((order) => {
      const date = new Date(order.createdAt);
      const hourStr = `${String(date.getHours()).padStart(2, '0')}:00`;
      const existing = map.get(hourStr);
      if (existing) {
        existing.orders += 1;
        existing.revenue += order.totalAmount;
      } else {
        map.set(hourStr, {
          hour: hourStr,
          orders: 1,
          revenue: order.totalAmount,
        });
      }
    });

    return Array.from(map.values()).sort((a, b) => a.hour.localeCompare(b.hour));
  }, [orders]);

  // Category distribution from all orders + baseline distribution
  const categoryData = useMemo(() => {
    const totals: Record<Category, number> = {
      Kahveler: 11200,
      'Soğuk İçecekler': 5800,
      Tatlılar: 4900,
      Atıştırmalıklar: 2900,
    };

    orders.forEach((order) => {
      order.items.forEach((item) => {
        totals[item.category] =
          (totals[item.category] ?? 0) + item.unitPrice * item.quantity;
      });
    });

    const grandTotal = Object.values(totals).reduce((s, v) => s + v, 0);

    return CATEGORIES.map((cat) => ({
      name: cat,
      value: totals[cat],
      percent: grandTotal > 0 ? Math.round((totals[cat] / grandTotal) * 100) : 0,
      color: CATEGORY_COLORS[cat],
    })).sort((a, b) => b.value - a.value);
  }, [orders]);

  // Top 5 best-selling products derived directly from orders
  const top5Products = useMemo(() => {
    const productMap = new Map<
      string,
      { id: string; name: string; category: Category; qty: number; revenue: number }
    >();

    orders.forEach((order) => {
      order.items.forEach((item) => {
        const current = productMap.get(item.menuItemId);
        if (current) {
          current.qty += item.quantity;
          current.revenue += item.unitPrice * item.quantity;
        } else {
          productMap.set(item.menuItemId, {
            id: item.menuItemId,
            name: item.name,
            category: item.category,
            qty: item.quantity,
            revenue: item.unitPrice * item.quantity,
          });
        }
      });
    });

    return Array.from(productMap.values())
      .sort((a, b) => b.qty - a.qty || b.revenue - a.revenue)
      .slice(0, 5);
  }, [orders]);

  const maxTopQty = top5Products[0]?.qty || 1;

  return (
    <div className="space-y-6">
      {/* 4 KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          title="Günlük Toplam Ciro"
          value={`${totalDailyRevenue.toLocaleString('tr-TR')} ₺`}
          subtitle={`Aktif & tamamlanan ${orders.length} canlı sipariş dahil`}
          icon={<Banknote className="h-5 w-5" />}
          accent="amber"
          trend="+14.2%"
        />

        <KpiCard
          title="Aktif Sipariş Sayısı"
          value={`${activeOrders.length}`}
          subtitle={`${newCount} yeni • ${prepCount} hazırlanıyor • ${readyCount} hazır`}
          icon={<Clock className="h-5 w-5" />}
          accent="sky"
          onActionClick={() => setActiveTab('orders')}
          actionLabel="Panoya Git"
        />

        <KpiCard
          title="Dolu Masa Oranı"
          value={`%${occupancyRate}`}
          subtitle={`${occupiedTables} / ${tables.length} masa aktif kullanımda`}
          icon={<Armchair className="h-5 w-5" />}
          accent="emerald"
          onActionClick={() => setActiveTab('tables')}
          actionLabel="Masalar"
        />

        <KpiCard
          title="Kritik Stok Uyarısı"
          value={`${totalStockAlerts} Ürün`}
          subtitle={`${criticalItems.length} kritik (<5) • ${outOfStockItems.length} tükendi`}
          icon={<AlertTriangle className="h-5 w-5" />}
          accent="rose"
          onActionClick={() => setActiveTab('menu')}
          actionLabel="Stokları Gör"
        />
      </div>

      {/* Charts Row */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Hourly Order Density Chart */}
        <div className="rounded-2xl border border-zinc-800/90 bg-zinc-900/75 p-5 shadow-lg shadow-black/20 lg:col-span-2">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-amber-400" />
                <h2 className="text-base font-semibold text-zinc-100">
                  Saatlik Sipariş Yoğunluğu &amp; Ciro
                </h2>
              </div>
              <p className="mt-0.5 text-xs text-zinc-400">
                Gün içi saatlik sipariş adedi ve canlı QR sipariş katkısı
              </p>
            </div>
            <span className="rounded-lg border border-zinc-800 bg-zinc-950 px-2.5 py-1 text-xs text-zinc-400">
              Canlı Güncelleme
            </span>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={hourlyData}
                margin={{ top: 8, right: 12, left: -16, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="brewOpsAmberGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#f59e0b" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#27272a"
                  vertical={false}
                />
                <XAxis
                  dataKey="hour"
                  stroke="#71717a"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  stroke="#71717a"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#18181b',
                    borderColor: '#3f3f46',
                    borderRadius: '12px',
                    color: '#f4f4f5',
                    fontSize: '12px',
                  }}
                  formatter={(value: number, name: string) => {
                    if (name === 'orders') return [`${value} Sipariş`, 'Yoğunluk'];
                    return [`${value.toLocaleString('tr-TR')} ₺`, 'Ciro'];
                  }}
                  labelStyle={{ color: '#fbbf24', fontWeight: 600, marginBottom: 4 }}
                />
                <Area
                  type="monotone"
                  dataKey="orders"
                  stroke="#f59e0b"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#brewOpsAmberGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Category Sales Distribution */}
        <div className="rounded-2xl border border-zinc-800/90 bg-zinc-900/75 p-5 shadow-lg shadow-black/20">
          <h2 className="text-base font-semibold text-zinc-100">
            Kategori Bazlı Satış Dağılımı
          </h2>
          <p className="mt-0.5 text-xs text-zinc-400">
            Toplam cironun kategorilere göre payı
          </p>

          <div className="mt-3 h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryData}
                  cx="50%"
                  cy="50%"
                  innerRadius={52}
                  outerRadius={78}
                  paddingAngle={4}
                  dataKey="value"
                  stroke="none"
                >
                  {categoryData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#18181b',
                    borderColor: '#3f3f46',
                    borderRadius: '12px',
                    color: '#f4f4f5',
                    fontSize: '12px',
                  }}
                  formatter={(value: number) => [
                    `${value.toLocaleString('tr-TR')} ₺`,
                    'Satış',
                  ]}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-2 space-y-2.5">
            {categoryData.map((cat) => (
              <div
                key={cat.name}
                className="flex items-center justify-between text-xs"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{ backgroundColor: cat.color }}
                  />
                  <span className="truncate text-zinc-300">{cat.name}</span>
                </div>
                <div className="flex items-center gap-2.5 font-mono-num shrink-0">
                  <span className="text-zinc-400">%{cat.percent}</span>
                  <span className="font-semibold text-zinc-100">
                    {cat.value.toLocaleString('tr-TR')} ₺
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Row: Top 5 Best Sellers + Critical Stock Quick List */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Top 5 Bestsellers */}
        <div className="rounded-2xl border border-zinc-800/90 bg-zinc-900/75 p-5 shadow-lg shadow-black/20 lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Award className="h-4 w-4 text-amber-400" />
              <h2 className="text-base font-semibold text-zinc-100">
                En Çok Satan 5 Ürün
              </h2>
            </div>
            <span className="text-xs text-zinc-400">Canlı sipariş verilerine göre</span>
          </div>

          <div className="space-y-3.5">
            {top5Products.map((product, index) => {
              const widthPct = Math.max(14, Math.round((product.qty / maxTopQty) * 100));
              return (
                <div
                  key={product.id}
                  className="rounded-xl border border-zinc-800/80 bg-zinc-950/60 p-3.5"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-bold font-mono-num ${
                          index === 0
                            ? 'bg-amber-500/20 text-amber-300 ring-1 ring-amber-500/40'
                            : 'bg-zinc-800 text-zinc-300'
                        }`}
                      >
                        #{index + 1}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-zinc-100">
                          {product.name}
                        </p>
                        <p className="text-[11px] text-zinc-400">{product.category}</p>
                      </div>
                    </div>

                    <div className="text-right font-mono-num shrink-0">
                      <p className="text-sm font-bold text-zinc-100">
                        {product.qty} adet
                      </p>
                      <p className="text-xs text-emerald-400">
                        {product.revenue.toLocaleString('tr-TR')} ₺
                      </p>
                    </div>
                  </div>
                  <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-zinc-800">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-amber-500 to-orange-400 transition-all duration-500"
                      style={{ width: `${widthPct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Critical Stock Quick Alerts */}
        <div className="rounded-2xl border border-zinc-800/90 bg-zinc-900/75 p-5 shadow-lg shadow-black/20">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-semibold text-zinc-100">
              Stok Uyarı Merkezi
            </h2>
            <button
              type="button"
              onClick={() => setActiveTab('menu')}
              className="text-xs font-semibold text-amber-400 hover:text-amber-300 cursor-pointer"
            >
              Tümünü Yönet
            </button>
          </div>

          {totalStockAlerts === 0 ? (
            <div className="flex h-48 flex-col items-center justify-center rounded-xl border border-dashed border-zinc-800 text-center p-4">
              <p className="text-sm font-medium text-emerald-400">
                Tüm Stoklar Sağlıklı
              </p>
              <p className="mt-1 text-xs text-zinc-500">
                Kritik seviyenin (&lt;5) altında ürün bulunmuyor.
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {[...outOfStockItems, ...criticalItems].map((item) => {
                const isOut = item.stock === 0;
                return (
                  <div
                    key={item.id}
                    className={`flex items-center justify-between rounded-xl border p-3 ${
                      isOut
                        ? 'border-rose-500/30 bg-rose-500/5'
                        : 'border-amber-500/30 bg-amber-500/5'
                    }`}
                  >
                    <div className="min-w-0 pr-2">
                      <p className="truncate text-sm font-medium text-zinc-100">
                        {item.name}
                      </p>
                      <p className="text-[11px] text-zinc-400">{item.category}</p>
                    </div>
                    <span
                      className={`shrink-0 rounded-lg px-2.5 py-1 text-xs font-semibold font-mono-num ${
                        isOut
                          ? 'bg-rose-500/20 text-rose-300 ring-1 ring-rose-500/30'
                          : 'bg-amber-500/20 text-amber-300 ring-1 ring-amber-500/30'
                      }`}
                    >
                      {isOut ? 'Tükendi (0)' : `${item.stock} ${item.unit}`}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
