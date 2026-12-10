'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  CafeTable,
  MenuItem,
  NavTab,
  Order,
  OrderItem,
  OrderStatus,
  TableStatus,
  ToastMessage,
  UserRole,
} from '@/types';
import {
  createInitialOrders,
  createInitialTables,
  INITIAL_MENU_ITEMS,
} from '@/data/seedData';

const STORAGE_KEYS = {
  role: 'brewops_v1_role',
  menu: 'brewops_v1_menu',
  orders: 'brewops_v1_orders',
  tables: 'brewops_v1_tables',
};

interface BrewOpsContextValue {
  isHydrated: boolean;
  role: UserRole | null;
  activeTab: NavTab;
  menuItems: MenuItem[];
  orders: Order[];
  tables: CafeTable[];
  toasts: ToastMessage[];
  isQrDrawerOpen: boolean;
  setIsQrDrawerOpen: (open: boolean) => void;
  login: (role: UserRole) => void;
  logout: () => void;
  setActiveTab: (tab: NavTab) => void;
  addToast: (toast: Omit<ToastMessage, 'id'>) => void;
  dismissToast: (id: string) => void;
  addOrderFromSimulator: (
    tableId: string,
    cartItems: { menuItemId: string; quantity: number }[],
    customerNote?: string
  ) => Order | null;
  advanceOrderStatus: (orderId: string, targetStatus?: OrderStatus) => void;
  addMenuItem: (item: Omit<MenuItem, 'id' | 'isAvailable'>) => void;
  updateMenuItem: (id: string, updates: Partial<Omit<MenuItem, 'id'>>) => void;
  deleteMenuItem: (id: string) => void;
  setTableStatus: (tableId: string, status: TableStatus) => void;
  closeTableCheck: (tableId: string) => void;
  resetDemoData: () => void;
}

const BrewOpsContext = createContext<BrewOpsContextValue | undefined>(undefined);

