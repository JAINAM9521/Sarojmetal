export type UserRole = 'customer' | 'admin' | 'employee';

export type OrderStatus =
  | 'Order Placed'
  | 'Confirmed'
  | 'Processing'
  | 'Packed'
  | 'Dispatched'
  | 'Out for Delivery'
  | 'Delivered'
  | 'Cancelled';

export type PaymentMethod = 'UPI' | 'Card' | 'NetBanking' | 'COD';

export type PaymentStatus =
  | 'Pending'
  | 'Paid'
  | 'Failed'
  | 'Refunded'
  | 'COD Pending'
  | 'COD Collected';

export type ReturnStatus =
  | 'Requested'
  | 'Under Review'
  | 'Approved'
  | 'Rejected'
  | 'Completed';

export interface ProductVariant {
  id: string;
  label: string;
  capacity?: string;
  pieces?: number;
  mrp: number;
  price: number;
  stock: number;
  lowStockThreshold: number;
}

export interface Product {
  id: string;
  slug: string;
  code: string;
  name: string;
  categorySlug: string;
  categoryName: string;
  collections: string[];
  image: string;
  gallery?: string[];
  description: string;
  material?: string;
  gauge?: string;
  capacity?: string;
  diameter?: string;
  height?: string;
  weight?: string;
  finish?: string;
  design?: string;
  pieces?: string;
  setContents?: string;
  availableSizes?: string;
  verificationNote?: string;
  hsnCode?: string;
  gstRate?: number;
  minOrderQty?: number;
  isFeatured: boolean;
  isNewArrival: boolean;
  isActive: boolean;
  variants: ProductVariant[];
  updatedAt: string;
}

export interface Category {
  id: string;
  slug: string;
  name: string;
  description: string;
  image: string;
  isActive: boolean;
  displayOrder: number;
}

export interface Collection {
  id: string;
  slug: string;
  name: string;
  subtitle: string;
  description: string;
  image: string;
  isActive: boolean;
}

export interface Address {
  id: string;
  label: string;
  fullName: string;
  phone: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  pincode: string;
  country: string;
  isDefault: boolean;
}

export interface Customer {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  status: 'Active' | 'Inactive';
  addresses: Address[];
  createdAt: string;
}

export interface EmployeePermissions {
  canUpdateStock: boolean;
  canPackOrders: boolean;
  canDispatchOrders: boolean;
  canViewInvoices: boolean;
  canHandleReturns: boolean;
}

export interface Employee {
  id: string;
  employeeCode: string;
  fullName: string;
  email: string;
  phone: string;
  designation: string;
  status: 'Active' | 'Inactive';
  permissions: EmployeePermissions;
  createdAt: string;
}

export interface CartItem {
  productId: string;
  variantId: string;
  quantity: number;
}

export interface OrderItem {
  productId: string;
  productCode: string;
  productName: string;
  productImage: string;
  variantId: string;
  variantLabel: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
  packedVerified?: boolean;
}

export interface OrderTimelineEvent {
  status: OrderStatus;
  timestamp: string;
  note: string;
  actor: string;
}

export interface ShippingInfo {
  courierName?: string;
  trackingNumber?: string;
  trackingUrl?: string;
  dispatchDate?: string;
  estimatedDeliveryDate?: string;
  dispatchNotes?: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: Address;
  billingAddress: Address;
  items: OrderItem[];
  subtotal: number;
  discountAmount: number;
  couponCode?: string;
  shippingCharge: number;
  taxAmount: number;
  totalAmount: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  orderStatus: OrderStatus;
  assignedEmployeeId?: string;
  shippingMethod: 'Standard' | 'Express';
  shippingInfo?: ShippingInfo;
  timeline: OrderTimelineEvent[];
  stockDeducted: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface PaymentRecord {
  id: string;
  transactionId: string;
  orderId: string;
  orderNumber: string;
  customerName: string;
  method: PaymentMethod;
  amount: number;
  status: PaymentStatus;
  date: string;
  note?: string;
}

export interface InvoiceRecord {
  id: string;
  invoiceNumber: string;
  orderId: string;
  orderNumber: string;
  issuedAt: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  billingAddress: Address;
  items: OrderItem[];
  subtotal: number;
  discountAmount: number;
  shippingCharge: number;
  taxAmount: number;
  totalAmount: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
}

export interface InventoryTransaction {
  id: string;
  productId: string;
  productCode: string;
  productName: string;
  variantId: string;
  variantLabel: string;
  change: number;
  previousStock: number;
  newStock: number;
  reason: string;
  actorName: string;
  actorRole: UserRole | 'system';
  createdAt: string;
}

export interface Coupon {
  id: string;
  code: string;
  type: 'percentage' | 'fixed';
  value: number;
  minOrderValue: number;
  maxDiscount?: number;
  expiryDate: string;
  usageLimit: number;
  usedCount: number;
  isActive: boolean;
}

export interface ReturnRequest {
  id: string;
  type: 'Return' | 'Cancellation';
  orderId: string;
  orderNumber: string;
  customerId: string;
  customerName: string;
  reason: string;
  status: ReturnStatus;
  refundStatus: 'Not Applicable' | 'Pending' | 'Refunded';
  restocked: boolean;
  employeeNotes?: string;
  itemsReceived?: boolean;
  adminNotes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AppNotification {
  id: string;
  targetRole: UserRole;
  targetUserId?: string;
  title: string;
  message: string;
  channel: 'In-App' | 'Simulated Email';
  isRead: boolean;
  link?: string;
  createdAt: string;
}

export interface ActivityLog {
  id: string;
  actorName: string;
  actorRole: UserRole | 'system';
  action: string;
  details: string;
  createdAt: string;
}

export interface HeroSlide {
  id: string;
  kicker: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  ctaLink: string;
  collectionSlug: string;
  featuredCodes: string[];
}

export interface WebsiteSettings {
  announcements: string[];
  heroSlides: HeroSlide[];
  brandStoryTitle: string;
  brandStoryBody: string;
  contactEmailPlaceholder: string;
  contactPhonePlaceholder: string;
  officeAddressPlaceholder: string;
  whatsappNumber: string;
  socialLinks: {
    facebook: string;
    instagram: string;
    youtube: string;
    linkedin: string;
  };
  policyNotice: string;
}

export interface BusinessSettings {
  companyName: string;
  brandName: string;
  location: string;
  currencySymbol: string;
  gstEnabled: boolean;
  gstRatePercent: number;
  gstNumberPlaceholder: string;
  standardShippingCharge: number;
  expressShippingCharge: number;
  freeShippingThreshold: number;
  codEnabled: boolean;
  upiEnabled: boolean;
  cardEnabled: boolean;
  netBankingEnabled: boolean;
  defaultLowStockThreshold: number;
  emailNotificationsSimulated: boolean;
}

export interface AuthSession {
  role: UserRole;
  userId: string;
  name: string;
  email: string;
}

export interface AppDatabase {
  version: number;
  products: Product[];
  categories: Category[];
  collections: Collection[];
  customers: Customer[];
  employees: Employee[];
  orders: Order[];
  payments: PaymentRecord[];
  invoices: InvoiceRecord[];
  inventoryTransactions: InventoryTransaction[];
  coupons: Coupon[];
  returns: ReturnRequest[];
  notifications: AppNotification[];
  activityLogs: ActivityLog[];
  website: WebsiteSettings;
  business: BusinessSettings;
}
