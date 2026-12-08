import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import Card, { CardHeader } from '../../components/ui/Card';
import LoadingState from '../../components/ui/LoadingState';
import { formatCurrency } from '../../utils';
import toast from 'react-hot-toast';
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';

const COLORS = ['#3A1F36', '#C8456F', '#A8708C', '#EBC9D5', '#C9A24B'];

const AnalyticsPage: React.FC = () => {
  const [analytics, setAnalytics] = useState<Record<string, unknown>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [dateRange, setDateRange] = useState('30');

  useEffect(() => { fetchAnalytics(); }, [dateRange]);

  const fetchAnalytics = async () => {
    setIsLoading(true);
    try {
      const res = await api.get('/analytics/full', { params: { days: dateRange } });
      if (res.data.success) setAnalytics(res.data.data);
    } catch { toast.error('Failed to load analytics'); }
    finally { setIsLoading(false); }
  };

  const stats = (analytics.stats || {}) as Record<string, number>;
  const revenueData = (analytics.revenueOverTime || []) as { date: string; revenue: number }[];
  const ordersData = (analytics.ordersOverTime || []) as { date: string; count: number }[];
  const topGarments = (analytics.topGarments || []) as { garment: string; count: number }[];
  const ordersByStatus = (analytics.ordersByStatus || []) as { status: string; value: number }[];
  const deliveryPerf = (analytics.deliveryPerformance || { onTime: 0, late: 0 }) as { onTime: number; late: number };

  const metricCards = [
    { label: 'Total Orders', value: stats.totalOrders ?? 0 },
    { label: 'Completed', value: stats.completedOrders ?? 0 },
    { label: 'Avg Order Value', value: formatCurrency(stats.avgOrderValue ?? 0) },
    { label: 'Total Revenue', value: formatCurrency(stats.totalRevenue ?? 0) },
    { label: 'Pending Payments', value: formatCurrency(stats.pendingPaymentAmount ?? 0) },
    { label: 'On-Time Delivery', value: `${stats.onTimeDeliveryRate ?? 0}%` },
    { label: 'Alteration Rate', value: `${stats.alterationRate ?? 0}%` },
    { label: 'Repeat Customers', value: stats.repeatCustomers ?? 0 },
  ];

  if (isLoading) return <LoadingState />;

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-ink">Analytics</h1>
          <p className="text-sm text-ink-muted">Business performance insights</p>
        </div>
        <select className="form-select w-40" value={dateRange} onChange={(e) => setDateRange(e.target.value)}>
          <option value="7">Last 7 days</option>
          <option value="30">Last 30 days</option>
          <option value="90">Last 3 months</option>
          <option value="365">Last year</option>
        </select>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {metricCards.map((m) => (
          <Card key={m.label} padding="md">
            <p className="text-xs text-ink-muted uppercase tracking-wide">{m.label}</p>
            <p className="text-xl font-bold text-ink mt-1">{m.value}</p>
          </Card>
        ))}
      </div>

      {/* Revenue over time */}
      <Card padding="md">
        <CardHeader title="Revenue Over Time" subtitle={`Last ${dateRange} days`} />
        {revenueData.length > 0 ? (
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={revenueData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#EBC9D5" />
              <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#7A6A74' }} />
              <YAxis tick={{ fontSize: 11, fill: '#7A6A74' }} tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}k`} />
              <Tooltip contentStyle={{ backgroundColor: '#FFFFFF', borderColor: '#EBC9D5', borderRadius: 8, color: '#3A1F36' }} formatter={(v) => [`₹${Number(v).toLocaleString('en-IN')}`, 'Revenue']} />
              <Line type="monotone" dataKey="revenue" stroke="#3A1F36" strokeWidth={2} dot={{ r: 3, fill: '#C8456F' }} />
            </LineChart>
          </ResponsiveContainer>
        ) : <div className="flex h-48 items-center justify-center text-center text-sm text-ink-subtle">No revenue recorded for this date range.</div>}
      </Card>

      {/* Orders + garments row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card padding="md">
          <CardHeader title="Orders Over Time" />
          {ordersData.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={ordersData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EBC9D5" />
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#7A6A74' }} />
                <YAxis tick={{ fontSize: 11, fill: '#7A6A74' }} />
                <Tooltip contentStyle={{ backgroundColor: '#FFFFFF', borderColor: '#EBC9D5', borderRadius: 8, color: '#3A1F36' }} />
                <Bar dataKey="count" fill="#C8456F" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : <div className="flex h-48 items-center justify-center text-center text-sm text-ink-subtle">No orders were placed in this date range.</div>}
        </Card>

        <Card padding="md">
          <CardHeader title="Top Garment Types" />
          {topGarments.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={topGarments} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#EBC9D5" />
                <XAxis type="number" tick={{ fontSize: 11, fill: '#7A6A74' }} />
                <YAxis type="category" dataKey="garment" tick={{ fontSize: 11, fill: '#7A6A74' }} width={80} />
                <Tooltip contentStyle={{ backgroundColor: '#FFFFFF', borderColor: '#EBC9D5', borderRadius: 8, color: '#3A1F36' }} />
                <Bar dataKey="count" fill="#A8708C" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : <div className="flex h-48 items-center justify-center text-center text-sm text-ink-subtle">No garment orders are available for this date range.</div>}
        </Card>
      </div>

      {/* Orders by status + Delivery performance */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card padding="md">
          <CardHeader title="Orders by Status" />
          {ordersByStatus.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={ordersByStatus} dataKey="value" nameKey="status" cx="50%" cy="50%" outerRadius={80}>
                  {ordersByStatus.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: '#FFFFFF', borderColor: '#EBC9D5', borderRadius: 8, color: '#3A1F36' }} />
                <Legend iconSize={10} />
              </PieChart>
            </ResponsiveContainer>
          ) : <div className="flex h-48 items-center justify-center text-center text-sm text-ink-subtle">No orders are available to break down by status.</div>}
        </Card>

        <Card padding="md">
          <CardHeader title="Delivery Performance" />
          <div className="space-y-4 mt-4">
            {[
              { label: 'On-time deliveries', value: deliveryPerf.onTime, total: deliveryPerf.onTime + deliveryPerf.late, color: 'bg-rose' },
              { label: 'Late deliveries', value: deliveryPerf.late, total: deliveryPerf.onTime + deliveryPerf.late, color: 'bg-gold' },
            ].map((item) => {
              const pct = item.total > 0 ? Math.round((item.value / item.total) * 100) : 0;
              return (
                <div key={item.label}>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-ink-light">{item.label}</span>
                    <span className="font-semibold">{item.value} ({pct}%)</span>
                  </div>
                  <div className="h-2 bg-surface-raised rounded-full overflow-hidden">
                    <div className={`h-full ${item.color} rounded-full`} style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
            <div className="mt-4 p-3 rounded-xl bg-surface-raised text-sm">
              <div className="flex justify-between">
                <span className="text-ink-light">Overall On-time Rate</span>
                <span className="font-bold text-ink">{stats.onTimeDeliveryRate ?? 0}%</span>
              </div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default AnalyticsPage;
