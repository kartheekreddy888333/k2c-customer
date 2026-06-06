import React, { createContext, useContext, useMemo, useState } from 'react';
import {
  AppNotification,
  CartItem,
  Mango,
  Order,
  OrderStatus,
  User,
} from '../types/models';

interface RegisterPayload {
  name: string;
  email: string;
  password: string;
  phone: string;
  address: string;
}

interface AddMangoPayload {
  name: string;
  description: string;
  price: number;
  imageUrl: string;
  stock: number;
  category: string;
}

interface AppContextValue {
  currentUser: User | null;
  isAdmin: boolean;
  mangoes: Mango[];
  cartItems: CartItem[];
  orders: Order[];
  notifications: AppNotification[];
  login: (email: string, password: string) => Promise<boolean>;
  register: (payload: RegisterPayload) => Promise<boolean>;
  logout: () => void;
  updateProfileAddress: (address: string) => void;
  addToCart: (mango: Mango, quantity: number) => void;
  updateCartQuantity: (mangoId: string, quantity: number) => void;
  clearCart: () => void;
  placeOrder: (shippingAddress: string) => Promise<boolean>;
  updateOrderStatus: (orderId: string, status: OrderStatus) => void;
  setOrderDeliveryDate: (orderId: string, deliveryDate: string) => void;
  addNotification: (message: string, isError?: boolean, title?: string, orderId?: string) => void;
  markAllNotificationsRead: () => void;
  clearNotifications: () => void;
  addMango: (payload: AddMangoPayload) => void;
  updateMango: (id: string, payload: AddMangoPayload) => void;
  deleteMango: (id: string) => void;
  totalAmount: number;
  totalItems: number;
  unreadCount: number;
  customerOrders: Order[];
}

const initialMangoes: Mango[] = [
  {
    id: '1',
    name: 'Alphonso Mango',
    description: 'Premium quality Alphonso mangoes from Ratnagiri',
    price: 299.99,
    imageUrl: 'https://images.unsplash.com/photo-1553279768-865429fa0078?w=600',
    stock: 50,
    category: 'Premium',
    rating: 4.8,
  },
  {
    id: '2',
    name: 'Kesar Mango',
    description: 'Sweet and aromatic Kesar mangoes from Gujarat',
    price: 249.99,
    imageUrl: 'https://images.unsplash.com/photo-1591073113125-e46713c829ed?w=600',
    stock: 30,
    category: 'Premium',
    rating: 4.6,
  },
  {
    id: '3',
    name: 'Totapuri Mango',
    description: 'Fresh Totapuri mangoes perfect for making pickles',
    price: 149.99,
    imageUrl: 'https://images.unsplash.com/photo-1601493700631-2b16ec4b4716?w=600',
    stock: 100,
    category: 'Regular',
    rating: 4.2,
  },
  {
    id: '4',
    name: 'Langra Mango',
    description: 'Delicious and juicy Langra mangoes from Uttar Pradesh',
    price: 199.99,
    imageUrl: 'https://5.imimg.com/data5/MK/VI/MY-56366231/langra-mangoes.jpg',
    stock: 75,
    category: 'Premium',
    rating: 4.7,
  },
];

const AppContext = createContext<AppContextValue | undefined>(undefined);

