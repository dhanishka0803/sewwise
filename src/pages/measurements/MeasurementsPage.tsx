import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import { Customer } from '../../types';
import { Ruler, Search, Users } from 'lucide-react';
import Input from '../../components/ui/Input';
import Card from '../../components/ui/Card';
import LoadingState from '../../components/ui/LoadingState';
import EmptyState from '../../components/ui/EmptyState';
import { formatDate, getInitials } from '../../utils';
import toast from 'react-hot-toast';

const MeasurementsPage: React.FC = () => {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [search, setSearch] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  const fetchCustomers = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await api.get('/customers', { params: { search: search || undefined, limit: 50 } });
      if (res.data.success) setCustomers(res.data.data);
    } catch { toast.error('Failed to load'); }
    finally { setIsLoading(false); }
  }, [search]);

  useEffect(() => {
    const t = setTimeout(fetchCustomers, 300);
    return () => clearTimeout(t);
  }, [fetchCustomers]);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="page-header">
        <div>
          <h1 className="text-xl font-bold text-ink">Measurement Passports</h1>
          <p className="text-sm text-ink-muted mt-0.5">Digital measurement history for all customers</p>
        </div>
      </div>

      <Input
        placeholder="Search customer by name or phone..."
        icon={<Search className="w-4 h-4" />}
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      {isLoading ? <LoadingState /> : customers.length === 0 ? (
        <EmptyState icon={<Users className="w-6 h-6" />} title={search ? 'No matching customers' : 'No customers on file'} description={search ? 'Try another name or phone number.' : 'Add a customer before recording their measurements.'} />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {customers.map((c) => (
            <Link key={c.id} to={`/measurements/${c.id}`}>
              <Card hover padding="md" className="h-full">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 rounded-full bg-surface-muted border border-pink-soft flex items-center justify-center text-sm font-bold text-rose flex-shrink-0">
                    {getInitials(c.name)}
                  </div>
                  <div>
                    <p className="font-semibold text-ink">{c.name}</p>
                    <p className="text-xs text-ink-subtle">{c.customerId}</p>
                  </div>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="flex items-center gap-1.5 text-ink-muted">
                    <Ruler className="w-3.5 h-3.5" />
                    {c._count?.measurementVersions ?? 0} version{(c._count?.measurementVersions ?? 0) !== 1 ? 's' : ''}
                  </span>
                  <span className="text-xs text-ink-subtle">View Passport →</span>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};

export default MeasurementsPage;
