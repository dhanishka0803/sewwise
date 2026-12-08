import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import { Order, OrderStatus } from '../../types';
import { Plus, Search, ShoppingBag, Filter, SortAsc } from 'lucide-react';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Card from '../../components/ui/Card';
import { OrderStatusBadge, RiskBadge, PriorityBadge } from '../../components/ui/Badge';
import LoadingState from '../../components/ui/LoadingState';
import EmptyState from '../../components/ui/EmptyState';
import Pagination from '../../components/ui/Pagination';
import { formatDate, formatCurrency, formatRelativeDate, ORDER_STATUSES, getOrderStatusLabel } from '../../utils';
import toast from 'react-hot-toast';

const OrdersPage: React.FC = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<OrderStatus | ''>('');
  const [sortBy, setSortBy] = useState('newest');
  const [isLoading, setIsLoading] = useState(true);
  const limit = 10;

  const fetchOrders = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await api.get('/orders', {
        params: { page, limit, search: search || undefined, status: statusFilter || undefined, sort: sortBy },
      });
      if (res.data.success) {
        setOrders(res.data.data);
        setTotal(res.data.pagination?.total || res.data.data.length);
      }
    } catch { toast.error('Failed to load orders'); }
    finally { setIsLoading(false); }
  }, [page, search, statusFilter, sortBy]);

  useEffect(() => {
    const t = setTimeout(fetchOrders, 300);
    return () => clearTimeout(t);
  }, [fetchOrders]);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="page-header">
        <div>
          <h1 className="text-xl font-bold text-ink">Orders</h1>
          <p className="text-sm text-ink-muted">{total} total orders</p>
        </div>
        <Link to="/orders/new">
          <Button icon={<Plus className="w-4 h-4" />}>New Order</Button>
        </Link>
      </div>

      {/* Filters */}
      <div className="flex gap-3 flex-wrap">
        <div className="flex-1 min-w-48">
          <Input placeholder="Search by order ID, customer, garment..." icon={<Search className="w-4 h-4" />} value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
        </div>
        <select className="form-select w-40" value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value as OrderStatus | ''); setPage(1); }}>
          <option value="">All statuses</option>
          {ORDER_STATUSES.map((s) => <option key={s} value={s}>{getOrderStatusLabel(s)}</option>)}
        </select>
        <select className="form-select w-36" value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
          <option value="newest">Newest first</option>
          <option value="oldest">Oldest first</option>
          <option value="duedate">Due date</option>
          <option value="amount">Highest amount</option>
        </select>
      </div>

      {/* Status quick filter chips */}
      <div className="flex gap-2 flex-wrap">
        {['', 'CONFIRMED', 'CUTTING', 'STITCHING', 'TRIAL', 'READY'].map((s) => (
          <button
            key={s}
            onClick={() => { setStatusFilter(s as OrderStatus | ''); setPage(1); }}
            className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${statusFilter === s ? 'bg-ink text-blush' : 'bg-surface-raised text-ink-light hover:bg-surface-raised'}`}
          >
            {s === '' ? 'All' : getOrderStatusLabel(s as OrderStatus)}
          </button>
        ))}
      </div>

      {isLoading ? <LoadingState /> : orders.length === 0 ? (
        <EmptyState
          icon={<ShoppingBag className="w-6 h-6" />}
          title={search || statusFilter ? 'No matching orders' : 'No orders on file'}
          description={search || statusFilter ? 'Try another customer, order number, or production stage.' : 'Create an order to track garment details, fittings, payments, and delivery.'}
          action={!search && !statusFilter ? { label: 'New Order', onClick: () => window.location.href = '/orders/new' } : undefined}
        />
      ) : (
        <>
          {/* Desktop table */}
          <div className="hidden lg:block table-wrapper">
            <table className="data-table">
              <thead><tr>
                <th>Order ID</th><th>Customer</th><th>Garment</th>
                <th>Status</th><th>Priority</th><th>Amount</th>
                <th>Due Date</th><th>Risk</th>
              </tr></thead>
              <tbody>
                {orders.map((o) => (
                  <tr key={o.id}>
                    <td>
                      <Link to={`/orders/${o.id}`} className="font-medium text-rose hover:underline">{o.orderId}</Link>
                    </td>
                    <td>{o.customer?.name || '–'}</td>
                    <td>{o.garmentType}</td>
                    <td><OrderStatusBadge status={o.status} /></td>
                    <td><PriorityBadge priority={o.priority} /></td>
                    <td>
                      <div>
                        <p className="font-medium">{formatCurrency(o.totalAmount)}</p>
                        {o.balanceAmount > 0 && <p className="text-xs text-risk">Bal: {formatCurrency(o.balanceAmount)}</p>}
                      </div>
                    </td>
                    <td>
                      <div>
                        <p>{formatDate(o.expectedDeliveryDate)}</p>
                        <p className="text-xs text-ink-subtle">{formatRelativeDate(o.expectedDeliveryDate)}</p>
                      </div>
                    </td>
                    <td>
                      {o.riskLevel && <RiskBadge risk={o.riskLevel} reason={o.riskReason} />}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile cards */}
          <div className="lg:hidden space-y-3">
            {orders.map((o) => (
              <Link key={o.id} to={`/orders/${o.id}`}>
                <Card hover padding="md">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-semibold text-sm text-rose">{o.orderId}</span>
                        <OrderStatusBadge status={o.status} />
                        {o.riskLevel && o.riskLevel !== 'LOW' && <RiskBadge risk={o.riskLevel} />}
                      </div>
                      <p className="text-sm text-ink mt-1">{o.customer?.name} · {o.garmentType}</p>
                      <p className="text-xs text-ink-subtle mt-0.5">Due {formatRelativeDate(o.expectedDeliveryDate)}</p>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <p className="font-bold text-ink">{formatCurrency(o.totalAmount)}</p>
                      {o.balanceAmount > 0 && <p className="text-xs text-risk">Bal: {formatCurrency(o.balanceAmount)}</p>}
                    </div>
                  </div>
                </Card>
              </Link>
            ))}
          </div>

          <Pagination page={page} totalPages={Math.ceil(total / limit)} onPageChange={setPage} total={total} limit={limit} />
        </>
      )}
    </div>
  );
};

export default OrdersPage;
