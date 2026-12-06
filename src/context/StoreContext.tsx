import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { DB_VERSION, INITIAL_DATABASE } from '../data/seed';
import {
  Address,
  AppDatabase,
  AppNotification,
  AuthSession,
  BusinessSettings,
  CartItem,
  Category,
  Collection,
  Coupon,
  Employee,
  InvoiceRecord,
  Order,
  OrderItem,
  OrderStatus,
  PaymentMethod,
  PaymentRecord,
  PaymentStatus,
  Product,
  ReturnRequest,
  ShippingInfo,
  UserRole,
  WebsiteSettings,
} from '../types';
import { ALLOWED_STATUS_TRANSITIONS } from '../utils/format';

const STORAGE_DB_KEY = 'maahavira_gold_db_v1';
const STORAGE_CART_KEY = 'maahavira_gold_cart_v1';
const STORAGE_WISHLIST_KEY = 'maahavira_gold_wishlist_v1';
const STORAGE_AUTH_KEY = 'maahavira_gold_auth_v1';
const STORAGE_RECENT_KEY = 'maahavira_gold_recent_v1';

export interface ToastItem {
  id: string;
  type: 'success' | 'error' | 'info';
  message: string;
}

export const DEMO_ACCOUNTS: Record<UserRole, { email: string; password: string; name: string; userId: string }> = {
  admin: {
    email: 'admin@demo.example',
    password: 'AdminDemo123!',
    name: 'Saroj Metal Owner (Demo)',
    userId: 'admin-demo-1',
  },
  employee: {
    email: 'employee@demo.example',
    password: 'EmployeeDemo123!',
    name: 'Rohan Kulkarni',
    userId: 'emp-demo-1',
  },
  customer: {
    email: 'customer@demo.example',
    password: 'CustomerDemo123!',
    name: 'Aarav Mehta',
    userId: 'cust-demo-1',
  },
};

function loadInitialDb(): AppDatabase {
  try {
    const raw = localStorage.getItem(STORAGE_DB_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as AppDatabase;
      if (parsed && parsed.version === DB_VERSION && Array.isArray(parsed.products) && parsed.products.length > 0) {
        return parsed;
      }
    }
  } catch {
    // Fallback to initial seed
  }
  return INITIAL_DATABASE;
}

function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

interface PlaceOrderPayload {
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: Address;
  billingAddress: Address;
  shippingMethod: 'Standard' | 'Express';
  paymentMethod: PaymentMethod;
  couponCode?: string;
  simulateOutcome: 'success' | 'failed' | 'cancelled';
  idempotencyKey: string;
}

interface StoreContextValue {
  db: AppDatabase;
  auth: AuthSession | null;
  cart: CartItem[];
  wishlist: string[];
  recentlyViewed: string[];
  isCartDrawerOpen: boolean;
  setIsCartDrawerOpen: (open: boolean) => void;
  toasts: ToastItem[];
  showToast: (message: string, type?: ToastItem['type']) => void;
  dismissToast: (id: string) => void;

  // Auth
  loginDemo: (role: UserRole) => AuthSession;
  loginWithCredentials: (
    email: string,
    password: string,
    expectedRole?: UserRole
  ) => { ok: boolean; error?: string; session?: AuthSession };
  registerCustomer: (data: {
    fullName: string;
    email: string;
    phone: string;
  }) => { ok: boolean; error?: string };
  logout: () => void;

  // Cart & Wishlist
  addToCart: (productId: string, variantId: string, quantity?: number, openDrawer?: boolean) => boolean;
  updateCartQty: (productId: string, variantId: string, quantity: number) => void;
  removeFromCart: (productId: string, variantId: string) => void;
  moveToWishlist: (productId: string, variantId: string) => void;
  toggleWishlist: (productId: string) => void;
  clearCart: () => void;
  recordProductView: (productId: string) => void;

  // Coupons
  validateCoupon: (code: string, subtotal: number) => { valid: boolean; discount: number; message: string; coupon?: Coupon };
  addCoupon: (coupon: Omit<Coupon, 'id' | 'usedCount'>) => { ok: boolean; error?: string };
  toggleCoupon: (couponId: string) => void;
  deleteCoupon: (couponId: string) => void;

  // Checkout & Orders
  placeOrder: (payload: PlaceOrderPayload) => { ok: boolean; order?: Order; error?: string };
  updateOrderStatus: (orderId: string, nextStatus: OrderStatus, note?: string) => { ok: boolean; error?: string };
  assignOrderEmployee: (orderId: string, employeeId: string) => void;
  toggleOrderPackingItem: (orderId: string, variantId: string) => void;
  completeOrderPacking: (orderId: string) => { ok: boolean; error?: string };
  dispatchOrder: (orderId: string, shippingInfo: ShippingInfo) => { ok: boolean; error?: string };
  recordManualRefund: (orderId: string) => void;
  markCodCollected: (orderId: string) => void;

  // Returns
  submitReturnRequest: (data: {
    orderId: string;
    type: 'Return' | 'Cancellation';
    reason: string;
  }) => { ok: boolean; error?: string };
  employeeUpdateReturn: (
    returnId: string,
    data: { itemsReceived: boolean; employeeNotes: string }
  ) => { ok: boolean; error?: string };
  adminReviewReturn: (
    returnId: string,
    decision: 'Approved' | 'Rejected' | 'Completed',
    options: { restock: boolean; refund: boolean; adminNotes: string }
  ) => { ok: boolean; error?: string };

  // Products, Categories, Collections
  addProduct: (product: Omit<Product, 'id' | 'slug' | 'updatedAt'>) => { ok: boolean; error?: string; product?: Product };
  updateProduct: (productId: string, updates: Partial<Product>) => { ok: boolean; error?: string };
  deleteProduct: (productId: string) => void;
  addCategory: (cat: Omit<Category, 'id'>) => void;
  updateCategory: (catId: string, updates: Partial<Category>) => void;
  deleteCategory: (catId: string, reassignToSlug?: string) => { ok: boolean; error?: string };
  addCollection: (col: Omit<Collection, 'id'>) => void;
  updateCollection: (colId: string, updates: Partial<Collection>) => void;
  deleteCollection: (colId: string) => void;

  // Inventory
  adjustStock: (productId: string, variantId: string, delta: number, reason: string) => { ok: boolean; error?: string };

  // Employees & Customers
  addEmployee: (emp: Omit<Employee, 'id' | 'createdAt'>) => { ok: boolean; error?: string };
  updateEmployee: (empId: string, updates: Partial<Employee>) => void;
  updateCustomerProfile: (customerId: string, updates: { fullName: string; phone: string }) => void;
  addCustomerAddress: (customerId: string, addr: Omit<Address, 'id'>) => void;
  deleteCustomerAddress: (customerId: string, addrId: string) => void;
  setDefaultAddress: (customerId: string, addrId: string) => void;

