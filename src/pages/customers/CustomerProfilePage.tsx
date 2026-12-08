import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { Customer, Order, MeasurementVersion, Design, Alteration, Payment } from '../../types';
import { Tabs, TabList, Tab, TabPanel } from '../../components/ui/Tabs';
import { OrderStatusBadge } from '../../components/ui/Badge';
import LoadingState from '../../components/ui/LoadingState';
import { useAuth } from '../../context/AuthContext';
import Card, { CardHeader } from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Modal from '../../components/ui/Modal';
import CustomerForm from './CustomerForm';
import AuthenticatedImage from '../../components/ui/AuthenticatedImage';
import toast from 'react-hot-toast';
import {
  ArrowLeft, Phone, Mail, MapPin, Edit2, Plus, ShoppingBag,
  Ruler, Image, Scissors, CreditCard, FileText, Calendar, Copy
} from 'lucide-react';
import { formatDate, formatCurrency, getInitials } from '../../utils';

const CustomerProfilePage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [measurements, setMeasurements] = useState<MeasurementVersion[]>([]);
  const [designs, setDesigns] = useState<Design[]>([]);
  const [alterations, setAlterations] = useState<Alteration[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showEdit, setShowEdit] = useState(false);
  const [customerInvitation, setCustomerInvitation] = useState<{ code: string; expiresAt: string } | null>(null);
  const [isCreatingInvitation, setIsCreatingInvitation] = useState(false);

  useEffect(() => { if (id) fetchAll(); }, [id]);

  const fetchAll = async () => {
    setIsLoading(true);
    try {
      const [cRes, oRes, mRes, dRes, aRes, pRes] = await Promise.all([
        api.get(`/customers/${id}`),
        api.get(`/orders?customerId=${id}`),
        api.get(`/customers/${id}/measurements`),
        api.get(`/designs?customerId=${id}`),
        api.get(`/alterations?customerId=${id}`),
        api.get('/payments', { params: { customerId: id } }),
      ]);
      if (cRes.data.success) setCustomer(cRes.data.data);
      if (oRes.data.success) setOrders(oRes.data.data);
      if (mRes.data.success) setMeasurements(mRes.data.data);
      if (dRes.data.success) setDesigns(dRes.data.data);
      if (aRes.data.success) setAlterations(aRes.data.data);
      if (pRes.data.success) setPayments(pRes.data.data);
    } catch { toast.error('Failed to load customer'); navigate('/customers'); }
    finally { setIsLoading(false); }
  };

  const createCustomerInvitation = async () => {
    if (!id) return;
    setIsCreatingInvitation(true);
    try {
      const response = await api.post(`/customers/${id}/invitations`);
      setCustomerInvitation(response.data.data);
      toast.success('Customer portal invitation created.');
    } catch (error: unknown) {
      toast.error(error instanceof Error ? error.message : 'Unable to create the invitation.');
    } finally {
      setIsCreatingInvitation(false);
    }
  };

  const copyCustomerInvitation = async () => {
    if (!customerInvitation) return;
    try {
      await navigator.clipboard.writeText(customerInvitation.code);
      toast.success('Invitation code copied.');
    } catch {
      toast.error('Unable to copy the code. Select and copy it manually.');
    }
  };

  if (isLoading) return <LoadingState />;
  if (!customer) return null;

  const totalPaid = payments.reduce((s, p) => s + p.amount, 0);
  const totalBilled = orders.reduce((s, o) => s + o.totalAmount, 0);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Back + header */}
      <div>
        <Link to="/customers" className="flex items-center gap-1.5 text-sm text-ink-muted hover:text-ink mb-4 w-fit">
          <ArrowLeft className="w-4 h-4" /> Back to Customers
        </Link>
        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-pink-soft border-2 border-pink-soft flex items-center justify-center text-2xl font-bold text-rose">
              {getInitials(customer.name)}
            </div>
            <div>
              <h1 className="text-xl font-bold text-ink">{customer.name}</h1>
              <p className="text-sm text-ink-muted">{customer.customerId}</p>
              <div className="flex gap-3 mt-1">
                {customer.phone && <span className="flex items-center gap-1 text-xs text-ink-muted"><Phone className="w-3 h-3" />{customer.phone}</span>}
                {customer.email && <span className="flex items-center gap-1 text-xs text-ink-muted"><Mail className="w-3 h-3" />{customer.email}</span>}
              </div>
            </div>
          </div>
          <div className="sm:ml-auto flex gap-2">
            <Button variant="secondary" onClick={() => setShowEdit(true)} icon={<Edit2 className="w-4 h-4" />} size="sm">Edit</Button>
            <Link to={`/orders/new?customerId=${id}`}>
              <Button icon={<Plus className="w-4 h-4" />} size="sm">New Order</Button>
            </Link>
            {user?.role === 'OWNER' && (
              <Button variant="secondary" onClick={createCustomerInvitation} loading={isCreatingInvitation} size="sm">
                Invite to Portal
              </Button>
            )}
          </div>
        </div>
        {customerInvitation && (
          <div className="mt-4 rounded-lg border border-pink-soft bg-blush p-3">
            <label className="form-label" htmlFor="customer-portal-code">Customer portal link code</label>
            <div className="flex flex-col gap-2 sm:flex-row">
              <input id="customer-portal-code" readOnly value={customerInvitation.code} className="form-input min-w-0 font-mono text-xs" />
              <Button variant="secondary" size="sm" onClick={copyCustomerInvitation} icon={<Copy className="h-4 w-4" />}>Copy</Button>
            </div>
            <p className="mt-1 text-xs text-ink-muted">
              Share this one-time code with the customer when they create an account. Expires {new Date(customerInvitation.expiresAt).toLocaleString()}.
            </p>
          </div>
        )}
      </div>

      {/* Quick stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Total Orders', value: orders.length, icon: <ShoppingBag className="w-4 h-4 text-rose" /> },
          { label: 'Measurement Versions', value: measurements.length, icon: <Ruler className="w-4 h-4 text-success" /> },
          { label: 'Total Billed', value: formatCurrency(totalBilled), icon: <CreditCard className="w-4 h-4 text-warning" /> },
          { label: 'Total Paid', value: formatCurrency(totalPaid), icon: <CreditCard className="w-4 h-4 text-success" /> },
        ].map((s) => (
          <Card key={s.label} padding="sm">
            <div className="flex items-center gap-2">
              {s.icon}
              <div>
                <p className="text-xs text-ink-muted">{s.label}</p>
                <p className="font-bold text-ink">{s.value}</p>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Tabs */}
      <Card padding="none">
        <Tabs defaultTab="overview">
          <TabList className="px-4">
            <Tab id="overview" icon={<FileText className="w-4 h-4" />}>Overview</Tab>
            <Tab id="measurements" icon={<Ruler className="w-4 h-4" />} count={measurements.length}>Measurements</Tab>
            <Tab id="orders" icon={<ShoppingBag className="w-4 h-4" />} count={orders.length}>Orders</Tab>
            <Tab id="designs" icon={<Image className="w-4 h-4" />} count={designs.length}>Designs</Tab>
            <Tab id="alterations" icon={<Scissors className="w-4 h-4" />} count={alterations.length}>Alterations</Tab>
            <Tab id="payments" icon={<CreditCard className="w-4 h-4" />} count={payments.length}>Payments</Tab>
          </TabList>

          <div className="p-5">
            <TabPanel id="overview">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <h3 className="section-title mb-3">Contact Information</h3>
                  <div className="space-y-2 text-sm">
                    {[
                      { icon: <Phone className="w-4 h-4" />, label: 'Phone', value: customer.phone },
                      { icon: <Mail className="w-4 h-4" />, label: 'Email', value: customer.email || '–' },
                      { icon: <MapPin className="w-4 h-4" />, label: 'Address', value: customer.address || '–' },
                      { icon: <Calendar className="w-4 h-4" />, label: 'Date of Birth', value: customer.dateOfBirth ? formatDate(customer.dateOfBirth) : '–' },
                    ].map((item) => (
                      <div key={item.label} className="flex gap-3 p-2.5 rounded-lg bg-surface-raised">
                        <span className="text-ink-subtle mt-0.5">{item.icon}</span>
                        <div>
                          <p className="text-xs text-ink-subtle">{item.label}</p>
                          <p className="text-sm text-ink">{item.value}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
                <div>
                  <h3 className="section-title mb-3">Notes</h3>
                  <div className="p-3 rounded-xl bg-surface-muted border border-secondary-300 text-sm text-ink min-h-[80px]">
                    {customer.notes || <span className="text-ink-subtle italic">No notes added.</span>}
                  </div>
                  {measurements[0] && (
                    <div className="mt-4">
                      <h3 className="section-title mb-2">Latest Fit Preference</h3>
                      <div className="p-3 rounded-xl bg-blush border border-pink-soft text-sm">
                        <p className="font-medium text-rose">
                          {measurements[0].fitPreferences?.fitType || 'Regular'} fit
                        </p>
                        {measurements[0].fitPreferences?.notes && (
                          <p className="text-rose text-xs mt-1">{measurements[0].fitPreferences.notes}</p>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </TabPanel>

            <TabPanel id="measurements">
              <div className="flex justify-between items-center mb-4">
                <h3 className="section-title">Measurement History</h3>
                <Link to={`/measurements/${id}`}>
                  <Button size="sm" icon={<Ruler className="w-3.5 h-3.5" />}>Manage Measurements</Button>
                </Link>
              </div>
              {measurements.length === 0 ? (
                <div className="py-8 text-center text-sm text-ink-subtle">No measurements saved for this customer.</div>
              ) : (
                <div className="space-y-3">
                  {measurements.map((mv, i) => (
                    <div key={mv.id} className="p-4 rounded-xl border border-surface-border bg-surface-raised">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <span className="font-semibold text-sm text-ink">Version {mv.versionNumber}</span>
                          {mv.label && <span className="ml-2 text-xs text-ink-muted">– {mv.label}</span>}
                          {i === 0 && <span className="ml-2 status-label status-ready">Latest</span>}
                        </div>
                        <span className="text-xs text-ink-subtle">{formatDate(mv.createdAt)}</span>
                      </div>
                      <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                        {mv.measurements.slice(0, 5).map((m) => (
                          <div key={m.id} className="bg-surface rounded-lg p-2 text-center border border-surface-border">
                            <p className="text-xs text-ink-muted">{m.name}</p>
                            <p className="text-sm font-bold text-ink">{m.value}"</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </TabPanel>

            <TabPanel id="orders">
              <div className="flex justify-between items-center mb-4">
                <h3 className="section-title">Order History</h3>
                <Link to={`/orders/new?customerId=${id}`}>
                  <Button size="sm" icon={<Plus className="w-3.5 h-3.5" />}>New Order</Button>
                </Link>
              </div>
              {orders.length === 0 ? (
                <div className="py-8 text-center text-sm text-ink-subtle">No orders have been placed for this customer.</div>
              ) : (
                <div className="space-y-2">
                  {orders.map((o) => (
                    <Link key={o.id} to={`/orders/${o.id}`} className="flex items-center gap-3 p-3 rounded-xl bg-surface-raised hover:bg-surface-raised transition-colors">
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-sm text-ink">{o.orderId}</span>
                          <OrderStatusBadge status={o.status} />
                        </div>
                        <p className="text-xs text-ink-muted mt-0.5">{o.garmentType} · Due {formatDate(o.expectedDeliveryDate)}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold text-sm text-ink">{formatCurrency(o.totalAmount)}</p>
                        <p className="text-xs text-ink-subtle">Bal: {formatCurrency(o.balanceAmount)}</p>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </TabPanel>

            <TabPanel id="designs">
              <div className="flex justify-between items-center mb-4">
                <h3 className="section-title">Design Library</h3>
                <Link to={`/designs?customerId=${id}`}>
                  <Button size="sm" icon={<Plus className="w-3.5 h-3.5" />}>Add Design</Button>
                </Link>
              </div>
              {designs.length === 0 ? (
                <div className="py-8 text-center text-sm text-ink-subtle">No design references have been added for this customer.</div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                  {designs.map((d) => (
                    <div key={d.id} className="rounded-xl border border-surface-border overflow-hidden bg-surface-raised">
                      <div className="h-32 bg-surface-raised flex items-center justify-center">
                        {d.imageUrl ? (
                          <AuthenticatedImage
                            src={d.imageUrl}
                            alt={d.name}
                            className="h-full w-full object-cover"
                            fallback={<Image className="w-8 h-8 text-ink-subtle" />}
                          />
                        ) : (
                          <Image className="w-8 h-8 text-ink-subtle" />
                        )}
                      </div>
                      <div className="p-2">
                        <p className="text-xs font-medium text-ink truncate">{d.name}</p>
                        <p className="text-xs text-ink-subtle">{d.category}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </TabPanel>

            <TabPanel id="alterations">
              <h3 className="section-title mb-4">Alteration History</h3>
              {alterations.length === 0 ? (
                <div className="py-8 text-center text-sm text-ink-subtle">No alterations yet for this customer.</div>
              ) : (
                <div className="space-y-3">
                  {alterations.map((a) => (
                    <div key={a.id} className="flex items-start gap-3 p-3 rounded-xl bg-surface-raised border border-surface-border">
                      <div className="w-8 h-8 rounded-full bg-pink-soft flex items-center justify-center flex-shrink-0"><Scissors className="w-4 h-4 text-rose" /></div>
                      <div className="flex-1">
                        <div className="flex justify-between">
                          <p className="text-sm font-medium text-ink">{a.measurementName} adjusted</p>
                          <span className="text-xs text-ink-subtle">{formatDate(a.date)}</span>
                        </div>
                        <p className="text-sm text-ink-light">
                          <span className="line-through text-risk">{a.oldValue}"</span>
                          {' → '}
                          <span className="text-success font-medium">{a.newValue}"</span>
                          <span className="ml-1 text-ink-subtle">({a.newValue > a.oldValue ? '+' : ''}{(a.newValue - a.oldValue).toFixed(1)}")</span>
                        </p>
                        {a.reason && <p className="text-xs text-ink-muted mt-0.5">Reason: {a.reason}</p>}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </TabPanel>

            <TabPanel id="payments">
              <h3 className="section-title mb-4">Payment History</h3>
              {payments.length === 0 ? (
                <div className="py-8 text-center text-sm text-ink-subtle">No payments have been recorded for this customer's orders.</div>
              ) : (
                <div className="space-y-2">
                  {payments.map((p) => (
                    <div key={p.id} className="flex items-center justify-between p-3 rounded-xl bg-surface-raised border border-surface-border">
                      <div>
                        <p className="text-sm font-medium text-ink">{formatCurrency(p.amount)}</p>
                        <p className="text-xs text-ink-subtle">{p.method} · {formatDate(p.date)}</p>
                      </div>
                      <span className="text-xs text-ink-subtle">Order #{p.orderId?.slice(-6)}</span>
                    </div>
                  ))}
                </div>
              )}
            </TabPanel>
          </div>
        </Tabs>
      </Card>

      <Modal isOpen={showEdit} onClose={() => setShowEdit(false)} title="Edit Customer" size="lg">
        <CustomerForm customer={customer} onSaved={() => { setShowEdit(false); fetchAll(); }} onCancel={() => setShowEdit(false)} />
      </Modal>
    </div>
  );
};

export default CustomerProfilePage;
