export type UserRole = 'customer' | 'admin';

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  role: UserRole;
}

export interface Mango {
  id: string;
  name: string;
  description: string;
  price: number;
  imageUrl: string;
  stock: number;
  category: string;
  rating: number;
}

export interface CartItem {
  mango: Mango;
  quantity: number;
}

export type OrderStatus = 'pending' | 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled';

export interface OrderStatusUpdate {
  status: OrderStatus;
  timestamp: string;
  message: string;
}

export interface Order {
  id: string;
  userId: string;
  customerName: string;
  customerPhone: string;
  items: CartItem[];
  totalAmount: number;
  status: OrderStatus;
  orderDate: string;
  shippingAddress: string;
  expectedDeliveryDate?: string;
  statusUpdates: OrderStatusUpdate[];
}

export interface AppNotification {
  id: string;
  message: string;
  isError: boolean;
  createdAt: string;
  orderId?: string;
  title?: string;
  isRead: boolean;
}
