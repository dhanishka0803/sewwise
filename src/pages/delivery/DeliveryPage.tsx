import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import { Order } from '../../types';
import { OrderStatusBadge, RiskBadge } from '../../components/ui/Badge';
import Card, { CardHeader } from '../../components/ui/Card';
import LoadingState from '../../components/ui/LoadingState';
import EmptyState from '../../components/ui/EmptyState';
import { formatDate, formatRelativeDate, getDaysRemaining, calculateRisk } from '../../utils';
import { Truck, AlertTriangle, Clock, CheckCircle } from 'lucide-react';
import toast from 'react-hot-toast';

const DeliveryPage: React.FC = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => { fetchOrders(); }, []);

  const fetchOrders = async () => {
    setIsLoading(true);
    try {
      const res = await api.get('/delivery');
      if (res.data.success) setOrders(res.data.data);
    } catch { toast.error('Failed to load delivery data'); }
    finally { setIsLoading(false); }
  };

  const overdue = orders.filter((o) => getDaysRemaining(o.expectedDeliveryDate) < 0 && o.status !== 'DELIVERED' && o.status !== 'CANCELLED');
  const today = orders.filter((o) => getDaysRemaining(o.expectedDeliveryDate) === 0 && o.status !== 'DELIVERED' && o.status !== 'CANCELLED');
  const tomorrow = orders.filter((o) => getDaysRemaining(o.expectedDeliveryDate) === 1 && o.status !== 'DELIVERED' && o.status !== 'CANCELLED');
  const thisWeek = orders.filter((o) => { const d = getDaysRemaining(o.expectedDeliveryDate); return d > 1 && d <= 7 && o.status !== 'DELIVERED' && o.status !== 'CANCELLED'; });
  const delivered = orders.filter((o) => o.status === 'DELIVERED');

  const OrderRow: React.FC<{ order: Order }> = ({ order }) => {
    const risk = calculateRisk(order);
    const daysLeft = getDaysRemaining(order.expectedDeliveryDate);
    return (
      <Link to={`/orders/${order.id}`} className="flex items-center gap-3 p-3 rounded-xl bg-surface-raised hover:bg-surface-raised transition-colors">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-semibold text-sm text-ink">{order.orderId}</span>
            <OrderStatusBadge status={order.status} />
            <RiskBadge risk={risk.level} reason={risk.reason} />
          </div>
          <p className="text-xs text-ink-muted mt-0.5">{order.customer?.name} · {order.garmentType}</p>
          <p className={`text-xs mt-1 ${risk.level === 'HIGH' ? 'text-risk' : risk.level === 'MEDIUM' ? 'text-warning' : 'text-ink-muted'}`}>
            {risk.reason}
          </p>
        </div>
        <div className="text-right flex-shrink-0">
          <p className="text-xs font-medium text-ink">{formatDate(order.expectedDeliveryDate)}</p>
          <p className={`text-xs font-semibold mt-0.5 ${
            daysLeft < 0 ? 'text-risk' : daysLeft === 0 ? 'text-warning' : daysLeft === 1 ? 'text-warning' : 'text-ink-muted'
          }`}>
            {daysLeft < 0 ? `${Math.abs(daysLeft)} day${Math.abs(daysLeft) !== 1 ? 's' : ''} overdue` : formatRelativeDate(order.expectedDeliveryDate)}
          </p>
        </div>
      </Link>
    );
  };

  if (isLoading) return <LoadingState />;

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="page-header">
        <div>
          <h1 className="text-xl font-bold text-ink">Delivery Planning</h1>
          <p className="text-sm text-ink-muted">Monitor delivery timelines and identify at-risk orders</p>
        </div>
      </div>

      {/* Summary stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Overdue', value: overdue.length, icon: <AlertTriangle className="w-4 h-4" />, color: 'text-risk', bg: 'bg-blush' },
          { label: 'Due Today', value: today.length, icon: <Clock className="w-4 h-4" />, color: 'text-warning', bg: 'bg-blush' },
          { label: 'Due This Week', value: thisWeek.length + tomorrow.length, icon: <Truck className="w-4 h-4" />, color: 'text-rose', bg: 'bg-blush' },
          { label: 'Delivered', value: delivered.length, icon: <CheckCircle className="w-4 h-4" />, color: 'text-success', bg: 'bg-blush' },
        ].map((s) => (
          <Card key={s.label} padding="md">
            <div className="flex items-center gap-2">
              <div className={`w-8 h-8 rounded-lg ${s.bg} flex items-center justify-center ${s.color}`}>{s.icon}</div>
              <div>
                <p className="text-xs text-ink-subtle">{s.label}</p>
                <p className={`text-xl font-bold ${s.color}`}>{s.value}</p>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Overdue */}
      {overdue.length > 0 && (
        <Card padding="md">
          <CardHeader title="Overdue orders" subtitle="These garments have passed their expected delivery date." />
          <div className="space-y-2">
            {overdue.map((o) => <OrderRow key={o.id} order={o} />)}
          </div>
        </Card>
      )}

      {/* Due today */}
      {today.length > 0 && (
        <Card padding="md">
          <CardHeader title="Due Today" />
          <div className="space-y-2">
            {today.map((o) => <OrderRow key={o.id} order={o} />)}
          </div>
        </Card>
      )}

      {/* Due tomorrow */}
      {tomorrow.length > 0 && (
        <Card padding="md">
          <CardHeader title="Due Tomorrow" />
          <div className="space-y-2">
            {tomorrow.map((o) => <OrderRow key={o.id} order={o} />)}
          </div>
        </Card>
      )}

      {/* This week */}
      {thisWeek.length > 0 && (
        <Card padding="md">
          <CardHeader title="Due This Week" />
          <div className="space-y-2">
            {thisWeek.map((o) => <OrderRow key={o.id} order={o} />)}
          </div>
        </Card>
      )}

      {/* All clear */}
      {overdue.length === 0 && today.length === 0 && tomorrow.length === 0 && thisWeek.length === 0 && (
        <EmptyState
          icon={<Truck className="w-6 h-6" />}
          title="No upcoming deliveries"
          description="You have no pending orders due this week. Great work!"
        />
      )}
    </div>
  );
};

export default DeliveryPage;
