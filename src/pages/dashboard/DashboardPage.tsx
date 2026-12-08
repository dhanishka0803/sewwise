import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import Card, { CardHeader } from '../../components/ui/Card';
import LoadingState from '../../components/ui/LoadingState';
import { DashboardStats, InventoryItem, Order, RiskLevel } from '../../types';
import { formatCurrency, formatDate, formatDeliveryCountdown, getDaysRemaining } from '../../utils';
import { Plus } from 'lucide-react';
import toast from 'react-hot-toast';

const PRODUCTION_STEPS = ['Cutting', 'Stitching', 'Trial', 'Ready'];
const RISK_ORDER: Record<RiskLevel, number> = { HIGH: 0, MEDIUM: 1, LOW: 2 };

function getProductionStep(status: Order['status']): number {
  if (status === 'STITCHING') return 1;
  if (status === 'TRIAL' || status === 'ALTERATION') return 2;
  if (status === 'READY' || status === 'DELIVERED') return 3;
  return 0;
}

const DashboardPage: React.FC = () => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [deliveries, setDeliveries] = useState<Order[]>([]);
  const [pendingOrders, setPendingOrders] = useState<Order[]>([]);
  const [lowStockItems, setLowStockItems] = useState<InventoryItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [dashboardRes, deliveryRes, ordersRes, inventoryRes] = await Promise.all([
          api.get('/analytics/dashboard'),
          api.get('/delivery'),
          api.get('/orders?limit=100&sort=duedate'),
          api.get('/inventory?lowStock=true'),
        ]);

        if (dashboardRes.data.success) setStats(dashboardRes.data.data.stats);
        if (deliveryRes.data.success) setDeliveries(deliveryRes.data.data);
        if (ordersRes.data.success) {
          setPendingOrders(ordersRes.data.data.filter((order: Order) =>
            order.balanceAmount > 0 && !['DELIVERED', 'CANCELLED'].includes(order.status)
          ));
        }
        if (inventoryRes.data.success) setLowStockItems(inventoryRes.data.data);
      } catch (error) {
        console.error('Dashboard load error:', error);
        toast.error('Failed to load dashboard data');
      } finally {
        setIsLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (isLoading) return <LoadingState text="Preparing today's shop view…" />;

  const activeOrders = deliveries.filter((order) => !['DELIVERED', 'CANCELLED'].includes(order.status));
  const dueTodayCount = activeOrders.filter((order) => getDaysRemaining(order.expectedDeliveryDate) === 0).length;
  const dueThisWeekCount = activeOrders.filter((order) => {
    const daysRemaining = getDaysRemaining(order.expectedDeliveryDate);
    return daysRemaining >= 0 && daysRemaining <= 6;
  }).length;
  const riskOrders = activeOrders
    .filter((order) => order.riskLevel === 'HIGH' || order.riskLevel === 'MEDIUM')
    .sort((a, b) => {
      const riskDifference = RISK_ORDER[a.riskLevel ?? 'LOW'] - RISK_ORDER[b.riskLevel ?? 'LOW'];
      return riskDifference || new Date(a.expectedDeliveryDate).getTime() - new Date(b.expectedDeliveryDate).getTime();
    });
  const upcomingOrders = [...activeOrders]
    .sort((a, b) => new Date(a.expectedDeliveryDate).getTime() - new Date(b.expectedDeliveryDate).getTime())
    .slice(0, 8);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-semibold text-ink">Today at the shop</h1>
          <p className="mt-1 text-sm text-ink-muted">
            {new Date().toLocaleDateString('en-IN', {
              weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
            })}
          </p>
        </div>
        <div className="flex gap-2">
          <Link to="/customers" className="btn-secondary btn btn-sm">Customers</Link>
          <Link to="/orders/new" className="btn-primary btn btn-sm">
            <Plus className="h-3.5 w-3.5" />
            New order
          </Link>
        </div>
      </div>

      <section aria-label="Today's shop summary">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {[
            { label: 'Due today', value: dueTodayCount },
            { label: 'Due this week', value: dueThisWeekCount },
            { label: 'Needs attention', value: riskOrders.length },
          ].map((stat) => (
            <Card key={stat.label} padding="md">
              <p className="text-sm text-ink-muted">{stat.label}</p>
              <p className="mt-1 font-display text-4xl font-semibold leading-none text-ink">{stat.value}</p>
            </Card>
          ))}
        </div>
        <p className="mt-2 text-sm text-ink-muted">
          Pending balance <span className="font-semibold text-ink">{formatCurrency(stats?.pendingPaymentAmount ?? 0)}</span>
          {' · '}
          <Link to="/payments" className="text-brand hover:underline">View payments</Link>
        </p>
      </section>

      <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-3">
        <Card padding="md" className="xl:col-span-2">
          <CardHeader
            title="Upcoming deliveries"
            action={<Link to="/delivery" className="text-xs font-medium text-brand hover:underline">View delivery plan</Link>}
          />
          {upcomingOrders.length > 0 ? (
            <div className="table-wrapper">
              <table className="data-table min-w-[690px]">
                <thead>
                  <tr className="border-b border-line text-xs text-ink-muted">
                    <th className="pb-2 pr-3 font-medium">Customer</th>
                    <th className="pb-2 pr-3 font-medium">Garment</th>
                    <th className="pb-2 pr-3 font-medium">Due</th>
                    <th className="pb-2 font-medium">Production progress</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {upcomingOrders.map((order) => {
                    const currentStep = getProductionStep(order.status);
                    const daysRemaining = getDaysRemaining(order.expectedDeliveryDate);
                    return (
                      <tr key={order.id}>
                        <td className="py-3 pr-3">
                          <Link to={`/customers/${order.customerId}`} className="text-sm font-medium text-ink hover:text-brand">
                            {order.customer?.name ?? 'Customer'}
                          </Link>
                          <p className="text-xs text-ink-muted">{order.orderId}</p>
                        </td>
                        <td className="py-3 pr-3 text-sm text-ink">{order.garmentType}</td>
                        <td className="py-3 pr-3">
                          <p className="text-sm text-ink">{formatDate(order.expectedDeliveryDate)}</p>
                          <p className={`text-xs ${daysRemaining < 0 ? 'text-risk' : 'text-ink-muted'}`}>
                            {formatDeliveryCountdown(order.expectedDeliveryDate)}
                          </p>
                        </td>
                        <td className="py-3">
                          <div className="flex w-52 items-center" aria-label={`Current step: ${PRODUCTION_STEPS[currentStep]}`}>
                            {PRODUCTION_STEPS.map((step, index) => (
                              <React.Fragment key={step}>
                                <span
                                  title={step}
                                  className={`h-2.5 w-2.5 shrink-0 rounded-full border ${index <= currentStep ? 'border-brand bg-brand' : 'border-line bg-surface'}`}
                                />
                                {index < PRODUCTION_STEPS.length - 1 && (
                                  <span
                                    className="h-px flex-1"
                                    style={{ backgroundColor: index < currentStep ? 'var(--brand)' : 'var(--line)' }}
                                  />
                                )}
                              </React.Fragment>
                            ))}
                          </div>
                          <div className="mt-1 flex w-52 justify-between text-[10px] text-ink-muted">
                            {PRODUCTION_STEPS.map((step, index) => (
                              <span key={step} className={index === currentStep ? 'font-semibold text-brand' : ''}>{step}</span>
                            ))}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="py-8 text-center text-sm text-ink-muted">No upcoming deliveries.</p>
          )}
        </Card>

        <Card padding="md">
          <CardHeader title="Needs attention" action={<Link to="/delivery" className="text-xs font-medium text-brand hover:underline">All orders</Link>} />
          {riskOrders.length > 0 ? (
            <ul className="space-y-3">
              {riskOrders.slice(0, 6).map((order) => {
                const risk = order.riskLevel ?? 'MEDIUM';
                const borderColor = risk === 'HIGH' ? 'var(--risk)' : risk === 'MEDIUM' ? 'var(--warn)' : 'var(--ok)';
                return (
                  <li key={order.id}>
                    <Link
                      to={`/orders/${order.id}`}
                      className="block border-l-2 py-1 pl-3 hover:bg-bg"
                      style={{ borderColor }}
                    >
                      <p className="text-sm font-semibold text-ink">{order.orderId}</p>
                      <p className="text-xs text-ink-muted">{order.customer?.name ?? 'Customer'} · {order.garmentType}</p>
                      <p className="mt-1 text-xs text-ink">{order.riskReason ?? 'Delivery needs attention.'}</p>
                    </Link>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="py-8 text-center text-sm text-ink-muted">No orders need attention.</p>
          )}
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card padding="md">
          <CardHeader title="Pending payments" action={<Link to="/payments" className="text-xs font-medium text-brand hover:underline">View all</Link>} />
          {pendingOrders.length > 0 ? (
            <div className="table-wrapper">
              <table className="data-table min-w-[420px]">
                <thead>
                  <tr className="border-b border-line text-xs text-ink-muted">
                    <th className="pb-2 pr-3 font-medium">Order</th>
                    <th className="pb-2 pr-3 font-medium">Customer</th>
                    <th className="pb-2 text-right font-medium">Balance</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {pendingOrders.slice(0, 6).map((order) => (
                    <tr key={order.id}>
                      <td className="py-2.5 pr-3">
                        <Link to={`/orders/${order.id}`} className="text-sm font-medium text-brand hover:underline">{order.orderId}</Link>
                      </td>
                      <td className="py-2.5 pr-3 text-sm text-ink">{order.customer?.name ?? 'Customer'}</td>
                      <td className="py-2.5 text-right text-sm font-medium text-ink">{formatCurrency(order.balanceAmount)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="py-8 text-center text-sm text-ink-muted">No pending balances.</p>
          )}
        </Card>

        <Card padding="md">
          <CardHeader title="Low stock" action={<Link to="/inventory" className="text-xs font-medium text-brand hover:underline">View inventory</Link>} />
          {lowStockItems.length > 0 ? (
            <div className="table-wrapper">
              <table className="data-table min-w-[360px]">
                <thead>
                  <tr className="border-b border-line text-xs text-ink-muted">
                    <th className="pb-2 pr-3 font-medium">Item</th>
                    <th className="pb-2 pr-3 text-right font-medium">In stock</th>
                    <th className="pb-2 text-right font-medium">Minimum</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {lowStockItems.slice(0, 6).map((item) => (
                    <tr key={item.id}>
                      <td className="py-2.5 pr-3">
                        <p className="text-sm font-medium text-ink">{item.name}</p>
                        <p className="text-xs text-ink-muted">{item.category}</p>
                      </td>
                      <td className="py-2.5 pr-3 text-right text-sm text-risk">{item.quantity} {item.unit}</td>
                      <td className="py-2.5 text-right text-sm text-ink-muted">{item.minimumStock} {item.unit}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="py-8 text-center text-sm text-ink-muted">No low-stock items.</p>
          )}
        </Card>
      </div>
    </div>
  );
};

export default DashboardPage;
