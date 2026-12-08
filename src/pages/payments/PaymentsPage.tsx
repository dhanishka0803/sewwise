import React, { useState, useEffect, useCallback } from 'react';
import api from '../../services/api';
import { Payment } from '../../types';
import { CreditCard, Search, TrendingUp } from 'lucide-react';
import Input from '../../components/ui/Input';
import Card, { CardHeader } from '../../components/ui/Card';
import LoadingState from '../../components/ui/LoadingState';
import EmptyState from '../../components/ui/EmptyState';
import Pagination from '../../components/ui/Pagination';
import { formatDate, formatCurrency, formatRelativeDate } from '../../utils';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';

const PaymentsPage: React.FC = () => {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [stats, setStats] = useState({ today: 0, week: 0, month: 0, pending: 0, pendingAmount: 0 });
  const limit = 15;

  const fetchPayments = useCallback(async () => {
    setIsLoading(true);
    try {
      const [pRes, sRes] = await Promise.all([
        api.get('/payments', { params: { page, limit, search: search || undefined } }),
        api.get('/analytics/payments'),
      ]);
      if (pRes.data.success) {
        setPayments(pRes.data.data);
        setTotal(pRes.data.pagination?.total || pRes.data.data.length);
      }
      if (sRes.data.success) setStats(sRes.data.data);
    } catch { toast.error('Failed to load payments'); }
    finally { setIsLoading(false); }
  }, [page, search]);

  useEffect(() => {
    const t = setTimeout(fetchPayments, 300);
    return () => clearTimeout(t);
  }, [fetchPayments]);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="page-header">
        <div>
          <h1 className="text-xl font-bold text-ink">Payments</h1>
          <p className="text-sm text-ink-muted">Track collections and balances</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: "Today's Collection", value: formatCurrency(stats.today), color: 'text-success' },
          { label: 'This Week', value: formatCurrency(stats.week), color: 'text-rose' },
          { label: 'This Month', value: formatCurrency(stats.month), color: 'text-mauve' },
          { label: 'Pending Amount', value: formatCurrency(stats.pendingAmount), color: 'text-risk', sub: `${stats.pending} orders` },
        ].map((s) => (
          <Card key={s.label} padding="md">
            <p className="text-xs text-ink-muted">{s.label}</p>
            <p className={`text-xl font-bold mt-1 ${s.color}`}>{s.value}</p>
            {s.sub && <p className="text-xs text-ink-subtle mt-0.5">{s.sub}</p>}
          </Card>
        ))}
      </div>

      <Input placeholder="Search by customer or order ID..." icon={<Search className="w-4 h-4" />} value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} />

      {isLoading ? <LoadingState /> : payments.length === 0 ? (
        <EmptyState icon={<CreditCard className="w-6 h-6" />} title={search ? 'No matching payments' : 'No payments recorded'} description={search ? 'Try another customer name or order number.' : 'Payments collected for customer orders will appear here.'} />
      ) : (
        <>
          {/* Desktop table */}
          <div className="hidden md:block table-wrapper">
            <table className="data-table">
              <thead><tr>
                <th>Order</th><th>Customer</th><th>Amount</th>
                <th>Method</th><th>Date</th>
              </tr></thead>
              <tbody>
                {payments.map((p) => (
                  <tr key={p.id}>
                    <td>
                      {p.order ? (
                        <Link to={`/orders/${p.orderId}`} className="text-rose font-medium hover:underline">{p.order.orderId}</Link>
                      ) : <span className="text-ink-subtle">—</span>}
                    </td>
                    <td>{p.customer?.name || '–'}</td>
                    <td className="font-semibold text-success">{formatCurrency(p.amount)}</td>
                    <td>
                      <span className="badge bg-surface-raised text-ink-light">{p.method.replace('_', ' ')}</span>
                    </td>
                    <td>{formatDate(p.date)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile */}
          <div className="md:hidden space-y-3">
            {payments.map((p) => (
              <Card key={p.id} padding="md">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-semibold text-success text-lg">{formatCurrency(p.amount)}</p>
                    <p className="text-sm text-ink">{p.customer?.name}</p>
                    <p className="text-xs text-ink-subtle">{p.method.replace('_', ' ')} · {formatDate(p.date)}</p>
                  </div>
                  {p.order && (
                    <Link to={`/orders/${p.orderId}`} className="text-xs text-rose font-medium">{p.order.orderId}</Link>
                  )}
                </div>
              </Card>
            ))}
          </div>

          <Pagination page={page} totalPages={Math.ceil(total / limit)} onPageChange={setPage} total={total} limit={limit} />
        </>
      )}
    </div>
  );
};

export default PaymentsPage;
