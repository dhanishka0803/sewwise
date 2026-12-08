import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import { Alteration } from '../../types';
import { Search, Scissors } from 'lucide-react';
import Input from '../../components/ui/Input';
import Card from '../../components/ui/Card';
import LoadingState from '../../components/ui/LoadingState';
import EmptyState from '../../components/ui/EmptyState';
import { formatDate } from '../../utils';
import toast from 'react-hot-toast';

const AlterationsPage: React.FC = () => {
  const [alterations, setAlterations] = useState<Alteration[]>([]);
  const [search, setSearch] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  const fetchAlterations = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await api.get('/alterations', { params: { search: search || undefined } });
      if (res.data.success) setAlterations(res.data.data);
    } catch { toast.error('Failed to load'); }
    finally { setIsLoading(false); }
  }, [search]);

  useEffect(() => {
    const t = setTimeout(fetchAlterations, 300);
    return () => clearTimeout(t);
  }, [fetchAlterations]);

  // Group by order
  const grouped = alterations.reduce<Record<string, Alteration[]>>((acc, a) => {
    const key = a.orderId;
    if (!acc[key]) acc[key] = [];
    acc[key].push(a);
    return acc;
  }, {});

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="page-header">
        <div>
          <h1 className="text-xl font-bold text-ink">Alteration History</h1>
          <p className="text-sm text-ink-muted">{alterations.length} alterations recorded</p>
        </div>
      </div>

      <Input placeholder="Search by customer, order, measurement..." icon={<Search className="w-4 h-4" />} value={search} onChange={(e) => setSearch(e.target.value)} />

      {isLoading ? <LoadingState /> : alterations.length === 0 ? (
        <EmptyState icon={<Scissors className="w-6 h-6" />} title={search ? 'No matching alterations' : 'No alterations recorded'} description={search ? 'Try another customer name, order number, or measurement.' : 'Alterations for customer fittings will appear here after they are recorded on an order.'} />
      ) : (
        <div className="space-y-4">
          {Object.entries(grouped).map(([orderId, alts]) => {
            const first = alts[0];
            return (
              <Card key={orderId} padding="md">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <Link to={`/orders/${orderId}`} className="text-sm font-semibold text-rose hover:underline">
                      {first.order?.orderId || `Order #${orderId.slice(-6)}`}
                    </Link>
                    <p className="text-xs text-ink-muted">{first.customer?.name} · {first.garment}</p>
                  </div>
                  <span className="badge bg-surface-muted text-rose">{alts.length} alteration{alts.length !== 1 ? 's' : ''}</span>
                </div>
                <div className="space-y-2">
                  {alts.map((a) => (
                    <div key={a.id} className="flex items-start gap-3 p-3 rounded-xl bg-surface-raised">
                      <div className="w-7 h-7 rounded-full bg-pink-soft flex items-center justify-center flex-shrink-0">
                        <Scissors className="w-3.5 h-3.5 text-rose" />
                      </div>
                      <div className="flex-1">
                        <div className="flex justify-between items-start">
                          <p className="text-sm font-medium text-ink">{a.measurementName}</p>
                          <span className="text-xs text-ink-subtle">{formatDate(a.date)}</span>
                        </div>
                        <p className="text-sm text-ink-light">
                          <span className="line-through text-risk">{a.oldValue}"</span>
                          {' → '}
                          <span className="text-success font-medium">{a.newValue}"</span>
                          <span className={`ml-2 text-xs font-semibold ${a.newValue > a.oldValue ? 'text-success' : 'text-risk'}`}>
                            ({a.newValue > a.oldValue ? '+' : ''}{(a.newValue - a.oldValue).toFixed(1)}")
                          </span>
                        </p>
                        {a.reason && <p className="text-xs text-ink-muted mt-0.5">Reason: {a.reason}</p>}
                        {a.staffName && <p className="text-xs text-ink-subtle">By: {a.staffName}</p>}
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default AlterationsPage;