function statusMessage(status: OrderStatus): string {
  switch (status) {
    case 'pending':
      return 'Order placed and pending confirmation';
    case 'confirmed':
      return 'Order confirmed by admin';
    case 'processing':
      return 'Order is being processed';
    case 'shipped':
      return 'Order has been shipped and is on the way';
    case 'delivered':
      return 'Order has been delivered successfully';
    case 'cancelled':
      return 'Order has been cancelled';
  }
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [mangoes, setMangoes] = useState<Mango[]>(initialMangoes);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);

  const isAdmin = currentUser?.role === 'admin';

  const totalAmount = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.mango.price * item.quantity, 0),
    [cartItems],
  );

  const totalItems = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.quantity, 0),
    [cartItems],
  );

  const unreadCount = useMemo(
    () => notifications.filter((item) => !item.isRead).length,
    [notifications],
  );

  const customerOrders = useMemo(() => {
    if (!currentUser) return [];
    return orders.filter((order) => order.userId === currentUser.id);
  }, [orders, currentUser]);

  const addNotification = (
    message: string,
    isError = false,
    title?: string,
    orderId?: string,
  ) => {
    if (!message.trim()) return;
    const item: AppNotification = {
      id: Date.now().toString(),
      message,
      isError,
      title,
      orderId,
      createdAt: new Date().toISOString(),
      isRead: false,
    };
    setNotifications((prev) => [item, ...prev]);
  };

  const markAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((item) => ({ ...item, isRead: true })));
  };

  const clearNotifications = () => {
    setNotifications([]);
  };

  const login = async (email: string): Promise<boolean> => {
    await new Promise((resolve) => setTimeout(resolve, 700));
    setCurrentUser({
      id: '1',
      name: 'John Doe',
      email,
      phone: '1234567890',
      address: '123 Main St',
      role: email.toLowerCase().includes('admin') ? 'admin' : 'customer',
    });
    return true;
  };

  const register = async (payload: RegisterPayload): Promise<boolean> => {
    await new Promise((resolve) => setTimeout(resolve, 700));
    setCurrentUser({
      id: Date.now().toString(),
      name: payload.name,
      email: payload.email,
      phone: payload.phone,
      address: payload.address,
      role: 'customer',
    });
    return true;
  };

  const logout = () => {
    setCurrentUser(null);
    setCartItems([]);
  };

  const updateProfileAddress = (address: string) => {
    setCurrentUser((prev) => (prev ? { ...prev, address } : prev));
    addNotification('Address updated successfully');
  };

  const addToCart = (mango: Mango, quantity: number) => {
    setCartItems((prev) => {
      const index = prev.findIndex((item) => item.mango.id === mango.id);
      if (index === -1) return [...prev, { mango, quantity }];
      return prev.map((item, i) =>
        i === index ? { ...item, quantity: item.quantity + quantity } : item,
      );
    });
    addNotification(`${mango.name} added to cart`);
  };

  const updateCartQuantity = (mangoId: string, quantity: number) => {
    setCartItems((prev) =>
      prev
        .map((item) => (item.mango.id === mangoId ? { ...item, quantity } : item))
        .filter((item) => item.quantity > 0),
    );
  };

  const clearCart = () => {
    setCartItems([]);
  };

  const placeOrder = async (shippingAddress: string): Promise<boolean> => {
    if (!currentUser || cartItems.length === 0) return false;

    await new Promise((resolve) => setTimeout(resolve, 900));

    const orderId = Date.now().toString();
    const now = new Date().toISOString();
    const order: Order = {
      id: orderId,
      userId: currentUser.id,
      customerName: currentUser.name,
      customerPhone: currentUser.phone,
      items: cartItems,
      totalAmount,
      status: 'pending',
      orderDate: now,
      shippingAddress,
      statusUpdates: [
        {
          status: 'pending',
          timestamp: now,
          message: 'Order placed',
        },
      ],
    };

    setOrders((prev) => [order, ...prev]);
    setCartItems([]);
    addNotification('Order placed successfully', false, 'Order Confirmation', orderId);
    return true;
  };

  const updateOrderStatus = (orderId: string, status: OrderStatus) => {
    setOrders((prev) =>
      prev.map((order) => {
        if (order.id !== orderId) return order;
        return {
          ...order,
          status,
          statusUpdates: [
            ...order.statusUpdates,
            {
              status,
              timestamp: new Date().toISOString(),
              message: statusMessage(status),
            },
          ],
        };
      }),
    );

    addNotification(`Order ${orderId.slice(-6)} updated to ${status}`, false, 'Order Update', orderId);
  };

  const setOrderDeliveryDate = (orderId: string, deliveryDate: string) => {
    setOrders((prev) =>
      prev.map((order) => (order.id === orderId ? { ...order, expectedDeliveryDate: deliveryDate } : order)),
    );
    addNotification('Delivery date updated', false, 'Delivery Update', orderId);
  };

  const addMango = (payload: AddMangoPayload) => {
    const mango: Mango = {
      id: Date.now().toString(),
      name: payload.name,
      description: payload.description,
      price: payload.price,
      imageUrl: payload.imageUrl,
      stock: payload.stock,
      category: payload.category,
      rating: 4.5,
    };
    setMangoes((prev) => [mango, ...prev]);
    addNotification(`${mango.name} added to inventory`);
  };

  const updateMango = (id: string, payload: AddMangoPayload) => {
    setMangoes((prev) =>
      prev.map((mango) =>
        mango.id === id
          ? {
              ...mango,
              name: payload.name,
              description: payload.description,
              price: payload.price,
              imageUrl: payload.imageUrl,
              stock: payload.stock,
              category: payload.category,
            }
          : mango,
      ),
    );
    addNotification('Mango inventory updated');
  };

  const deleteMango = (id: string) => {
    setMangoes((prev) => prev.filter((item) => item.id !== id));
    setCartItems((prev) => prev.filter((item) => item.mango.id !== id));
    addNotification('Mango removed from inventory');
  };

  return (
    <AppContext.Provider
      value={{
        currentUser,
        isAdmin,
        mangoes,
        cartItems,
        orders,
        notifications,
        login,
        register,
        logout,
        updateProfileAddress,
        addToCart,
        updateCartQuantity,
        clearCart,
        placeOrder,
        updateOrderStatus,
        setOrderDeliveryDate,
        addNotification,
        markAllNotificationsRead,
        clearNotifications,
        addMango,
        updateMango,
        deleteMango,
        totalAmount,
        totalItems,
        unreadCount,
        customerOrders,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within AppProvider');
  }
  return context;
}
