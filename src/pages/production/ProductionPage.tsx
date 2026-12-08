import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import { Order, OrderStatus } from '../../types';
import { PriorityBadge } from '../../components/ui/Badge';
import LoadingState from '../../components/ui/LoadingState';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import toast from 'react-hot-toast';
import { formatRelativeDate, getOrderStatusLabel } from '../../utils';
import { AlertTriangle, Clock } from 'lucide-react';

const KANBAN_COLUMNS: OrderStatus[] = ['CONFIRMED', 'CUTTING', 'STITCHING', 'TRIAL', 'ALTERATION', 'READY'];

const ProductionPage: React.FC = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => { fetchOrders(); }, []);

  const fetchOrders = async () => {
    setIsLoading(true);
    try {
      const res = await api.get('/production');
      if (res.data.success) setOrders(res.data.data);
    } catch { toast.error('Failed to load production board'); }
    finally { setIsLoading(false); }
  };

  const handleStatusChange = async (orderId: string, newStatus: OrderStatus) => {
    try {
      await api.put(`/orders/${orderId}/status`, { status: newStatus });
      toast.success(`Moved to ${getOrderStatusLabel(newStatus)}`);
      fetchOrders();
    } catch (e: unknown) { toast.error(e instanceof Error ? e.message : 'Failed'); }
  };

  const getColumnOrders = (status: OrderStatus) => orders.filter((o) => o.status === status);

  if (isLoading) return <LoadingState />;

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="page-header">
        <div>
          <h1 className="text-xl font-bold text-ink">Production Board</h1>
          <p className="text-sm text-ink-muted">{orders.length} active orders</p>
        </div>
        <Link to="/orders/new" className="btn btn-primary btn-sm">New order</Link>
      </div>

      <div className="overflow-x-auto pb-4">
        <div className="flex gap-4 min-w-max">
          {KANBAN_COLUMNS.map((status) => {
            const colOrders = getColumnOrders(status);
            return (
              <div key={status} className="w-64 flex-shrink-0">
                <div className="rounded-lg border border-line bg-bg p-3">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-sm font-semibold text-ink">{getOrderStatusLabel(status)}</span>
                    <span className="flex h-6 w-6 items-center justify-center rounded-full border border-line bg-surface text-xs font-bold text-ink">
                      {colOrders.length}
                    </span>
                  </div>
                  <div className="space-y-2 max-h-[calc(100vh-280px)] overflow-y-auto no-scrollbar">
                    {colOrders.length === 0 ? (
                      <div className="py-8 text-center text-xs text-ink-subtle">No orders are in {getOrderStatusLabel(status).toLowerCase()}.</div>
                    ) : (
                      colOrders.map((order) => (
                        <Card key={order.id} padding="sm">
                          <div className="flex items-start justify-between gap-1 mb-1.5">
                            <Link to={`/orders/${order.id}`} className="text-xs font-bold text-rose hover:underline">{order.orderId}</Link>
                            <PriorityBadge priority={order.priority} />
                          </div>
                          <p className="text-xs font-medium text-ink truncate">{order.customer?.name}</p>
                          <p className="text-xs text-ink-muted truncate">{order.garmentType}</p>
                          <div className="flex items-center gap-1 mt-2">
                            <Clock className="w-3 h-3 text-ink-subtle" />
                            <span className={`text-xs ${order.riskLevel === 'HIGH' ? 'text-risk font-medium' : 'text-ink-subtle'}`}>
                              {formatRelativeDate(order.expectedDeliveryDate)}
                            </span>
                            {order.riskLevel === 'HIGH' && <AlertTriangle className="ml-auto h-3 w-3 text-risk" />}
                          </div>
                          {/* Move buttons */}
                          <div className="flex gap-1 mt-2">
                            {KANBAN_COLUMNS.indexOf(status) > 0 && (
                              <Button
                                type="button"
                                variant="secondary"
                                size="sm"
                                onClick={() => handleStatusChange(order.id, KANBAN_COLUMNS[KANBAN_COLUMNS.indexOf(status) - 1])}
                                className="min-w-0 flex-1 px-1 text-xs"
                              >Back</Button>
                            )}
                            {KANBAN_COLUMNS.indexOf(status) < KANBAN_COLUMNS.length - 1 && (
                              <Button
                                type="button"
                                size="sm"
                                onClick={() => handleStatusChange(order.id, KANBAN_COLUMNS[KANBAN_COLUMNS.indexOf(status) + 1])}
                                className="min-w-0 flex-1 px-1 text-xs"
                              >Next</Button>
                            )}
                          </div>
                        </Card>
                      ))
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default ProductionPage;