export function BrewOpsProvider({ children }: { children: React.ReactNode }) {
  const [isHydrated, setIsHydrated] = useState(false);
  const [role, setRole] = useState<UserRole | null>(null);
  const [activeTab, setActiveTabState] = useState<NavTab>('dashboard');
  const [menuItems, setMenuItems] = useState<MenuItem[]>(INITIAL_MENU_ITEMS);
  const [orders, setOrders] = useState<Order[]>([]);
  const [tables, setTables] = useState<CafeTable[]>([]);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [isQrDrawerOpen, setIsQrDrawerOpen] = useState(false);

  const addToast = useCallback((toast: Omit<ToastMessage, 'id'>) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev, { ...toast, id }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Load initial state from localStorage or seed data
  useEffect(() => {
    try {
      const savedRole = localStorage.getItem(STORAGE_KEYS.role) as UserRole | null;
      const savedMenu = localStorage.getItem(STORAGE_KEYS.menu);
      const savedOrders = localStorage.getItem(STORAGE_KEYS.orders);
      const savedTables = localStorage.getItem(STORAGE_KEYS.tables);

      if (savedRole === 'admin' || savedRole === 'staff') {
        setRole(savedRole);
        setActiveTabState(savedRole === 'admin' ? 'dashboard' : 'orders');
      }

      setMenuItems(savedMenu ? JSON.parse(savedMenu) : INITIAL_MENU_ITEMS);
      setOrders(savedOrders ? JSON.parse(savedOrders) : createInitialOrders());
      setTables(savedTables ? JSON.parse(savedTables) : createInitialTables());
    } catch {
      setMenuItems(INITIAL_MENU_ITEMS);
      setOrders(createInitialOrders());
      setTables(createInitialTables());
    } finally {
      setIsHydrated(true);
    }
  }, []);

  // Persist changes to localStorage after hydration
  useEffect(() => {
    if (!isHydrated) return;
    try {
      if (role) {
        localStorage.setItem(STORAGE_KEYS.role, role);
      } else {
        localStorage.removeItem(STORAGE_KEYS.role);
      }
      localStorage.setItem(STORAGE_KEYS.menu, JSON.stringify(menuItems));
      localStorage.setItem(STORAGE_KEYS.orders, JSON.stringify(orders));
      localStorage.setItem(STORAGE_KEYS.tables, JSON.stringify(tables));
    } catch {
      // Ignore storage quota issues in demo environment
    }
  }, [isHydrated, role, menuItems, orders, tables]);

  const login = useCallback(
    (selectedRole: UserRole) => {
      setRole(selectedRole);
      setActiveTabState(selectedRole === 'admin' ? 'dashboard' : 'orders');
      addToast({
        title:
          selectedRole === 'admin'
            ? 'Yönetici Oturumu Açıldı'
            : 'Mutfak / Personel Oturumu Açıldı',
        description:
          selectedRole === 'admin'
            ? 'Tüm finansal raporlara, stok ve operasyon panellerine erişebilirsiniz.'
            : 'Canlı sipariş akışı ve masa durumları ekranına yönlendirildiniz.',
        variant: 'info',
      });
    },
    [addToast]
  );

  const logout = useCallback(() => {
    setRole(null);
    setIsQrDrawerOpen(false);
  }, []);

  const setActiveTab = useCallback(
    (tab: NavTab) => {
      if (role === 'staff' && (tab === 'dashboard' || tab === 'menu')) {
        addToast({
          title: 'Yetkisiz Erişim',
          description: 'Personel rolü yalnızca Canlı Sipariş ve Masa ekranlarını görüntüleyebilir.',
          variant: 'warning',
        });
        return;
      }
      setActiveTabState(tab);
    },
    [role, addToast]
  );

  const deductStockForItems = useCallback(
    (orderItems: OrderItem[]) => {
      const lowStockWarnings: string[] = [];
      const outOfStockWarnings: string[] = [];

      setMenuItems((prevMenu) =>
        prevMenu.map((menuItem) => {
          const orderedQty = orderItems
            .filter((oi) => oi.menuItemId === menuItem.id)
            .reduce((sum, oi) => sum + oi.quantity, 0);

          if (orderedQty === 0) return menuItem;

          const nextStock = Math.max(0, menuItem.stock - orderedQty);
          const nextAvailable = nextStock > 0;

          if (nextStock === 0 && menuItem.stock > 0) {
            outOfStockWarnings.push(menuItem.name);
          } else if (nextStock > 0 && nextStock < 5 && menuItem.stock >= 5) {
            lowStockWarnings.push(`${menuItem.name} (${nextStock} ${menuItem.unit})`);
          }

          return {
            ...menuItem,
            stock: nextStock,
            isAvailable: nextAvailable,
          };
        })
      );

      if (outOfStockWarnings.length > 0) {
        addToast({
          title: 'Stok Tükendi (Pasif Yapıldı)',
          description: `${outOfStockWarnings.join(', ')} stoğu 0'a düştü.`,
          variant: 'error',
        });
      }
      if (lowStockWarnings.length > 0) {
        addToast({
          title: 'Kritik Stok Uyarısı',
          description: `${lowStockWarnings.join(', ')} kritik seviyenin altında.`,
          variant: 'warning',
        });
      }
    },
    [addToast]
  );

  const addOrderFromSimulator = useCallback(
    (
      tableId: string,
      cartItems: { menuItemId: string; quantity: number }[],
      customerNote?: string
    ): Order | null => {
      const targetTable = tables.find((t) => t.id === tableId);
      if (!targetTable || cartItems.length === 0) return null;

      const resolvedItems: OrderItem[] = [];
      for (const ci of cartItems) {
        const product = menuItems.find((m) => m.id === ci.menuItemId);
        if (!product || !product.isAvailable || product.stock <= 0) continue;
        resolvedItems.push({
          menuItemId: product.id,
          name: product.name,
          category: product.category,
          quantity: ci.quantity,
          unitPrice: product.price,
        });
      }

      if (resolvedItems.length === 0) return null;

      const totalAmount = resolvedItems.reduce(
        (sum, item) => sum + item.unitPrice * item.quantity,
        0
      );

      const maxNum = orders.reduce((max, o) => {
        const parsed = parseInt(o.orderNumber.replace(/\D/g, ''), 10);
        return Number.isNaN(parsed) ? max : Math.max(max, parsed);
      }, 1048);

      const nowIso = new Date().toISOString();
      const newOrder: Order = {
        id: `ord-${Date.now()}`,
        orderNumber: `#BRW-${maxNum + 1}`,
        tableId: targetTable.id,
        tableName: targetTable.name,
        items: resolvedItems,
        status: 'new',
        customerNote: customerNote?.trim() ? customerNote.trim() : undefined,
        totalAmount,
        createdAt: nowIso,
        stockDeducted: false,
        isPaid: false,
      };

      setOrders((prev) => [newOrder, ...prev]);
      setTables((prev) =>
        prev.map((t) =>
          t.id === targetTable.id
            ? {
                ...t,
                status: t.status === 'empty' ? 'occupied' : t.status,
                openedAt: t.openedAt ?? nowIso,
              }
            : t
        )
      );

      addToast({
        title: `Yeni QR Sipariş: ${newOrder.orderNumber}`,
        description: `${targetTable.name} • ${resolvedItems.reduce((s, i) => s + i.quantity, 0)} ürün • ${totalAmount.toLocaleString('tr-TR')} ₺`,
        variant: 'success',
      });

      return newOrder;
    },
    [tables, menuItems, orders, addToast]
  );

  const advanceOrderStatus = useCallback(
    (orderId: string, targetStatus?: OrderStatus) => {
      const targetOrder = orders.find((o) => o.id === orderId);
      if (!targetOrder) return;

      const nextStatusMap: Record<OrderStatus, OrderStatus> = {
        new: 'preparing',
        preparing: 'ready',
        ready: 'completed',
        completed: 'completed',
      };

      const nextStatus = targetStatus ?? nextStatusMap[targetOrder.status];
      if (nextStatus === targetOrder.status) return;

      const shouldDeduct = nextStatus === 'completed' && !targetOrder.stockDeducted;
      const nowIso = new Date().toISOString();

      setOrders((prev) =>
        prev.map((o) =>
          o.id === orderId
            ? {
                ...o,
                status: nextStatus,
                completedAt: nextStatus === 'completed' ? nowIso : o.completedAt,
                stockDeducted: shouldDeduct ? true : o.stockDeducted,
              }
            : o
        )
      );

      if (shouldDeduct) {
        deductStockForItems(targetOrder.items);
        addToast({
          title: `${targetOrder.orderNumber} Tamamlandı`,
          description: 'Siparişteki ürünlerin stok miktarları otomatik olarak düşüldü.',
          variant: 'success',
        });
      } else {
        const statusLabels: Record<OrderStatus, string> = {
          new: 'Yeni Sipariş',
          preparing: 'Hazırlanıyor',
          ready: 'Servise Hazır',
          completed: 'Tamamlandı',
        };
        addToast({
          title: `${targetOrder.orderNumber} → ${statusLabels[nextStatus]}`,
          description: `${targetOrder.tableName} sipariş durumu güncellendi.`,
          variant: 'info',
        });
      }
    },
    [orders, deductStockForItems, addToast]
  );

  const addMenuItem = useCallback(
    (item: Omit<MenuItem, 'id' | 'isAvailable'>) => {
      const newItem: MenuItem = {
        ...item,
        id: `item-${Date.now()}`,
        isAvailable: item.stock > 0,
      };
      setMenuItems((prev) => [newItem, ...prev]);
      addToast({
        title: 'Yeni Ürün Eklendi',
        description: `${newItem.name} (${newItem.stock} ${newItem.unit}) menüye eklendi.`,
        variant: 'success',
      });
    },
    [addToast]
  );

  const updateMenuItem = useCallback(
    (id: string, updates: Partial<Omit<MenuItem, 'id'>>) => {
      setMenuItems((prev) =>
        prev.map((item) => {
          if (item.id !== id) return item;
          const nextStock = updates.stock !== undefined ? Math.max(0, updates.stock) : item.stock;
          const nextAvailable =
            nextStock === 0
              ? false
              : updates.isAvailable !== undefined
              ? updates.isAvailable
              : true;

          return {
            ...item,
            ...updates,
            stock: nextStock,
            isAvailable: nextAvailable,
          };
        })
      );
      addToast({
        title: 'Ürün Güncellendi',
        description: 'Menü ve stok bilgileri başarıyla kaydedildi.',
        variant: 'info',
      });
    },
    [addToast]
  );

  const deleteMenuItem = useCallback(
    (id: string) => {
      const removed = menuItems.find((m) => m.id === id);
      setMenuItems((prev) => prev.filter((m) => m.id !== id));
      if (removed) {
        addToast({
          title: 'Ürün Silindi',
          description: `${removed.name} menüden kaldırıldı.`,
          variant: 'warning',
        });
      }
    },
    [menuItems, addToast]
  );

  const setTableStatus = useCallback((tableId: string, status: TableStatus) => {
    setTables((prev) =>
      prev.map((t) =>
        t.id === tableId
          ? {
              ...t,
              status,
              openedAt: status === 'empty' ? undefined : t.openedAt ?? new Date().toISOString(),
            }
          : t
      )
    );
  }, []);

  const closeTableCheck = useCallback(
    (tableId: string) => {
      const table = tables.find((t) => t.id === tableId);
      if (!table) return;

      const unpaidOrders = orders.filter((o) => o.tableId === tableId && !o.isPaid);
      const totalPaid = unpaidOrders.reduce((sum, o) => sum + o.totalAmount, 0);
      const nowIso = new Date().toISOString();

      // Deduct stock for any unpaid order not yet completed
      unpaidOrders.forEach((o) => {
        if (!o.stockDeducted) {
          deductStockForItems(o.items);
        }
      });

      setOrders((prev) =>
        prev.map((o) =>
          o.tableId === tableId && !o.isPaid
            ? {
                ...o,
                status: 'completed',
                completedAt: o.completedAt ?? nowIso,
                stockDeducted: true,
                isPaid: true,
              }
            : o
        )
      );

      setTables((prev) =>
        prev.map((t) =>
          t.id === tableId ? { ...t, status: 'empty', openedAt: undefined } : t
        )
      );

      addToast({
        title: `${table.name} Hesabı Kapatıldı`,
        description:
          totalPaid > 0
            ? `${totalPaid.toLocaleString('tr-TR')} ₺ ödeme alındı ve masa boşaltıldı.`
            : 'Masa boş duruma alındı.',
        variant: 'success',
      });
    },
    [tables, orders, deductStockForItems, addToast]
  );

  const resetDemoData = useCallback(() => {
    const freshMenu = INITIAL_MENU_ITEMS;
    const freshOrders = createInitialOrders();
    const freshTables = createInitialTables();

    setMenuItems(freshMenu);
    setOrders(freshOrders);
    setTables(freshTables);

    try {
      localStorage.setItem(STORAGE_KEYS.menu, JSON.stringify(freshMenu));
      localStorage.setItem(STORAGE_KEYS.orders, JSON.stringify(freshOrders));
      localStorage.setItem(STORAGE_KEYS.tables, JSON.stringify(freshTables));
    } catch {
      // Ignore
    }

    addToast({
      title: 'Demo Verileri Sıfırlandı',
      description: 'Tüm menü, stok, sipariş ve 12 masa başlangıç verilerine döndürüldü.',
      variant: 'info',
    });
  }, [addToast]);

  const value = useMemo<BrewOpsContextValue>(
    () => ({
      isHydrated,
      role,
      activeTab,
      menuItems,
      orders,
      tables,
      toasts,
      isQrDrawerOpen,
      setIsQrDrawerOpen,
      login,
      logout,
      setActiveTab,
      addToast,
      dismissToast,
      addOrderFromSimulator,
      advanceOrderStatus,
      addMenuItem,
      updateMenuItem,
      deleteMenuItem,
      setTableStatus,
      closeTableCheck,
      resetDemoData,
    }),
    [
      isHydrated,
      role,
      activeTab,
      menuItems,
      orders,
      tables,
      toasts,
      isQrDrawerOpen,
      login,
      logout,
      setActiveTab,
      addToast,
      dismissToast,
      addOrderFromSimulator,
      advanceOrderStatus,
      addMenuItem,
      updateMenuItem,
      deleteMenuItem,
      setTableStatus,
      closeTableCheck,
      resetDemoData,
    ]
  );

  return <BrewOpsContext.Provider value={value}>{children}</BrewOpsContext.Provider>;
}

export function useBrewOps() {
  const ctx = useContext(BrewOpsContext);
  if (!ctx) {
    throw new Error('useBrewOps must be used within a BrewOpsProvider');
  }
  return ctx;
}
