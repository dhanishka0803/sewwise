import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import { Customer } from '../../types';
import { Plus, Search, Users, Eye, Edit2, Trash2, ShoppingBag, Ruler } from 'lucide-react';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Card from '../../components/ui/Card';
import LoadingState from '../../components/ui/LoadingState';
import EmptyState from '../../components/ui/EmptyState';
import ConfirmDialog from '../../components/ui/ConfirmDialog';
import Pagination from '../../components/ui/Pagination';
import Modal from '../../components/ui/Modal';
import CustomerForm from './CustomerForm';
import toast from 'react-hot-toast';
import { formatDate, getInitials } from '../../utils';

const CustomersPage: React.FC = () => {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editCustomer, setEditCustomer] = useState<Customer | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const limit = 10;

  const fetchCustomers = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await api.get('/customers', { params: { page, limit, search: search || undefined } });
      if (res.data.success) {
        setCustomers(res.data.data);
        setTotal(res.data.pagination?.total || res.data.data.length);
      }
    } catch { toast.error('Failed to load customers'); }
    finally { setIsLoading(false); }
  }, [page, search]);

  useEffect(() => {
    const t = setTimeout(fetchCustomers, 300);
    return () => clearTimeout(t);
  }, [fetchCustomers]);

  const handleDelete = async () => {
    if (!deleteId) return;
    setDeleteLoading(true);
    try {
      await api.delete(`/customers/${deleteId}`);
      toast.success('Customer deleted');
      setDeleteId(null);
      fetchCustomers();
    } catch (e: unknown) { toast.error(e instanceof Error ? e.message : 'Failed to delete'); }
    finally { setDeleteLoading(false); }
  };

  const handleSaved = () => { setShowForm(false); setEditCustomer(null); fetchCustomers(); };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="page-header">
        <div>
          <h1 className="text-xl font-bold text-ink">Customers</h1>
          <p className="text-sm text-ink-muted mt-0.5">{total} total customers</p>
        </div>
        <Button onClick={() => { setEditCustomer(null); setShowForm(true); }} icon={<Plus className="w-4 h-4" />}>
          Add Customer
        </Button>
      </div>

      <Input
        placeholder="Search by name, phone, or email..."
        icon={<Search className="w-4 h-4" />}
        value={search}
        onChange={(e) => { setSearch(e.target.value); setPage(1); }}
      />

      {isLoading ? <LoadingState text="Loading customers..." /> :
       customers.length === 0 ? (
        <EmptyState
          icon={<Users className="w-6 h-6" />}
          title={search ? 'No matching customers' : 'No customers on file'}
          description={search ? 'Try another name, phone number, or email address.' : 'Add a customer to keep their measurements, fittings, and orders together.'}
          action={!search ? { label: 'Add Customer', onClick: () => setShowForm(true) } : undefined}
        />
      ) : (
        <>
          {/* Desktop table */}
          <div className="hidden md:block table-wrapper">
            <table className="data-table">
              <thead><tr>
                <th>Customer</th><th>Contact</th><th>Gender</th>
                <th>Orders</th><th>Measurements</th><th>Joined</th><th>Actions</th>
              </tr></thead>
              <tbody>
                {customers.map((c) => (
                  <tr key={c.id}>
                    <td>
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-surface-muted border border-pink-soft flex items-center justify-center text-xs font-bold text-rose flex-shrink-0">
                          {getInitials(c.name)}
                        </div>
                        <div>
                          <p className="font-medium text-ink">{c.name}</p>
                          <p className="text-xs text-ink-subtle">{c.customerId}</p>
                        </div>
                      </div>
                    </td>
                    <td>
                      <p>{c.phone}</p>
                      {c.email && <p className="text-xs text-ink-subtle">{c.email}</p>}
                    </td>
                    <td className="capitalize">{c.gender?.toLowerCase() || '–'}</td>
                    <td>{c._count?.orders ?? 0}</td>
                    <td>{c._count?.measurementVersions ?? 0} versions</td>
                    <td>{formatDate(c.createdAt)}</td>
                    <td>
                      <div className="flex items-center gap-1">
                        <Link to={`/customers/${c.id}`} className="p-1.5 rounded-lg hover:bg-surface-raised text-ink-muted hover:text-rose" title="View"><Eye className="w-4 h-4" /></Link>
                        <button onClick={() => { setEditCustomer(c); setShowForm(true); }} className="p-1.5 rounded-lg hover:bg-surface-raised text-ink-muted hover:text-rose"><Edit2 className="w-4 h-4" /></button>
                        <button onClick={() => setDeleteId(c.id)} className="p-1.5 rounded-lg hover:bg-blush text-ink-muted hover:text-risk"><Trash2 className="w-4 h-4" /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile cards */}
          <div className="md:hidden space-y-3">
            {customers.map((c) => (
              <Card key={c.id} padding="md">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-full bg-surface-muted border border-pink-soft flex items-center justify-center text-sm font-bold text-rose flex-shrink-0">
                    {getInitials(c.name)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between">
                      <p className="font-semibold text-ink">{c.name}</p>
                      <Link to={`/customers/${c.id}`} className="text-rose text-xs font-medium">View →</Link>
                    </div>
                    <p className="text-xs text-ink-muted">{c.phone}</p>
                    <div className="flex gap-3 mt-2 text-xs text-ink-subtle">
                      <span className="flex items-center gap-1"><ShoppingBag className="w-3 h-3" />{c._count?.orders ?? 0} orders</span>
                      <span className="flex items-center gap-1"><Ruler className="w-3 h-3" />{c._count?.measurementVersions ?? 0} measurements</span>
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>

          <Pagination page={page} totalPages={Math.ceil(total / limit)} onPageChange={setPage} total={total} limit={limit} />
        </>
      )}

      <Modal isOpen={showForm} onClose={() => { setShowForm(false); setEditCustomer(null); }} title={editCustomer ? 'Edit Customer' : 'Add New Customer'} size="lg">
        <CustomerForm customer={editCustomer} onSaved={handleSaved} onCancel={() => { setShowForm(false); setEditCustomer(null); }} />
      </Modal>

      <ConfirmDialog
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        title="Delete Customer"
        message="Are you sure you want to delete this customer? All associated data may be affected."
        confirmLabel="Delete"
        loading={deleteLoading}
      />
    </div>
  );
};

export default CustomersPage;
