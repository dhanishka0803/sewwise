// ============================================================
// SewWise Core Types
// ============================================================

export type UserRole = 'OWNER' | 'STAFF' | 'CUSTOMER';

export interface User {
  id: string;
  email: string | null;
  phone?: string | null;
  name: string;
  role: UserRole;
  businessId?: string;
  customerId?: string;
  avatar?: string;
  createdAt: string;
}

export interface Business {
  id: string;
  name: string;
  shopCode?: string | null;
  logo?: string;
  address?: string;
  city?: string;
  phone?: string | null;
  email?: string | null;
  currency: string;
  measurementUnit: string;
  createdAt: string;
}

export interface Customer {
  id: string;
  customerId: string;
  name: string;
  phone: string;
  email?: string | null;
  gender?: 'MALE' | 'FEMALE' | 'OTHER';
  dateOfBirth?: string;
  address?: string;
  preferredContact?: string;
  notes?: string;
  businessId: string;
  createdAt: string;
  updatedAt: string;
  _count?: {
    orders: number;
    measurementVersions: number;
    designs: number;
  };
}

export interface MeasurementVersion {
  id: string;
  customerId: string;
  versionNumber: number;
  label?: string;
  notes?: string;
  takenBy?: string;
  createdAt: string;
  measurements: MeasurementValue[];
  fitPreferences?: FitPreference;
  customer?: Customer;
}

export interface MeasurementValue {
  id: string;
  measurementVersionId: string;
  category: string;
  name: string;
  value: number;
  unit: string;
}

export interface FitPreference {
  id: string;
  customerId: string;
  fitType: 'LOOSE' | 'REGULAR' | 'SLIM' | 'CUSTOM';
  sleevePreference?: string;
  neckPreference?: string;
  lengthPreference?: string;
  notes?: string;
}

export type OrderStatus =
  | 'DRAFT'
  | 'CONFIRMED'
  | 'CUTTING'
  | 'STITCHING'
  | 'TRIAL'
  | 'ALTERATION'
  | 'READY'
  | 'DELIVERED'
  | 'CANCELLED';

export type Priority = 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';

export type RiskLevel = 'LOW' | 'MEDIUM' | 'HIGH';

export interface Order {
  id: string;
  orderId: string;
  customerId: string;
  customer?: Customer;
  garmentType: string;
  garmentCategory: string;
  designId?: string;
  design?: Design;
  measurementVersionId?: string;
  measurementVersion?: MeasurementVersion;
  fabric?: string;
  fabricColor?: string;
  quantity: number;
  totalAmount: number;
  advancePaid: number;
  balanceAmount: number;
  status: OrderStatus;
  priority: Priority;
  orderDate: string;
  expectedDeliveryDate: string;
  business?: Pick<Business, 'name' | 'phone' | 'email' | 'address' | 'city'>;
  deliveredDate?: string;
  assignedStaffId?: string;
  assignedStaff?: User;
  notes?: string;
  businessId: string;
  createdAt: string;
  updatedAt: string;
  alterations?: Alteration[];
  payments?: Payment[];
  riskLevel?: RiskLevel;
  riskReason?: string;
  daysRemaining?: number;
  timeline?: OrderEvent[];
  feedback?: { id: string } | null;
}

export interface OrderEvent {
  id: string;
  orderId: string;
  eventType: string;
  description: string;
  userId?: string;
  userName?: string;
  createdAt: string;
}

export interface Design {
  id: string;
  customerId: string;
  customer?: Customer;
  orderId?: string;
  name: string;
  category: string;
  imageUrl?: string;
  fileUrl?: string;
  notes?: string;
  businessId: string;
  createdAt: string;
}

export interface Alteration {
  id: string;
  orderId: string;
  order?: Order;
  customerId: string;
  customer?: Customer;
  garment: string;
  date: string;
  measurementName: string;
  oldValue: number;
  newValue: number;
  unit: string;
  reason?: string;
  staffId?: string;
  staffName?: string;
  notes?: string;
  createdAt: string;
}

export type PaymentMethod = 'CASH' | 'UPI' | 'CARD' | 'BANK_TRANSFER' | 'OTHER';
export type PaymentStatus = 'PAID' | 'PARTIALLY_PAID' | 'PENDING';

export interface Payment {
  id: string;
  orderId: string;
  order?: Order;
  customerId: string;
  customer?: Customer;
  amount: number;
  method: PaymentMethod;
  date: string;
  notes?: string;
  createdAt: string;
}

export interface InventoryItem {
  id: string;
  businessId: string;
  name: string;
  category: string;
  quantity: number;
  unit: string;
  minimumStock: number;
  costPerUnit?: number;
  supplier?: string;
  isLowStock: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface InventoryTransaction {
  id: string;
  inventoryItemId: string;
  type: 'IN' | 'OUT';
  quantity: number;
  notes?: string;
  userId?: string;
  createdAt: string;
}

export interface FabricOptimization {
  id: string;
  fabricLength: number;
  fabricWidth: number;
  unit: string;
  pieces: FabricPiece[];
  totalFabricArea: number;
  estimatedRequiredArea: number;
  estimatedWaste: number;
  utilizationPercent: number;
  createdAt: string;
}

export interface FabricPiece {
  name: string;
  length: number;
  width: number;
  quantity: number;
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'ORDER' | 'PAYMENT' | 'DELIVERY' | 'INVENTORY' | 'SYSTEM';
  isRead: boolean;
  orderId?: string;
  createdAt: string;
}

export interface DashboardStats {
  totalCustomers: number;
  activeOrders: number;
  ordersDueToday: number;
  pendingPayments: number;
  pendingPaymentAmount: number;
  atRiskOrders: number;
  lowStockItems: number;
  monthlyRevenue: number;
  todayRevenue: number;
  weekRevenue: number;
  onTimeDeliveryRate: number;
  alterationRate: number;
}

export interface Analytics {
  ordersByStatus: { status: string; count: number }[];
  revenueOverTime: { date: string; revenue: number }[];
  ordersOverTime: { date: string; count: number }[];
  topGarments: { garment: string; count: number }[];
  deliveryPerformance: { onTime: number; late: number; pending: number };
  paymentStatus: { paid: number; partial: number; pending: number };
}

// API response wrapper
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface AuthResponse {
  user: User;
  token: string;
  business?: Business;
}

export interface SmartInsight {
  id: string;
  type: 'warning' | 'info' | 'success' | 'danger';
  title: string;
  message: string;
  actionLabel?: string;
  actionLink?: string;
}
