export type UserRole = 'admin' | 'staff';

export type NavTab = 'dashboard' | 'orders' | 'menu' | 'tables';

export type Category =
  | 'Kahveler'
  | 'Soğuk İçecekler'
  | 'Tatlılar'
  | 'Atıştırmalıklar';

export interface MenuItem {
  id: string;
  name: string;
  category: Category;
  price: number;
  stock: number;
  unit: string;
  description: string;
  isAvailable: boolean;
}

export type OrderStatus = 'new' | 'preparing' | 'ready' | 'completed';

export interface OrderItem {
  menuItemId: string;
  name: string;
  category: Category;
  quantity: number;
  unitPrice: number;
}

export interface Order {
  id: string;
  orderNumber: string;
  tableId: string;
  tableName: string;
  items: OrderItem[];
  status: OrderStatus;
  customerNote?: string;
  totalAmount: number;
  createdAt: string;
  completedAt?: string;
  stockDeducted: boolean;
  isPaid: boolean;
}

export type TableStatus = 'empty' | 'occupied' | 'payment_pending';

export type TableZone = 'Salon' | 'Pencere Kenarı' | 'Teras';

export interface CafeTable {
  id: string;
  number: number;
  name: string;
  capacity: number;
  zone: TableZone;
  status: TableStatus;
  openedAt?: string;
}

export interface HourlySalesPoint {
  hour: string;
  orders: number;
  revenue: number;
}

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  variant: 'success' | 'info' | 'warning' | 'error';
}