  // Settings & Notifications
  updateWebsiteSettings: (updates: Partial<WebsiteSettings>) => void;
  updateBusinessSettings: (updates: Partial<BusinessSettings>) => void;
  markNotificationRead: (notifId: string) => void;
  markAllNotificationsRead: (role: UserRole, userId?: string) => void;
  resetDemoData: () => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [db, setDb] = useState<AppDatabase>(loadInitialDb);
  const [cart, setCart] = useState<CartItem[]>(() => loadJson(STORAGE_CART_KEY, []));
  const [wishlist, setWishlist] = useState<string[]>(() => loadJson(STORAGE_WISHLIST_KEY, ['prod-sm77', 'prod-sm04']));
  const [auth, setAuth] = useState<AuthSession | null>(() => loadJson(STORAGE_AUTH_KEY, null));
  const [recentlyViewed, setRecentlyViewed] = useState<string[]>(() => loadJson(STORAGE_RECENT_KEY, ['prod-sm01', 'prod-sm77', 'prod-sm31']));
  const [isCartDrawerOpen, setIsCartDrawerOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [processedKeys, setProcessedKeys] = useState<string[]>([]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_DB_KEY, JSON.stringify(db));
    } catch {
      // ignore storage quota edge cases
    }
  }, [db]);

  useEffect(() => {
    localStorage.setItem(STORAGE_CART_KEY, JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem(STORAGE_WISHLIST_KEY, JSON.stringify(wishlist));
  }, [wishlist]);

  useEffect(() => {
    if (auth) {
      localStorage.setItem(STORAGE_AUTH_KEY, JSON.stringify(auth));
    } else {
      localStorage.removeItem(STORAGE_AUTH_KEY);
    }
  }, [auth]);

  useEffect(() => {
    localStorage.setItem(STORAGE_RECENT_KEY, JSON.stringify(recentlyViewed));
  }, [recentlyViewed]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback((message: string, type: ToastItem['type'] = 'success') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { id, type, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3500);
  }, []);

  const pushActivity = (
    prev: AppDatabase,
    action: string,
    details: string,
    actorName: string,
    actorRole: UserRole | 'system'
  ) => [
    {
      id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      actorName,
      actorRole,
      action,
      details,
      createdAt: new Date().toISOString(),
    },
    ...prev.activityLogs.slice(0, 49),
  ];

  const makeNotif = (n: Omit<AppNotification, 'id' | 'isRead' | 'createdAt'>): AppNotification => ({
    ...n,
    id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    isRead: false,
    createdAt: new Date().toISOString(),
  });

  // AUTH
  const loginDemo = useCallback(
    (role: UserRole): AuthSession => {
      const acct = DEMO_ACCOUNTS[role];
      const session: AuthSession = {
        role,
        userId: acct.userId,
        name: acct.name,
        email: acct.email,
      };
      setAuth(session);
      showToast(`Signed in as ${acct.name} (${role.toUpperCase()} Demo)`, 'info');
      return session;
    },
    [showToast]
  );

  const loginWithCredentials = useCallback(
    (email: string, password: string, expectedRole?: UserRole) => {
      const normalized = email.trim().toLowerCase();
      // Check fixed demo accounts first
      for (const roleKey of ['admin', 'employee', 'customer'] as UserRole[]) {
        const acct = DEMO_ACCOUNTS[roleKey];
        if (acct.email === normalized && acct.password === password) {
          if (expectedRole && expectedRole !== roleKey) {
            return { ok: false, error: `These credentials belong to the ${roleKey} portal.` };
          }
          const session: AuthSession = {
            role: roleKey,
            userId: acct.userId,
            name: acct.name,
            email: acct.email,
          };
          setAuth(session);
          showToast(`Welcome back, ${session.name}`, 'success');
          return { ok: true, session };
        }
      }
      // Check registered demo customers or employees by email (demo auth)
      if (!expectedRole || expectedRole === 'customer') {
        const foundCust = db.customers.find((c) => c.email.toLowerCase() === normalized);
        if (foundCust && password.length >= 6) {
          if (foundCust.status === 'Inactive') {
            return { ok: false, error: 'This customer account is inactive.' };
          }
          const session: AuthSession = {
            role: 'customer',
            userId: foundCust.id,
            name: foundCust.fullName,
            email: foundCust.email,
          };
          setAuth(session);
          showToast(`Welcome back, ${session.name}`, 'success');
          return { ok: true, session };
        }
      }
      if (!expectedRole || expectedRole === 'employee') {
        const foundEmp = db.employees.find((e) => e.email.toLowerCase() === normalized);
        if (foundEmp && password === DEMO_ACCOUNTS.employee.password) {
          if (foundEmp.status === 'Inactive') {
            return { ok: false, error: 'Your employee account has been deactivated by the administrator.' };
          }
          const session: AuthSession = {
            role: 'employee',
            userId: foundEmp.id,
            name: foundEmp.fullName,
            email: foundEmp.email,
          };
          setAuth(session);
          showToast(`Signed in as ${session.name}`, 'success');
          return { ok: true, session };
        }
      }
      return { ok: false, error: 'Invalid credentials. Use the provided demonstration login details.' };
    },
    [db.customers, db.employees, showToast]
  );

  const registerCustomer = useCallback(
    (data: { fullName: string; email: string; phone: string }) => {
      const normalized = data.email.trim().toLowerCase();
      if (db.customers.some((c) => c.email.toLowerCase() === normalized)) {
        return { ok: false, error: 'An account with this email already exists.' };
      }
      const newCust = {
        id: `cust-${Date.now()}`,
        fullName: data.fullName.trim(),
        email: normalized,
        phone: data.phone.trim(),
        status: 'Active' as const,
        addresses: [],
        createdAt: new Date().toISOString(),
      };
      setDb((prev) => ({
        ...prev,
        customers: [newCust, ...prev.customers],
        activityLogs: pushActivity(prev, 'Customer Registered', `${newCust.fullName} registered a demo account.`, newCust.fullName, 'customer'),
      }));
      setAuth({
        role: 'customer',
        userId: newCust.id,
        name: newCust.fullName,
        email: newCust.email,
      });
      showToast('Demo account created and signed in.', 'success');
      return { ok: true };
    },
    [db.customers, showToast]
  );

  const logout = useCallback(() => {
    setAuth(null);
    showToast('Signed out.', 'info');
  }, [showToast]);

  // CART & WISHLIST
  const addToCart = useCallback(
    (productId: string, variantId: string, quantity = 1, openDrawer = true) => {
      const product = db.products.find((p) => p.id === productId && p.isActive);
      const variant = product?.variants.find((v) => v.id === variantId);
      if (!product || !variant) {
        showToast('Selected product variant is unavailable.', 'error');
        return false;
      }
      if (variant.stock <= 0) {
        showToast('This variant is currently out of stock.', 'error');
        return false;
      }
      const existing = cart.find((c) => c.productId === productId && c.variantId === variantId);
      const nextQty = (existing?.quantity ?? 0) + quantity;
      if (nextQty > variant.stock) {
        showToast(`Only ${variant.stock} units available in stock.`, 'error');
        return false;
      }
      setCart((prev) => {
        if (existing) {
          return prev.map((c) =>
            c.productId === productId && c.variantId === variantId ? { ...c, quantity: nextQty } : c
          );
        }
        return [...prev, { productId, variantId, quantity }];
      });
      showToast(`Added ${product.name} (${variant.label}) to cart.`);
      if (openDrawer) setIsCartDrawerOpen(true);
      return true;
    },
    [cart, db.products, showToast]
  );

  const updateCartQty = useCallback(
    (productId: string, variantId: string, quantity: number) => {
      if (quantity <= 0) {
        setCart((prev) => prev.filter((c) => !(c.productId === productId && c.variantId === variantId)));
        return;
      }
      const product = db.products.find((p) => p.id === productId);
      const variant = product?.variants.find((v) => v.id === variantId);
      const maxStock = variant?.stock ?? 0;
      if (quantity > maxStock) {
        showToast(`Cannot exceed available stock (${maxStock}).`, 'error');
        return;
      }
      setCart((prev) =>
        prev.map((c) =>
          c.productId === productId && c.variantId === variantId ? { ...c, quantity } : c
        )
      );
    },
    [db.products, showToast]
  );

  const removeFromCart = useCallback((productId: string, variantId: string) => {
    setCart((prev) => prev.filter((c) => !(c.productId === productId && c.variantId === variantId)));
  }, []);

  const toggleWishlist = useCallback(
    (productId: string) => {
      setWishlist((prev) => {
        const exists = prev.includes(productId);
        showToast(exists ? 'Removed from wishlist.' : 'Saved to wishlist.', 'info');
        return exists ? prev.filter((id) => id !== productId) : [productId, ...prev];
      });
    },
    [showToast]
  );

  const moveToWishlist = useCallback(
    (productId: string, variantId: string) => {
      setWishlist((prev) => (prev.includes(productId) ? prev : [productId, ...prev]));
      setCart((prev) => prev.filter((c) => !(c.productId === productId && c.variantId === variantId)));
      showToast('Moved item to wishlist.', 'info');
    },
    [showToast]
  );

  const clearCart = useCallback(() => setCart([]), []);

  const recordProductView = useCallback((productId: string) => {
    setRecentlyViewed((prev) => [productId, ...prev.filter((id) => id !== productId)].slice(0, 8));
  }, []);

  // COUPONS
  const validateCoupon = useCallback(
    (code: string, subtotal: number) => {
      const normalized = code.trim().toUpperCase();
      if (!normalized) return { valid: false, discount: 0, message: 'Enter a coupon code.' };
      const coupon = db.coupons.find((c) => c.code.toUpperCase() === normalized);
      if (!coupon) return { valid: false, discount: 0, message: 'Invalid coupon code.' };
      if (!coupon.isActive) return { valid: false, discount: 0, message: 'This coupon is currently inactive.' };
      if (new Date(coupon.expiryDate) < new Date()) return { valid: false, discount: 0, message: 'This coupon has expired.' };
      if (coupon.usedCount >= coupon.usageLimit) return { valid: false, discount: 0, message: 'Coupon usage limit reached.' };
      if (subtotal < coupon.minOrderValue) {
        return { valid: false, discount: 0, message: `Minimum order value of ₹${coupon.minOrderValue} required.` };
      }
      let discount = coupon.type === 'percentage' ? Math.round((subtotal * coupon.value) / 100) : coupon.value;
      if (coupon.maxDiscount && discount > coupon.maxDiscount) {
        discount = coupon.maxDiscount;
      }
      discount = Math.min(discount, subtotal);
      return { valid: true, discount, message: `Coupon ${coupon.code} applied (-₹${discount})`, coupon };
    },
    [db.coupons]
  );

  const addCoupon = useCallback(
    (coupon: Omit<Coupon, 'id' | 'usedCount'>) => {
      const code = coupon.code.trim().toUpperCase();
      if (db.coupons.some((c) => c.code.toUpperCase() === code)) {
        return { ok: false, error: 'Coupon code already exists.' };
      }
      setDb((prev) => ({
        ...prev,
        coupons: [{ ...coupon, code, id: `coup-${Date.now()}`, usedCount: 0 }, ...prev.coupons],
      }));
      showToast(`Coupon ${code} created.`);
      return { ok: true };
    },
    [db.coupons, showToast]
  );

  const toggleCoupon = useCallback((couponId: string) => {
    setDb((prev) => ({
      ...prev,
      coupons: prev.coupons.map((c) => (c.id === couponId ? { ...c, isActive: !c.isActive } : c)),
    }));
  }, []);

  const deleteCoupon = useCallback((couponId: string) => {
    setDb((prev) => ({
      ...prev,
      coupons: prev.coupons.filter((c) => c.id !== couponId),
    }));
  }, []);

  // PLACE ORDER
  const placeOrder = useCallback(
    (payload: PlaceOrderPayload) => {
      if (!auth || auth.role !== 'customer') {
        return { ok: false, error: 'Please sign in as a customer to place an order.' };
      }
      if (processedKeys.includes(payload.idempotencyKey)) {
        return { ok: false, error: 'This order submission was already processed.' };
      }
      if (cart.length === 0) {
        return { ok: false, error: 'Your cart is empty.' };
      }

      // Check stock availability across all items
      const orderItems: OrderItem[] = [];
      let subtotal = 0;
      for (const item of cart) {
        const prod = db.products.find((p) => p.id === item.productId && p.isActive);
        const variant = prod?.variants.find((v) => v.id === item.variantId);
        if (!prod || !variant) {
          return { ok: false, error: 'An item in your cart is no longer available.' };
        }
        if (variant.stock < item.quantity) {
          return { ok: false, error: `Insufficient stock for ${prod.name} (${variant.label}).` };
        }
        const lineTotal = variant.price * item.quantity;
        subtotal += lineTotal;
        orderItems.push({
          productId: prod.id,
          productCode: prod.code,
          productName: prod.name,
          productImage: prod.image,
          variantId: variant.id,
          variantLabel: variant.label,
          quantity: item.quantity,
          unitPrice: variant.price,
          lineTotal,
          packedVerified: false,
        });
      }

      let discountAmount = 0;
      if (payload.couponCode) {
        const res = validateCoupon(payload.couponCode, subtotal);
        if (res.valid) discountAmount = res.discount;
      }

      const afterDiscount = Math.max(0, subtotal - discountAmount);
      const shippingCharge =
        payload.shippingMethod === 'Express'
          ? db.business.expressShippingCharge
          : afterDiscount >= db.business.freeShippingThreshold
          ? 0
          : db.business.standardShippingCharge;

      const taxAmount = db.business.gstEnabled ? Math.round((afterDiscount * db.business.gstRatePercent) / 100) : 0;
      const totalAmount = afterDiscount + shippingCharge + taxAmount;

      const now = new Date().toISOString();
      const orderId = `ord-${Date.now()}`;
      const orderNumber = `MG-2026-${Math.floor(1004 + Math.random() * 8900)}`;

      if (payload.simulateOutcome !== 'success') {
        // Record failed/cancelled simulated payment attempt WITHOUT deducting stock or creating completed order
        const failedPayment = {
          id: `pay-${Date.now()}`,
          transactionId: `DEMO-FAIL-${Math.floor(100000 + Math.random() * 900000)}`,
          orderId: 'UNPLACED',
          orderNumber: 'N/A',
          customerName: payload.customerName,
          method: payload.paymentMethod,
          amount: totalAmount,
          status: 'Failed' as const,
          date: now,
          note:
            payload.simulateOutcome === 'cancelled'
              ? 'Simulated payment cancelled by user'
              : 'Simulated payment gateway failure',
        };
        setDb((prev) => ({
          ...prev,
          payments: [failedPayment, ...prev.payments],
          activityLogs: pushActivity(
            prev,
            'Simulated Payment Failed',
            `${payload.customerName} experienced a simulated ${payload.simulateOutcome} payment (${payload.paymentMethod}).`,
            payload.customerName,
            'customer'
          ),
        }));
        return {
          ok: false,
          error:
            payload.simulateOutcome === 'cancelled'
              ? 'Simulated payment was cancelled. No order was created and stock was not deducted.'
              : 'Simulated payment failed. Please retry with another option.',
        };
      }

      setProcessedKeys((prev) => [...prev, payload.idempotencyKey]);

      const paymentStatus: PaymentStatus = payload.paymentMethod === 'COD' ? 'COD Pending' : 'Paid';
      const newOrder: Order = {
        id: orderId,
        orderNumber,
        customerId: auth.userId,
        customerName: payload.customerName,
        customerEmail: payload.customerEmail,
        customerPhone: payload.customerPhone,
        shippingAddress: payload.shippingAddress,
        billingAddress: payload.billingAddress,
        items: orderItems,
        subtotal,
        discountAmount,
        couponCode: payload.couponCode || undefined,
        shippingCharge,
        taxAmount,
        totalAmount,
        paymentMethod: payload.paymentMethod,
        paymentStatus,
        orderStatus: 'Order Placed',
        shippingMethod: payload.shippingMethod,
        timeline: [
          {
            status: 'Order Placed',
            timestamp: now,
            note: `Order placed via ${payload.paymentMethod} (Demo Checkout).`,
            actor: payload.customerName,
          },
        ],
        stockDeducted: true,
        createdAt: now,
        updatedAt: now,
      };

      const newPayment: PaymentRecord = {
        id: `pay-${Date.now()}`,
        transactionId: `DEMO-${payload.paymentMethod.toUpperCase()}-${Math.floor(100000 + Math.random() * 900000)}`,
        orderId,
        orderNumber,
        customerName: payload.customerName,
        method: payload.paymentMethod,
        amount: totalAmount,
        status: paymentStatus,
        date: now,
        note: 'Simulated checkout transaction',
      };

      const newInvoice: InvoiceRecord = {
        id: `inv-${Date.now()}`,
        invoiceNumber: `INV-DEMO-${orderNumber.replace('MG-', '')}`,
        orderId,
        orderNumber,
        issuedAt: now,
        customerName: payload.customerName,
        customerEmail: payload.customerEmail,
        customerPhone: payload.customerPhone,
        billingAddress: payload.billingAddress,
        items: orderItems,
        subtotal,
        discountAmount,
        shippingCharge,
        taxAmount,
        totalAmount,
        paymentMethod: payload.paymentMethod,
        paymentStatus,
      };

      setDb((prev) => {
        const invTx = [...prev.inventoryTransactions];
        const lowNotifs: AppNotification[] = [];

        const updatedProducts = prev.products.map((prod) => {
          const matchingItems = orderItems.filter((oi) => oi.productId === prod.id);
          if (matchingItems.length === 0) return prod;
          return {
            ...prod,
            updatedAt: now,
            variants: prod.variants.map((variant) => {
              const oi = matchingItems.find((m) => m.variantId === variant.id);
              if (!oi) return variant;
              const previousStock = variant.stock;
              const newStock = Math.max(0, previousStock - oi.quantity);
              invTx.unshift({
                id: `invtx-${Date.now()}-${variant.id}`,
                productId: prod.id,
                productCode: prod.code,
                productName: prod.name,
                variantId: variant.id,
                variantLabel: variant.label,
                change: -oi.quantity,
                previousStock,
                newStock,
                reason: `Order ${orderNumber} placement`,
                actorName: payload.customerName,
                actorRole: 'customer',
                createdAt: now,
              });
              if (newStock === 0) {
                lowNotifs.push(
                  makeNotif({
                    targetRole: 'admin',
                    title: `Out of Stock: ${prod.code}`,
                    message: `${prod.name} (${variant.label}) reached 0 units after order ${orderNumber}.`,
                    channel: 'In-App',
                    link: '/admin/inventory',
                  })
                );
              } else if (newStock <= variant.lowStockThreshold) {
                lowNotifs.push(
                  makeNotif({
                    targetRole: 'admin',
                    title: `Low Stock Alert: ${prod.code}`,
                    message: `${prod.name} (${variant.label}) has ${newStock} units remaining.`,
                    channel: 'In-App',
                    link: '/admin/inventory',
                  })
                );
              }
              return { ...variant, stock: newStock };
            }),
          };
        });

        const updatedCoupons = payload.couponCode
          ? prev.coupons.map((c) =>
              c.code.toUpperCase() === payload.couponCode?.toUpperCase()
                ? { ...c, usedCount: c.usedCount + 1 }
                : c
            )
          : prev.coupons;

        const notifs: AppNotification[] = [
          makeNotif({
            targetRole: 'customer',
            targetUserId: auth.userId,
            title: `Order ${orderNumber} Placed`,
            message: `Thank you! Your demonstration order ${orderNumber} for ₹${totalAmount} has been placed.`,
            channel: prev.business.emailNotificationsSimulated ? 'Simulated Email' : 'In-App',
            link: `/account/orders/${orderId}`,
          }),
          makeNotif({
            targetRole: 'admin',
            title: `New Order ${orderNumber}`,
            message: `${payload.customerName} placed order ${orderNumber} (₹${totalAmount}). Assign an employee for processing.`,
            channel: 'In-App',
            link: `/admin/orders/${orderId}`,
          }),
          ...lowNotifs,
        ];

        return {
          ...prev,
          products: updatedProducts,
          orders: [newOrder, ...prev.orders],
          payments: [newPayment, ...prev.payments],
          invoices: [newInvoice, ...prev.invoices],
          inventoryTransactions: invTx,
          coupons: updatedCoupons,
          notifications: [...notifs, ...prev.notifications],
          activityLogs: pushActivity(
            prev,
            'Order Placed',
            `Order ${orderNumber} placed by ${payload.customerName} (₹${totalAmount}).`,
            payload.customerName,
            'customer'
          ),
        };
      });

      setCart([]);
      showToast(`Order ${orderNumber} placed successfully!`);
      return { ok: true, order: newOrder };
    },
    [auth, cart, db.business, db.products, processedKeys, showToast, validateCoupon]
  );

  // ORDER LIFECYCLE
  const updateOrderStatus = useCallback(
    (orderId: string, nextStatus: OrderStatus, note?: string) => {
      const target = db.orders.find((o) => o.id === orderId);
      if (!target) return { ok: false, error: 'Order not found.' };
      const allowed = ALLOWED_STATUS_TRANSITIONS[target.orderStatus];
      if (!allowed.includes(nextStatus)) {
        return {
          ok: false,
          error: `Cannot transition order from "${target.orderStatus}" to "${nextStatus}".`,
        };
      }

      const now = new Date().toISOString();
      const actorName = auth?.name || 'System';
      const actorRole = auth?.role || 'system';

      setDb((prev) => {
        let updatedProducts = prev.products;
        const invTx = [...prev.inventoryTransactions];
        let stockDeducted = target.stockDeducted;

        // Restore stock once on cancellation if deducted
        if (nextStatus === 'Cancelled' && target.stockDeducted) {
          stockDeducted = false;
          updatedProducts = prev.products.map((prod) => {
            const matching = target.items.filter((i) => i.productId === prod.id);
            if (!matching.length) return prod;
            return {
              ...prod,
              updatedAt: now,
              variants: prod.variants.map((v) => {
                const m = matching.find((i) => i.variantId === v.id);
                if (!m) return v;
                const previousStock = v.stock;
                const newStock = previousStock + m.quantity;
                invTx.unshift({
                  id: `invtx-${Date.now()}-${v.id}`,
                  productId: prod.id,
                  productCode: prod.code,
                  productName: prod.name,
                  variantId: v.id,
                  variantLabel: v.label,
                  change: m.quantity,
                  previousStock,
                  newStock,
                  reason: `Stock restored on order ${target.orderNumber} cancellation`,
                  actorName,
                  actorRole,
                  createdAt: now,
                });
                return { ...v, stock: newStock };
              }),
            };
          });
        }

        const updatedOrders = prev.orders.map((o) =>
          o.id === orderId
            ? {
                ...o,
                orderStatus: nextStatus,
                stockDeducted,
                paymentStatus:
                  nextStatus === 'Delivered' && o.paymentMethod === 'COD' ? 'COD Collected' : o.paymentStatus,
                updatedAt: now,
                timeline: [
                  ...o.timeline,
                  {
                    status: nextStatus,
                    timestamp: now,
                    note: note || `Order marked as ${nextStatus}.`,
                    actor: actorName,
                  },
                ],
              }
            : o
        );

        const updatedPayments =
          nextStatus === 'Delivered' && target.paymentMethod === 'COD'
            ? prev.payments.map((p) => (p.orderId === orderId ? { ...p, status: 'COD Collected' as const } : p))
            : prev.payments;

        const custNotif = makeNotif({
          targetRole: 'customer',
          targetUserId: target.customerId,
          title: `Order ${target.orderNumber}: ${nextStatus}`,
          message: note || `Your order ${target.orderNumber} is now ${nextStatus}.`,
          channel: 'In-App',
          link: `/account/orders/${orderId}`,
        });

        const adminNotifs =
          actorRole === 'employee'
            ? [
                makeNotif({
                  targetRole: 'admin',
                  title: `Employee Update: ${target.orderNumber}`,
                  message: `${actorName} updated ${target.orderNumber} to ${nextStatus}.`,
                  channel: 'In-App',
                  link: `/admin/orders/${orderId}`,
                }),
              ]
            : [];

        return {
          ...prev,
          products: updatedProducts,
          orders: updatedOrders,
          payments: updatedPayments,
          inventoryTransactions: invTx,
          notifications: [custNotif, ...adminNotifs, ...prev.notifications],
          activityLogs: pushActivity(
            prev,
            `Order ${nextStatus}`,
            `${target.orderNumber} updated to ${nextStatus}.`,
            actorName,
            actorRole
          ),
        };
      });

      showToast(`Order ${target.orderNumber} marked as ${nextStatus}.`);
      return { ok: true };
    },
    [auth, db.orders, showToast]
  );

  const assignOrderEmployee = useCallback(
    (orderId: string, employeeId: string) => {
      const emp = db.employees.find((e) => e.id === employeeId);
      const ord = db.orders.find((o) => o.id === orderId);
      if (!emp || !ord) return;
      const now = new Date().toISOString();

      setDb((prev) => ({
        ...prev,
        orders: prev.orders.map((o) => {
          if (o.id !== orderId) return o;
          const shouldConfirm = o.orderStatus === 'Order Placed';
          const nextStatus: OrderStatus = shouldConfirm ? 'Confirmed' : o.orderStatus;
          return {
            ...o,
            assignedEmployeeId: employeeId,
            orderStatus: nextStatus,
            updatedAt: now,
            timeline: shouldConfirm
              ? [
                  ...o.timeline,
                  {
                    status: 'Confirmed',
                    timestamp: now,
                    note: `Confirmed and assigned to ${emp.fullName}.`,
                    actor: auth?.name || 'Admin',
                  },
                ]
              : o.timeline,
          };
        }),
        notifications: [
          makeNotif({
            targetRole: 'employee',
            targetUserId: employeeId,
            title: `New Assigned Order ${ord.orderNumber}`,
            message: `Order ${ord.orderNumber} (${ord.items.length} items) has been assigned to you.`,
            channel: 'In-App',
            link: `/employee/orders/${orderId}`,
          }),
          makeNotif({
            targetRole: 'customer',
            targetUserId: ord.customerId,
            title: `Order ${ord.orderNumber} Confirmed`,
            message: `Your order ${ord.orderNumber} has been confirmed and assigned for processing.`,
            channel: 'In-App',
            link: `/account/orders/${orderId}`,
          }),
          ...prev.notifications,
        ],
        activityLogs: pushActivity(
          prev,
          'Order Assigned',
          `Assigned ${ord.orderNumber} to ${emp.fullName}.`,
          auth?.name || 'Admin',
          auth?.role || 'admin'
        ),
      }));
      showToast(`Order ${ord.orderNumber} assigned to ${emp.fullName}.`);
    },
    [auth, db.employees, db.orders, showToast]
  );

  const toggleOrderPackingItem = useCallback((orderId: string, variantId: string) => {
    setDb((prev) => ({
      ...prev,
      orders: prev.orders.map((o) =>
        o.id === orderId
          ? {
              ...o,
              items: o.items.map((it) =>
                it.variantId === variantId ? { ...it, packedVerified: !it.packedVerified } : it
              ),
            }
          : o
      ),
    }));
  }, []);

  const completeOrderPacking = useCallback(
    (orderId: string) => {
      const ord = db.orders.find((o) => o.id === orderId);
      if (!ord) return { ok: false, error: 'Order not found.' };
      if (!ord.items.every((i) => i.packedVerified)) {
        return { ok: false, error: 'Please verify every item in the packing checklist first.' };
      }
      if (ord.orderStatus === 'Confirmed') {
        // Auto move Confirmed -> Processing -> Packed cleanly
        const now = new Date().toISOString();
        const actorName = auth?.name || 'Employee';
        setDb((prev) => ({
          ...prev,
          orders: prev.orders.map((o) =>
            o.id === orderId
              ? {
                  ...o,
                  orderStatus: 'Packed',
                  updatedAt: now,
                  timeline: [
                    ...o.timeline,
                    { status: 'Processing', timestamp: now, note: 'Picked and verified.', actor: actorName },
                    { status: 'Packed', timestamp: now, note: 'Packing checklist completed.', actor: actorName },
                  ],
                }
              : o
          ),
          notifications: [
            makeNotif({
              targetRole: 'customer',
              targetUserId: ord.customerId,
              title: `Order ${ord.orderNumber} Packed`,
              message: `All items in order ${ord.orderNumber} have been verified and packed.`,
              channel: 'In-App',
              link: `/account/orders/${orderId}`,
            }),
            ...prev.notifications,
          ],
          activityLogs: pushActivity(
            prev,
            'Order Packed',
            `${ord.orderNumber} packing verified by ${actorName}.`,
            actorName,
            auth?.role || 'employee'
          ),
        }));
        showToast(`Order ${ord.orderNumber} marked as Packed.`);
        return { ok: true };
      }
      return updateOrderStatus(orderId, 'Packed', 'Packing checklist verified and sealed.');
    },
    [auth, db.orders, showToast, updateOrderStatus]
  );

  const dispatchOrder = useCallback(
    (orderId: string, shippingInfo: ShippingInfo) => {
      const ord = db.orders.find((o) => o.id === orderId);
      if (!ord) return { ok: false, error: 'Order not found.' };
      if (!shippingInfo.courierName || !shippingInfo.trackingNumber) {
        return { ok: false, error: 'Courier name and tracking number are required.' };
      }
      if (ord.orderStatus !== 'Packed') {
        return { ok: false, error: 'Order must be in Packed state before dispatch.' };
      }
      const now = new Date().toISOString();
      const actorName = auth?.name || 'Employee';

      setDb((prev) => ({
        ...prev,
        orders: prev.orders.map((o) =>
          o.id === orderId
            ? {
                ...o,
                orderStatus: 'Dispatched',
                shippingInfo,
                updatedAt: now,
                timeline: [
                  ...o.timeline,
                  {
                    status: 'Dispatched',
                    timestamp: now,
                    note: `Dispatched via ${shippingInfo.courierName} (Tracking: ${shippingInfo.trackingNumber}).`,
                    actor: actorName,
                  },
                ],
              }
            : o
        ),
        notifications: [
          makeNotif({
            targetRole: 'customer',
            targetUserId: ord.customerId,
            title: `Order ${ord.orderNumber} Dispatched`,
            message: `Dispatched via ${shippingInfo.courierName}. Tracking #: ${shippingInfo.trackingNumber}`,
            channel: 'In-App',
            link: `/account/orders/${orderId}`,
          }),
          makeNotif({
            targetRole: 'admin',
            title: `Order ${ord.orderNumber} Dispatched`,
            message: `${actorName} dispatched ${ord.orderNumber} via ${shippingInfo.courierName}.`,
            channel: 'In-App',
            link: `/admin/orders/${orderId}`,
          }),
          ...prev.notifications,
        ],
        activityLogs: pushActivity(
          prev,
          'Order Dispatched',
          `${ord.orderNumber} dispatched via ${shippingInfo.courierName} (${shippingInfo.trackingNumber}).`,
          actorName,
          auth?.role || 'employee'
        ),
      }));
      showToast(`Order ${ord.orderNumber} dispatched!`);
      return { ok: true };
    },
    [auth, db.orders, showToast]
  );

  const recordManualRefund = useCallback(
    (orderId: string) => {
      const ord = db.orders.find((o) => o.id === orderId);
      if (!ord || ord.paymentStatus === 'Refunded') return;
      setDb((prev) => ({
        ...prev,
        orders: prev.orders.map((o) => (o.id === orderId ? { ...o, paymentStatus: 'Refunded' } : o)),
        payments: prev.payments.map((p) => (p.orderId === orderId ? { ...p, status: 'Refunded' } : p)),
        activityLogs: pushActivity(
          prev,
          'Refund Recorded',
          `Manual simulated refund recorded for ${ord.orderNumber}.`,
          auth?.name || 'Admin',
          'admin'
        ),
      }));
      showToast(`Simulated refund recorded for ${ord.orderNumber}.`);
    },
    [auth, db.orders, showToast]
  );

  const markCodCollected = useCallback(
    (orderId: string) => {
      const ord = db.orders.find((o) => o.id === orderId);
      if (!ord) return;
      setDb((prev) => ({
        ...prev,
        orders: prev.orders.map((o) => (o.id === orderId ? { ...o, paymentStatus: 'COD Collected' } : o)),
        payments: prev.payments.map((p) => (p.orderId === orderId ? { ...p, status: 'COD Collected' } : p)),
      }));
      showToast(`COD marked as collected for ${ord.orderNumber}.`);
    },
    [db.orders, showToast]
  );

  // RETURNS
  const submitReturnRequest = useCallback(
    (data: { orderId: string; type: 'Return' | 'Cancellation'; reason: string }) => {
      if (!auth || auth.role !== 'customer') {
        return { ok: false, error: 'Customer sign-in required.' };
      }
      const ord = db.orders.find((o) => o.id === data.orderId && o.customerId === auth.userId);
      if (!ord) return { ok: false, error: 'Order not found.' };
      if (db.returns.some((r) => r.orderId === ord.id && r.status !== 'Rejected')) {
        return { ok: false, error: 'A request for this order already exists.' };
      }
      const now = new Date().toISOString();
      const newReq: ReturnRequest = {
        id: `ret-${Date.now()}`,
        type: data.type,
        orderId: ord.id,
        orderNumber: ord.orderNumber,
        customerId: auth.userId,
        customerName: ord.customerName,
        reason: data.reason.trim(),
        status: 'Requested',
        refundStatus: ord.paymentStatus === 'Paid' || ord.paymentStatus === 'COD Collected' ? 'Pending' : 'Not Applicable',
        restocked: false,
        itemsReceived: false,
        createdAt: now,
        updatedAt: now,
      };
      setDb((prev) => ({
        ...prev,
        returns: [newReq, ...prev.returns],
        notifications: [
          makeNotif({
            targetRole: 'admin',
            title: `New ${data.type} Request (${ord.orderNumber})`,
            message: `${ord.customerName} requested a ${data.type.toLowerCase()} for ${ord.orderNumber}.`,
            channel: 'In-App',
            link: '/admin/returns',
          }),
          ...prev.notifications,
        ],
        activityLogs: pushActivity(
          prev,
          `${data.type} Requested`,
          `${ord.customerName} submitted a ${data.type.toLowerCase()} request for ${ord.orderNumber}.`,
          auth.name,
          'customer'
        ),
      }));
      showToast(`${data.type} request submitted for review.`);
      return { ok: true };
    },
    [auth, db.orders, db.returns, showToast]
  );

  const employeeUpdateReturn = useCallback(
    (returnId: string, data: { itemsReceived: boolean; employeeNotes: string }) => {
      if (!auth || auth.role !== 'employee') return { ok: false, error: 'Unauthorized.' };
      const req = db.returns.find((r) => r.id === returnId);
      if (!req) return { ok: false, error: 'Request not found.' };
      const now = new Date().toISOString();

      setDb((prev) => ({
        ...prev,
        returns: prev.returns.map((r) =>
          r.id === returnId
            ? {
                ...r,
                itemsReceived: data.itemsReceived,
                employeeNotes: data.employeeNotes,
                status: r.status === 'Requested' ? 'Under Review' : r.status,
                updatedAt: now,
              }
            : r
        ),
        notifications: [
          makeNotif({
            targetRole: 'admin',
            title: `Return Forwarded (${req.orderNumber})`,
            message: `${auth.name} updated return inspection for ${req.orderNumber}.`,
            channel: 'In-App',
            link: '/admin/returns',
          }),
          ...prev.notifications,
        ],
      }));
      showToast('Return notes updated and forwarded to Admin.');
      return { ok: true };
    },
    [auth, db.returns, showToast]
  );

  const adminReviewReturn = useCallback(
    (
      returnId: string,
      decision: 'Approved' | 'Rejected' | 'Completed',
      options: { restock: boolean; refund: boolean; adminNotes: string }
    ) => {
      if (!auth || auth.role !== 'admin') return { ok: false, error: 'Admin access required.' };
      const req = db.returns.find((r) => r.id === returnId);
      const ord = db.orders.find((o) => o.id === req?.orderId);
      if (!req || !ord) return { ok: false, error: 'Return request or order not found.' };
      const now = new Date().toISOString();

      setDb((prev) => {
        let updatedProducts = prev.products;
        const invTx = [...prev.inventoryTransactions];
        let didRestock = req.restocked;

        // Prevent duplicate restock
        if (options.restock && !req.restocked && (decision === 'Approved' || decision === 'Completed')) {
          didRestock = true;
          updatedProducts = prev.products.map((prod) => {
            const matching = ord.items.filter((i) => i.productId === prod.id);
            if (!matching.length) return prod;
            return {
              ...prod,
              updatedAt: now,
              variants: prod.variants.map((v) => {
                const m = matching.find((i) => i.variantId === v.id);
                if (!m) return v;
                const prevStock = v.stock;
                const nextStock = prevStock + m.quantity;
                invTx.unshift({
                  id: `invtx-${Date.now()}-${v.id}`,
                  productId: prod.id,
                  productCode: prod.code,
                  productName: prod.name,
                  variantId: v.id,
                  variantLabel: v.label,
                  change: m.quantity,
                  previousStock: prevStock,
                  newStock: nextStock,
                  reason: `Restocked from approved return (${ord.orderNumber})`,
                  actorName: auth.name,
                  actorRole: 'admin',
                  createdAt: now,
                });
                return { ...v, stock: nextStock };
              }),
            };
          });
        }

        // Prevent duplicate refund
        const nextRefundStatus =
          req.refundStatus === 'Refunded'
            ? 'Refunded'
            : options.refund && (decision === 'Approved' || decision === 'Completed')
            ? 'Refunded'
            : decision === 'Rejected'
            ? 'Not Applicable'
            : req.refundStatus;

        const updatedOrders =
          nextRefundStatus === 'Refunded' || req.type === 'Cancellation'
            ? prev.orders.map((o) =>
                o.id === ord.id
                  ? {
                      ...o,
                      paymentStatus: nextRefundStatus === 'Refunded' ? ('Refunded' as const) : o.paymentStatus,
                      orderStatus:
                        req.type === 'Cancellation' && (decision === 'Approved' || decision === 'Completed')
                          ? ('Cancelled' as const)
                          : o.orderStatus,
                      updatedAt: now,
                    }
                  : o
              )
            : prev.orders;

        const updatedPayments =
          nextRefundStatus === 'Refunded'
            ? prev.payments.map((p) => (p.orderId === ord.id ? { ...p, status: 'Refunded' as const } : p))
            : prev.payments;

        return {
          ...prev,
          products: updatedProducts,
          orders: updatedOrders,
          payments: updatedPayments,
          inventoryTransactions: invTx,
          returns: prev.returns.map((r) =>
            r.id === returnId
              ? {
                  ...r,
                  status: decision,
                  refundStatus: nextRefundStatus,
                  restocked: didRestock,
                  adminNotes: options.adminNotes,
                  updatedAt: now,
                }
              : r
          ),
          notifications: [
            makeNotif({
              targetRole: 'customer',
              targetUserId: req.customerId,
              title: `${req.type} Request ${decision} (${ord.orderNumber})`,
              message: options.adminNotes || `Your ${req.type.toLowerCase()} request for ${ord.orderNumber} is ${decision}.`,
              channel: 'In-App',
              link: '/account/returns',
            }),
            ...prev.notifications,
          ],
          activityLogs: pushActivity(
            prev,
            `Return ${decision}`,
            `${req.type} for ${ord.orderNumber} marked ${decision}.`,
            auth.name,
            'admin'
          ),
        };
      });

      showToast(`Request marked as ${decision}.`);
      return { ok: true };
    },
    [auth, db.orders, db.returns, showToast]
  );

  // PRODUCT / CATEGORY / COLLECTION CRUD
  const addProduct = useCallback(
    (productData: Omit<Product, 'id' | 'slug' | 'updatedAt'>) => {
      const normalizedCode = productData.code.trim().toUpperCase();
      if (!normalizedCode) return { ok: false, error: 'Product code (SKU) is required.' };
      if (db.products.some((p) => p.code.trim().toUpperCase() === normalizedCode)) {
        return { ok: false, error: `Product code "${normalizedCode}" already exists.` };
      }
      const slugBase = productData.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');
      const newProd: Product = {
        ...productData,
        code: normalizedCode,
        id: `prod-${Date.now()}`,
        slug: `${normalizedCode.toLowerCase().replace(/\s+/g, '')}-${slugBase}`,
        updatedAt: new Date().toISOString(),
      };
      setDb((prev) => ({
        ...prev,
        products: [newProd, ...prev.products],
        activityLogs: pushActivity(prev, 'Product Added', `Added ${newProd.code} — ${newProd.name}.`, auth?.name || 'Admin', 'admin'),
      }));
      showToast(`Product ${newProd.code} added to catalogue.`);
      return { ok: true, product: newProd };
    },
    [auth, db.products, showToast]
  );

  const updateProduct = useCallback(
    (productId: string, updates: Partial<Product>) => {
      if (updates.code) {
        const norm = updates.code.trim().toUpperCase();
        if (db.products.some((p) => p.id !== productId && p.code.trim().toUpperCase() === norm)) {
          return { ok: false, error: `Product code "${norm}" is already in use.` };
        }
      }
      setDb((prev) => ({
        ...prev,
        products: prev.products.map((p) =>
          p.id === productId ? { ...p, ...updates, updatedAt: new Date().toISOString() } : p
        ),
        activityLogs: pushActivity(
          prev,
          'Product Updated',
          `Updated product ${updates.name || productId}.`,
          auth?.name || 'Admin',
          'admin'
        ),
      }));
      showToast('Product updated successfully.');
      return { ok: true };
    },
    [auth, db.products, showToast]
  );

  const deleteProduct = useCallback(
    (productId: string) => {
      const target = db.products.find((p) => p.id === productId);
      setDb((prev) => ({
        ...prev,
        products: prev.products.filter((p) => p.id !== productId),
        activityLogs: pushActivity(
          prev,
          'Product Deleted',
          `Removed ${target?.code || productId} from catalogue.`,
          auth?.name || 'Admin',
          'admin'
        ),
      }));
      showToast('Product deleted.', 'info');
    },
    [auth, db.products, showToast]
  );

  const addCategory = useCallback(
    (cat: Omit<Category, 'id'>) => {
      setDb((prev) => ({
        ...prev,
        categories: [...prev.categories, { ...cat, id: `cat-${Date.now()}` }],
      }));
      showToast(`Category "${cat.name}" created.`);
    },
    [showToast]
  );

  const updateCategory = useCallback(
    (catId: string, updates: Partial<Category>) => {
      setDb((prev) => ({
        ...prev,
        categories: prev.categories.map((c) => (c.id === catId ? { ...c, ...updates } : c)),
      }));
      showToast('Category updated.');
    },
    [showToast]
  );

  const deleteCategory = useCallback(
    (catId: string, reassignToSlug?: string) => {
      const cat = db.categories.find((c) => c.id === catId);
      if (!cat) return { ok: false, error: 'Category not found.' };
      const attached = db.products.filter((p) => p.categorySlug === cat.slug);
      if (attached.length > 0 && !reassignToSlug) {
        return {
          ok: false,
          error: `Cannot delete "${cat.name}" because ${attached.length} products are assigned to it. Reassign them first.`,
        };
      }
      const targetCat = db.categories.find((c) => c.slug === reassignToSlug);
      setDb((prev) => ({
        ...prev,
        products:
          attached.length > 0 && targetCat
            ? prev.products.map((p) =>
                p.categorySlug === cat.slug
                  ? { ...p, categorySlug: targetCat.slug, categoryName: targetCat.name }
                  : p
              )
            : prev.products,
        categories: prev.categories.filter((c) => c.id !== catId),
      }));
      showToast(`Category "${cat.name}" deleted.`);
      return { ok: true };
    },
    [db.categories, db.products, showToast]
  );

  const addCollection = useCallback(
    (col: Omit<Collection, 'id'>) => {
      setDb((prev) => ({
        ...prev,
        collections: [...prev.collections, { ...col, id: `col-${Date.now()}` }],
      }));
      showToast(`Collection "${col.name}" created.`);
    },
    [showToast]
  );

  const updateCollection = useCallback(
    (colId: string, updates: Partial<Collection>) => {
      setDb((prev) => ({
        ...prev,
        collections: prev.collections.map((c) => (c.id === colId ? { ...c, ...updates } : c)),
      }));
      showToast('Collection updated.');
    },
    [showToast]
  );

  const deleteCollection = useCallback(
    (colId: string) => {
      setDb((prev) => ({
        ...prev,
        collections: prev.collections.filter((c) => c.id !== colId),
      }));
      showToast('Collection removed.', 'info');
    },
    [showToast]
  );

  // INVENTORY
  const adjustStock = useCallback(
    (productId: string, variantId: string, delta: number, reason: string) => {
      const prod = db.products.find((p) => p.id === productId);
      const variant = prod?.variants.find((v) => v.id === variantId);
      if (!prod || !variant) return { ok: false, error: 'Variant not found.' };
      const newStock = variant.stock + delta;
      if (newStock < 0) {
        return { ok: false, error: 'Inventory cannot become negative.' };
      }
      const now = new Date().toISOString();
      const actorName = auth?.name || 'Staff';
      const actorRole = auth?.role || 'admin';

      setDb((prev) => {
        const extraNotifs: AppNotification[] = [];
        if (newStock === 0) {
          extraNotifs.push(
            makeNotif({
              targetRole: 'admin',
              title: `Out of Stock: ${prod.code}`,
              message: `${prod.name} (${variant.label}) is now out of stock.`,
              channel: 'In-App',
              link: '/admin/inventory',
            })
          );
        } else if (newStock <= variant.lowStockThreshold) {
          extraNotifs.push(
            makeNotif({
              targetRole: 'admin',
              title: `Low Stock Alert: ${prod.code}`,
              message: `${prod.name} (${variant.label}) has ${newStock} units remaining.`,
              channel: 'In-App',
              link: '/admin/inventory',
            })
          );
        }
        return {
          ...prev,
          products: prev.products.map((p) =>
            p.id === productId
              ? {
                  ...p,
                  updatedAt: now,
                  variants: p.variants.map((v) => (v.id === variantId ? { ...v, stock: newStock } : v)),
                }
              : p
          ),
          inventoryTransactions: [
            {
              id: `invtx-${Date.now()}`,
              productId,
              productCode: prod.code,
              productName: prod.name,
              variantId,
              variantLabel: variant.label,
              change: delta,
              previousStock: variant.stock,
              newStock,
              reason: reason || 'Manual stock adjustment',
              actorName,
              actorRole,
              createdAt: now,
            },
            ...prev.inventoryTransactions,
          ],
          notifications: [...extraNotifs, ...prev.notifications],
          activityLogs: pushActivity(
            prev,
            'Stock Adjusted',
            `${prod.code} (${variant.label}): ${variant.stock} → ${newStock} (${reason || 'Manual'})`,
            actorName,
            actorRole
          ),
        };
      });
      showToast(`Stock updated for ${prod.code} (${newStock} units).`);
      return { ok: true };
    },
    [auth, db.products, showToast]
  );

  // EMPLOYEES & CUSTOMERS
  const addEmployee = useCallback(
    (emp: Omit<Employee, 'id' | 'createdAt'>) => {
      if (db.employees.some((e) => e.email.toLowerCase() === emp.email.toLowerCase())) {
        return { ok: false, error: 'An employee with this email already exists.' };
      }
      const newEmp: Employee = {
        ...emp,
        id: `emp-${Date.now()}`,
        createdAt: new Date().toISOString(),
      };
      setDb((prev) => ({
        ...prev,
        employees: [newEmp, ...prev.employees],
        activityLogs: pushActivity(prev, 'Employee Added', `Created employee ${newEmp.fullName} (${newEmp.employeeCode}).`, auth?.name || 'Admin', 'admin'),
      }));
      showToast(`Employee ${newEmp.fullName} added.`);
      return { ok: true };
    },
    [auth, db.employees, showToast]
  );

  const updateEmployee = useCallback(
    (empId: string, updates: Partial<Employee>) => {
      setDb((prev) => ({
        ...prev,
        employees: prev.employees.map((e) => (e.id === empId ? { ...e, ...updates } : e)),
      }));
      showToast('Employee updated.');
    },
    [showToast]
  );

  const updateCustomerProfile = useCallback(
    (customerId: string, updates: { fullName: string; phone: string }) => {
      setDb((prev) => ({
        ...prev,
        customers: prev.customers.map((c) => (c.id === customerId ? { ...c, ...updates } : c)),
      }));
      if (auth && auth.userId === customerId) {
        setAuth({ ...auth, name: updates.fullName });
      }
      showToast('Profile updated.');
    },
    [auth, showToast]
  );

  const addCustomerAddress = useCallback(
    (customerId: string, addr: Omit<Address, 'id'>) => {
      const newAddr: Address = { ...addr, id: `addr-${Date.now()}` };
      setDb((prev) => ({
        ...prev,
        customers: prev.customers.map((c) => {
          if (c.id !== customerId) return c;
          const list = addr.isDefault ? c.addresses.map((a) => ({ ...a, isDefault: false })) : c.addresses;
          return { ...c, addresses: [newAddr, ...list] };
        }),
      }));
      showToast('Address saved.');
    },
    [showToast]
  );

  const deleteCustomerAddress = useCallback((customerId: string, addrId: string) => {
    setDb((prev) => ({
      ...prev,
      customers: prev.customers.map((c) =>
        c.id === customerId ? { ...c, addresses: c.addresses.filter((a) => a.id !== addrId) } : c
      ),
    }));
  }, []);

  const setDefaultAddress = useCallback((customerId: string, addrId: string) => {
    setDb((prev) => ({
      ...prev,
      customers: prev.customers.map((c) =>
        c.id === customerId
          ? { ...c, addresses: c.addresses.map((a) => ({ ...a, isDefault: a.id === addrId })) }
          : c
      ),
    }));
  }, []);

  // SETTINGS & NOTIFICATIONS
  const updateWebsiteSettings = useCallback(
    (updates: Partial<WebsiteSettings>) => {
      setDb((prev) => ({
        ...prev,
        website: { ...prev.website, ...updates },
      }));
      showToast('Storefront settings saved.');
    },
    [showToast]
  );

  const updateBusinessSettings = useCallback(
    (updates: Partial<BusinessSettings>) => {
      setDb((prev) => ({
        ...prev,
        business: { ...prev.business, ...updates },
      }));
      showToast('Business settings saved.');
    },
    [showToast]
  );

  const markNotificationRead = useCallback((notifId: string) => {
    setDb((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === notifId ? { ...n, isRead: true } : n)),
    }));
  }, []);

  const markAllNotificationsRead = useCallback((role: UserRole, userId?: string) => {
    setDb((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => {
        if (n.targetRole !== role) return n;
        if (role === 'customer' && userId && n.targetUserId && n.targetUserId !== userId) return n;
        return { ...n, isRead: true };
      }),
    }));
  }, []);

  const resetDemoData = useCallback(() => {
    setDb(INITIAL_DATABASE);
    setCart([]);
    setWishlist(['prod-sm77', 'prod-sm04']);
    setAuth(null);
    setProcessedKeys([]);
    localStorage.removeItem(STORAGE_DB_KEY);
    localStorage.removeItem(STORAGE_CART_KEY);
    localStorage.removeItem(STORAGE_AUTH_KEY);
    showToast('Demonstration data reset to initial 43-product catalogue.', 'info');
  }, [showToast]);

  return (
    <StoreContext.Provider
      value={{
        db,
        auth,
        cart,
        wishlist,
        recentlyViewed,
        isCartDrawerOpen,
        setIsCartDrawerOpen,
        toasts,
        showToast,
        dismissToast,
        loginDemo,
        loginWithCredentials,
        registerCustomer,
        logout,
        addToCart,
        updateCartQty,
        removeFromCart,
        moveToWishlist,
        toggleWishlist,
        clearCart,
        recordProductView,
        validateCoupon,
        addCoupon,
        toggleCoupon,
        deleteCoupon,
        placeOrder,
        updateOrderStatus,
        assignOrderEmployee,
        toggleOrderPackingItem,
        completeOrderPacking,
        dispatchOrder,
        recordManualRefund,
        markCodCollected,
        submitReturnRequest,
        employeeUpdateReturn,
        adminReviewReturn,
        addProduct,
        updateProduct,
        deleteProduct,
        addCategory,
        updateCategory,
        deleteCategory,
        addCollection,
        updateCollection,
        deleteCollection,
        adjustStock,
        addEmployee,
        updateEmployee,
        updateCustomerProfile,
        addCustomerAddress,
        deleteCustomerAddress,
        setDefaultAddress,
        updateWebsiteSettings,
        updateBusinessSettings,
        markNotificationRead,
        markAllNotificationsRead,
        resetDemoData,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
