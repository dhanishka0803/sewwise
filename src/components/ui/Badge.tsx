import React from 'react';
import { cn } from '../../utils';
import { OrderStatus, Priority, RiskLevel, PaymentStatus } from '../../types';
import { getOrderStatusLabel, getOrderStatusClass, getPriorityClass, getRiskClass, getPaymentStatusLabel, getPaymentStatusClass } from '../../utils';

interface BadgeProps {
  children: React.ReactNode;
  className?: string;
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'info' | 'muted';
}

export const Badge: React.FC<BadgeProps> = ({ children, className, variant = 'default' }) => {
  const styles: Record<string, React.CSSProperties> = {
    default: { background: 'var(--blush)', color: 'var(--aubergine)', border: '1px solid var(--pink-soft)' },
    success: { background: 'var(--blush)', color: 'var(--success)', border: '1px solid var(--pink-soft)' },
    warning: { background: 'var(--blush)', color: 'var(--warning)', border: '1px solid var(--pink-soft)' },
    danger:  { background: 'var(--blush)', color: 'var(--risk)', border: '1px solid var(--pink-soft)' },
    info:    { background: 'var(--blush)', color: 'var(--rose)', border: '1px solid var(--pink-soft)' },
    muted:   { background: 'var(--blush)', color: 'var(--muted)', border: '1px solid var(--pink-soft)' },
  };
  return (
    <span className={cn('badge', className)} style={styles[variant]}>
      {children}
    </span>
  );
};

export const OrderStatusBadge: React.FC<{ status: OrderStatus }> = ({ status }) => (
  <span className={cn('status-label', getOrderStatusClass(status))}>
    <span className="sr-only">Status:</span>
    {getOrderStatusLabel(status)}
  </span>
);

export const PriorityBadge: React.FC<{ priority: Priority }> = ({ priority }) => (
  <span className={cn('status-label', getPriorityClass(priority))}>
    <span className="sr-only">Priority:</span>
    {priority.charAt(0) + priority.slice(1).toLowerCase()}
  </span>
);

export const RiskBadge: React.FC<{ risk: RiskLevel; reason?: string }> = ({ risk, reason }) => (
  <span className={cn('status-label', getRiskClass(risk))} title={reason}>
    <span className="sr-only">Delivery risk:</span>
    {risk}
  </span>
);

export const PaymentStatusBadge: React.FC<{ status: PaymentStatus }> = ({ status }) => (
  <span className={cn('status-label', getPaymentStatusClass(status))}>
    <span className="sr-only">Payment:</span>
    {getPaymentStatusLabel(status)}
  </span>
);

export default Badge;
