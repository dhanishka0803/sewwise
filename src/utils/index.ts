import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { OrderStatus, Priority, RiskLevel, PaymentStatus } from '../types';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount: number, currency = '₹'): string {
  return `${currency}${amount.toLocaleString('en-IN', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
}

export function formatDate(date: string | Date): string {
  return new Date(date).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function formatDateTime(date: string | Date): string {
  return new Date(date).toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatRelativeDate(date: string | Date): string {
  const diffDays = getDaysRemaining(date);

  if (diffDays === 0) return 'Today';
  if (diffDays === 1) return 'Tomorrow';
  if (diffDays === -1) return 'Yesterday';
  if (diffDays < 0) return `${Math.abs(diffDays)} days ago`;
  if (diffDays <= 7) return `In ${diffDays} days`;
  return formatDate(date);
}

export function getDaysRemaining(date: string | Date): number {
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const dateOnly = typeof date === 'string' ? /^(\d{4})-(\d{2})-(\d{2})$/.exec(date) : null;
  const parsed = dateOnly
    ? new Date(Number(dateOnly[1]), Number(dateOnly[2]) - 1, Number(dateOnly[3]))
    : new Date(date);
  const d = new Date(parsed.getFullYear(), parsed.getMonth(), parsed.getDate());
  return Math.ceil((d.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
}

export function formatDeliveryCountdown(date: string | Date): string {
  const daysRemaining = getDaysRemaining(date);
  if (daysRemaining < 0) {
    const daysOverdue = Math.abs(daysRemaining);
    return `Overdue by ${daysOverdue} day${daysOverdue === 1 ? '' : 's'}`;
  }
  if (daysRemaining === 0) return 'Due today';
  return `Due in ${daysRemaining} day${daysRemaining === 1 ? '' : 's'}`;
}

export function calculateRisk(
  order: { status: OrderStatus; expectedDeliveryDate: string; priority: Priority }
): { level: RiskLevel; reason: string } {
  const daysRemaining = getDaysRemaining(order.expectedDeliveryDate);
  const isActive = order.status !== 'DELIVERED' && order.status !== 'CANCELLED';
  const isBeforeStitchingComplete = ['DRAFT', 'CONFIRMED', 'CUTTING', 'STITCHING'].includes(order.status);
  const stage = order.status.toLowerCase();

  if (isActive && daysRemaining < 0) {
    const daysOverdue = Math.abs(daysRemaining);
    return { level: 'HIGH', reason: `Overdue by ${daysOverdue} day${daysOverdue === 1 ? '' : 's'}, still in ${stage}.` };
  }
  if (isActive && daysRemaining <= 1 && isBeforeStitchingComplete) {
    const dueText = daysRemaining === 0 ? 'today' : 'tomorrow';
    return { level: 'HIGH', reason: `Due ${dueText}, still in ${stage}.` };
  }
  if (isActive && daysRemaining <= 3 && isBeforeStitchingComplete) {
    return { level: 'MEDIUM', reason: `Due in ${daysRemaining} days, stitching not complete (${stage}).` };
  }

  return { level: 'LOW', reason: 'On track for the current production stage.' };
}

export function getOrderStatusLabel(status: OrderStatus): string {
  const labels: Record<OrderStatus, string> = {
    DRAFT: 'Draft',
    CONFIRMED: 'Confirmed',
    CUTTING: 'Cutting',
    STITCHING: 'Stitching',
    TRIAL: 'Trial',
    ALTERATION: 'Alteration',
    READY: 'Ready',
    DELIVERED: 'Delivered',
    CANCELLED: 'Cancelled',
  };
  return labels[status] || status;
}

export function getOrderStatusClass(status: OrderStatus): string {
  const classes: Record<OrderStatus, string> = {
    DRAFT: 'status-draft',
    CONFIRMED: 'status-confirmed',
    CUTTING: 'status-cutting',
    STITCHING: 'status-stitching',
    TRIAL: 'status-trial',
    ALTERATION: 'status-alteration',
    READY: 'status-ready',
    DELIVERED: 'status-delivered',
    CANCELLED: 'status-cancelled',
  };
  return classes[status] || 'status-draft';
}

export function getPriorityClass(priority: Priority): string {
  const classes: Record<Priority, string> = {
    LOW:    'priority-low',
    MEDIUM: 'priority-medium',
    HIGH:   'priority-high',
    URGENT: 'priority-urgent',
  };
  return classes[priority] || 'priority-medium';
}

export function getRiskClass(risk: RiskLevel): string {
  const classes: Record<RiskLevel, string> = {
    LOW: 'risk-low',
    MEDIUM: 'risk-medium',
    HIGH: 'risk-high',
  };
  return classes[risk];
}

export function getPaymentStatusLabel(status: PaymentStatus): string {
  const labels: Record<PaymentStatus, string> = {
    PAID: 'Paid',
    PARTIALLY_PAID: 'Partial',
    PENDING: 'Pending',
  };
  return labels[status];
}

export function getPaymentStatusClass(status: PaymentStatus): string {
  const classes: Record<PaymentStatus, string> = {
    PAID:           'status-ready',
    PARTIALLY_PAID: 'status-trial',
    PENDING:        'status-alteration',
  };
  return classes[status];
}

export function truncate(str: string, length: number): string {
  if (str.length <= length) return str;
  return str.slice(0, length) + '...';
}

export function generateOrderId(sequence: number): string {
  const year = new Date().getFullYear();
  return `SW-${year}-${String(sequence).padStart(5, '0')}`;
}

export function getInitials(name: string): string {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

export function calculateFabricUtilization(
  fabricLength: number,
  fabricWidth: number,
  pieces: { length: number; width: number; quantity: number }[]
): {
  totalArea: number;
  requiredArea: number;
  wasteArea: number;
  utilizationPercent: number;
} {
  const totalArea = fabricLength * fabricWidth;
  const requiredArea = pieces.reduce(
    (sum, p) => sum + p.length * p.width * p.quantity,
    0
  );
  // Add 10% for seam allowances
  const adjustedRequired = Math.min(requiredArea * 1.1, totalArea);
  const wasteArea = totalArea - adjustedRequired;
  const utilizationPercent = (adjustedRequired / totalArea) * 100;

  return {
    totalArea,
    requiredArea: adjustedRequired,
    wasteArea: Math.max(0, wasteArea),
    utilizationPercent: Math.min(100, utilizationPercent),
  };
}

export const ORDER_STATUSES: OrderStatus[] = [
  'DRAFT', 'CONFIRMED', 'CUTTING', 'STITCHING',
  'TRIAL', 'ALTERATION', 'READY', 'DELIVERED', 'CANCELLED'
];

export const GARMENT_CATEGORIES = [
  'Blouse', 'Kurti', 'Shirt', 'Pant', 'Dress', 'Saree Blouse',
  'Kidswear', 'Lehenga', 'Salwar', 'Skirt', 'Coat', 'Jacket', 'Other'
];

export const MEASUREMENT_CATEGORIES = {
  'Upper Body': [
    'Shoulder', 'Bust/Chest', 'Waist', 'Hip', 'Armhole',
    'Sleeve Length', 'Bicep', 'Wrist'
  ],
  'Lower Body': [
    'Waist', 'Hip', 'Thigh', 'Knee', 'Calf', 'Inseam', 'Outseam'
  ],
  'Garment Specific': [
    'Top Length', 'Blouse Length', 'Kurti Length', 'Shirt Length',
    'Pant Length', 'Skirt Length', 'Neck Depth', 'Front Neck', 'Back Neck'
  ]
};

export const PAYMENT_METHODS = [
  { value: 'CASH', label: 'Cash' },
  { value: 'UPI', label: 'UPI' },
  { value: 'CARD', label: 'Card' },
  { value: 'BANK_TRANSFER', label: 'Bank Transfer' },
  { value: 'OTHER', label: 'Other' },
];
