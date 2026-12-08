import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { Order, OrderStatus, Alteration, Payment } from '../../types';
import { Tabs, TabList, Tab, TabPanel } from '../../components/ui/Tabs';
import { OrderStatusBadge, RiskBadge, PriorityBadge } from '../../components/ui/Badge';
import Input from '../../components/ui/Input';
import LoadingState from '../../components/ui/LoadingState';
import Card, { CardHeader } from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Modal from '../../components/ui/Modal';
import ConfirmDialog from '../../components/ui/ConfirmDialog';
import AuthenticatedImage from '../../components/ui/AuthenticatedImage';
import toast from 'react-hot-toast';
import { ArrowLeft, Edit2, CreditCard, Scissors, ChevronDown, Calendar, User, Package, AlertTriangle, CheckCircle, Copy, Share2 } from 'lucide-react';
import { formatDate, formatCurrency, formatRelativeDate, ORDER_STATUSES, getOrderStatusLabel, getInitials } from '../../utils';
import { copyOrderTrackingId, shareOrderTracking } from '../../utils/orderTracking';

const ORDER_TIMELINE_STATUSES: OrderStatus[] = ['CONFIRMED', 'CUTTING', 'STITCHING', 'TRIAL', 'ALTERATION', 'READY', 'DELIVERED'];

const OrderDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [order, setOrder] = useState<Order | null>(null);
  const [alterations, setAlterations] = useState<Alteration[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showStatusChange, setShowStatusChange] = useState(false);
  const [showAddPayment, setShowAddPayment] = useState(false);
  const [showAddAlteration, setShowAddAlteration] = useState(false);
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);

  useEffect(() => { if (id) fetchAll(); }, [id]);

  const fetchAll = async () => {
    setIsLoading(true);
    try {
      const [oRes, aRes, pRes] = await Promise.all([
        api.get(`/orders/${id}`),
        api.get(`/alterations?orderId=${id}`),
        api.get(`/payments?orderId=${id}`),
      ]);
      if (oRes.data.success) setOrder(oRes.data.data);
      if (aRes.data.success) setAlterations(aRes.data.data);
      if (pRes.data.success) setPayments(pRes.data.data);
    } catch { toast.error('Failed to load order'); navigate('/orders'); }
    finally { setIsLoading(false); }
  };

  const handleStatusChange = async (newStatus: OrderStatus) => {
    if (!order) return;
    try {
      await api.put(`/orders/${id}/status`, { status: newStatus });
      toast.success(`Status updated to ${getOrderStatusLabel(newStatus)}`);
      setShowStatusChange(false);
      fetchAll();
    } catch (e: unknown) { toast.error(e instanceof Error ? e.message : 'Failed to update status'); }
  };

  const handleCancel = async () => {
    try {
      await api.put(`/orders/${id}/status`, { status: 'CANCELLED' });
      toast.success('Order cancelled');
      setShowCancelConfirm(false);
      fetchAll();
    } catch (e: unknown) { toast.error(e instanceof Error ? e.message : 'Failed to cancel'); }
  };

  const copyTrackingId = async () => {
    if (!order) return;
    try {
      await copyOrderTrackingId(order.orderId);
      toast.success('Order tracking ID copied');
    } catch {
      toast.error('Unable to copy the order tracking ID on this device.');
    }
  };

  const shareTrackingLink = async () => {
    if (!order) return;
    try {
      const result = await shareOrderTracking(order.orderId, order.business?.name);
      toast.success(result === 'shared' ? 'Tracking link shared' : 'Secure customer sign-in link copied');
    } catch (error: unknown) {
      if (error instanceof Error && error.name === 'AbortError') return;
      toast.error('Unable to share the order tracking link on this device.');
    }
  };

  if (isLoading) return <LoadingState />;
  if (!order) return null;

  const totalPaid = payments.reduce((s, p) => s + p.amount, 0);
  const currentStepIdx = ORDER_TIMELINE_STATUSES.indexOf(order.status);

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <Link to="/orders" className="flex items-center gap-1.5 text-sm text-ink-muted hover:text-ink mb-4 w-fit">
          <ArrowLeft className="w-4 h-4" /> Back to Orders
        </Link>
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-3 flex-wrap">
              <div>
                <p className="text-xs text-ink-subtle">Order Tracking ID</p>
                <h1 className="text-xl font-bold text-ink">{order.orderId}</h1>
              </div>
              <OrderStatusBadge status={order.status} />
              <PriorityBadge priority={order.priority} />
              {order.riskLevel && order.riskLevel !== 'LOW' && <RiskBadge risk={order.riskLevel} reason={order.riskReason} />}
            </div>
            <p className="text-sm text-ink-muted mt-1">{order.garmentType} for {order.customer?.name}</p>
          </div>
          <div className="flex gap-2">
            <Button variant="secondary" size="sm" onClick={copyTrackingId} icon={<Copy className="w-3.5 h-3.5" />}>
              Copy ID
            </Button>
            <Button variant="secondary" size="sm" onClick={shareTrackingLink} icon={<Share2 className="w-3.5 h-3.5" />}>
              Share
            </Button>
            {order.status !== 'DELIVERED' && order.status !== 'CANCELLED' && (
              <Button variant="secondary" size="sm" onClick={() => setShowStatusChange(true)} icon={<Edit2 className="w-3.5 h-3.5" />}>
                Update Status
              </Button>
            )}
            {order.status !== 'CANCELLED' && order.status !== 'DELIVERED' && (
              <Button variant="danger" size="sm" onClick={() => setShowCancelConfirm(true)}>Cancel Order</Button>
            )}
          </div>
        </div>
      </div>

      {/* Risk alert */}
      {order.riskLevel === 'HIGH' && (
        <div className="flex items-start gap-3 p-4 rounded-xl bg-blush border border-pink-soft">
          <AlertTriangle className="w-5 h-5 text-risk mt-0.5 flex-shrink-0" />
          <div>
            <p className="font-semibold text-sm text-risk">High Delivery Risk</p>
            <p className="text-sm text-risk mt-0.5">{order.riskReason}</p>
          </div>
        </div>
      )}

      {/* Order progress timeline */}
      <Card padding="md">
        <CardHeader title="Production Timeline" />
        <div className="flex items-center gap-1 overflow-x-auto pb-2 no-scrollbar">
          {ORDER_TIMELINE_STATUSES.map((s, i) => {
            const isCompleted = currentStepIdx > i;
            const isCurrent = currentStepIdx === i;
            return (
              <React.Fragment key={s}>
                <div className="flex flex-col items-center gap-1 flex-shrink-0">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold border-2 ${
                    isCompleted ? 'bg-success border-success text-blush' :
                    isCurrent ? 'bg-ink border-rose text-blush' :
                    'bg-surface border-surface-border text-ink-subtle'
                  }`}>
                    {isCompleted ? <CheckCircle className="w-4 h-4" /> : i + 1}
                  </div>
                  <span className={`text-xs whitespace-nowrap ${isCurrent ? 'font-semibold text-rose' : isCompleted ? 'text-success' : 'text-ink-subtle'}`}>
                    {getOrderStatusLabel(s)}
                  </span>
                </div>
                {i < ORDER_TIMELINE_STATUSES.length - 1 && (
                  <div className={`flex-1 h-0.5 ${isCompleted ? 'bg-success' : 'bg-surface-raised'}`} />
                )}
              </React.Fragment>
            );
          })}
        </div>
      </Card>

      {/* Main details */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card padding="md" className="lg:col-span-2">
          <Tabs defaultTab="details">
            <TabList>
              <Tab id="details">Details</Tab>
              <Tab id="alterations" count={alterations.length}>Alterations</Tab>
              <Tab id="payments" count={payments.length}>Payments</Tab>
              {order.timeline && <Tab id="timeline">Timeline</Tab>}
            </TabList>
            <div className="mt-4">
              <TabPanel id="details">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  {[
                    { label: 'Customer', value: order.customer?.name, icon: <User className="w-4 h-4" /> },
                    { label: 'Garment', value: `${order.garmentCategory || ''} — ${order.garmentType}` },
                    { label: 'Fabric', value: order.fabric ? `${order.fabric}${order.fabricColor ? ` (${order.fabricColor})` : ''}` : '–' },
                    { label: 'Quantity', value: order.quantity },
                    { label: 'Order Date', value: formatDate(order.orderDate), icon: <Calendar className="w-4 h-4" /> },
                    { label: 'Expected Delivery', value: `${formatDate(order.expectedDeliveryDate)} (${formatRelativeDate(order.expectedDeliveryDate)})` },
                  ].map((item) => (
                    <div key={item.label} className="bg-surface-raised rounded-xl p-3">
                      <p className="text-xs text-ink-subtle">{item.label}</p>
                      <p className="font-medium text-ink mt-0.5">{String(item.value || '–')}</p>
                    </div>
                  ))}
                </div>
                {order.measurementVersion && (
                  <div className="mt-4">
                    <p className="text-xs font-semibold text-ink-muted mb-2">Measurements Used (Version {order.measurementVersion.versionNumber})</p>
                    <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                      {order.measurementVersion.measurements.slice(0, 10).map((m) => (
                        <div key={m.id} className="bg-surface-raised rounded-lg p-2 text-center">
                          <p className="text-xs text-ink-subtle">{m.name}</p>
                          <p className="font-bold text-sm">{m.value}"</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                {order.design && (
                  <div className="mt-4">
                    <p className="text-xs font-semibold text-ink-muted mb-2">Design Reference</p>
                    <div className="flex items-center gap-3 p-3 rounded-xl bg-surface-raised">
                      {order.design.imageUrl ? (
                        <AuthenticatedImage
                          src={order.design.imageUrl}
                          alt={order.design.name}
                          className="h-16 w-16 rounded-lg object-cover"
                          fallback={<div className="h-16 w-16 rounded-lg bg-surface-raised flex items-center justify-center text-ink-subtle text-xs">No image</div>}
                        />
                      ) : <div className="h-16 w-16 rounded-lg bg-surface-raised flex items-center justify-center text-ink-subtle text-xs">No image</div>}
                      <div>
                        <p className="font-medium">{order.design.name}</p>
                        <p className="text-xs text-ink-muted">{order.design.category}</p>
                      </div>
                    </div>
                  </div>
                )}
                {order.notes && (
                  <div className="mt-4 p-3 rounded-xl bg-surface-muted border border-secondary-300 text-sm italic text-ink">
                    "{order.notes}"
                  </div>
                )}
              </TabPanel>

              <TabPanel id="alterations">
                <div className="flex justify-between mb-3">
                  <p className="text-sm text-ink-muted">{alterations.length} alteration{alterations.length !== 1 ? 's' : ''} recorded</p>
                  <Button size="sm" icon={<Scissors className="w-3.5 h-3.5" />} onClick={() => setShowAddAlteration(true)}>Add Alteration</Button>
                </div>
                {alterations.length === 0 ? (
                  <p className="text-sm text-center text-ink-subtle py-8">No alterations for this order.</p>
                ) : (
                  <div className="space-y-3">
                    {alterations.map((a) => (
                      <div key={a.id} className="flex items-start gap-3 p-3 rounded-xl bg-surface-raised">
                        <div className="w-8 h-8 rounded-full bg-pink-soft flex items-center justify-center flex-shrink-0"><Scissors className="w-4 h-4 text-rose" /></div>
                        <div className="flex-1">
                          <div className="flex justify-between">
                            <p className="text-sm font-medium">{a.measurementName}</p>
                            <span className="text-xs text-ink-subtle">{formatDate(a.date)}</span>
                          </div>
                          <p className="text-sm"><span className="line-through text-risk">{a.oldValue}"</span> → <span className="text-success font-medium">{a.newValue}"</span></p>
                          {a.reason && <p className="text-xs text-ink-muted mt-0.5">Reason: {a.reason}</p>}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </TabPanel>

              <TabPanel id="payments">
                <div className="flex justify-between mb-3">
                  <p className="text-sm text-ink-muted">Total paid: {formatCurrency(totalPaid)}</p>
                  <Button size="sm" icon={<CreditCard className="w-3.5 h-3.5" />} onClick={() => setShowAddPayment(true)}>Record Payment</Button>
                </div>
                {payments.length === 0 ? (
                  <p className="py-8 text-center text-sm text-ink-subtle">No payments have been recorded for this order.</p>
                ) : (
                  <div className="space-y-2">
                    {payments.map((p) => (
                      <div key={p.id} className="flex justify-between items-center p-3 rounded-xl bg-surface-raised">
                        <div>
                          <p className="font-semibold text-sm text-ink">{formatCurrency(p.amount)}</p>
                          <p className="text-xs text-ink-subtle">{p.method} · {formatDate(p.date)}</p>
                        </div>
                        <span className="status-label status-ready">Received</span>
                      </div>
                    ))}
                  </div>
                )}
              </TabPanel>

              <TabPanel id="timeline">
                {order.timeline && order.timeline.length > 0 ? (
                  <div className="space-y-3">
                    {order.timeline.map((event) => (
                      <div key={event.id} className="timeline-item">
                        <div className="timeline-dot bg-ink"></div>
                        <div>
                          <p className="text-sm font-medium text-ink">{event.eventType}</p>
                          <p className="text-xs text-ink-muted">{event.description}</p>
                          <p className="text-xs text-ink-subtle mt-0.5">{formatDate(event.createdAt)} · {event.userName}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : <p className="text-sm text-ink-subtle py-8 text-center">No timeline events.</p>}
              </TabPanel>
            </div>
          </Tabs>
        </Card>

        {/* Payment summary sidebar */}
        <div className="space-y-4">
          <Card padding="md">
            <CardHeader title="Payment Summary" />
            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-ink-light">Total Amount</span>
                <span className="font-semibold">{formatCurrency(order.totalAmount)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-ink-light">Total Paid</span>
                <span className="font-semibold text-success">{formatCurrency(order.advancePaid)}</span>
              </div>
              <div className="border-t border-surface-border pt-3 flex justify-between">
                <span className="font-semibold">Balance Due</span>
                <span className={`font-bold text-lg ${order.balanceAmount > 0 ? 'text-risk' : 'text-success'}`}>
                  {formatCurrency(order.balanceAmount)}
                </span>
              </div>
              {order.balanceAmount > 0 && (
                <Button className="w-full" size="sm" icon={<CreditCard className="w-3.5 h-3.5" />} onClick={() => setShowAddPayment(true)}>
                  Record Payment
                </Button>
              )}
            </div>
          </Card>

          <Card padding="md">
            <CardHeader title="Delivery Info" />
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-ink-muted">Due Date</span>
                <span className="font-medium">{formatDate(order.expectedDeliveryDate)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-ink-muted">Remaining</span>
                <span className={`font-medium ${formatRelativeDate(order.expectedDeliveryDate).includes('ago') ? 'text-risk' : ''}`}>
                  {formatRelativeDate(order.expectedDeliveryDate)}
                </span>
              </div>
              {order.assignedStaff && (
                <div className="flex justify-between">
                  <span className="text-ink-muted">Assigned to</span>
                  <span className="font-medium">{order.assignedStaff.name}</span>
                </div>
              )}
            </div>
          </Card>
        </div>
      </div>

      {/* Status change modal */}
      <Modal isOpen={showStatusChange} onClose={() => setShowStatusChange(false)} title="Update Order Status" size="sm">
        <div className="space-y-2">
          {ORDER_STATUSES.filter((s) => s !== 'DRAFT' && s !== order.status && s !== 'CANCELLED').map((s) => (
            <button key={s} onClick={() => handleStatusChange(s)} className="w-full flex items-center justify-between p-3 rounded-xl hover:bg-surface-raised border border-surface-border text-sm transition-colors">
              <span className="font-medium text-ink">{getOrderStatusLabel(s)}</span>
              <OrderStatusBadge status={s} />
            </button>
          ))}
        </div>
      </Modal>

      {/* Add payment modal */}
      <Modal isOpen={showAddPayment} onClose={() => setShowAddPayment(false)} title="Record Payment" size="sm">
        <AddPaymentForm orderId={id!} remainingBalance={order.balanceAmount} onSaved={() => { setShowAddPayment(false); fetchAll(); }} onCancel={() => setShowAddPayment(false)} />
      </Modal>

      {/* Add alteration modal */}
      <Modal isOpen={showAddAlteration} onClose={() => setShowAddAlteration(false)} title="Add Alteration" size="md">
        <AddAlterationForm orderId={id!} customerId={order.customerId} garment={order.garmentType} onSaved={() => { setShowAddAlteration(false); fetchAll(); }} onCancel={() => setShowAddAlteration(false)} />
      </Modal>

      <ConfirmDialog isOpen={showCancelConfirm} onClose={() => setShowCancelConfirm(false)} onConfirm={handleCancel} title={`Cancel Order ${order.orderId}?`} message="This will mark the order as cancelled. This action cannot be easily undone." confirmLabel="Cancel Order" />
    </div>
  );
};

const AddPaymentForm: React.FC<{ orderId: string; remainingBalance: number; onSaved: () => void; onCancel: () => void }> = ({ orderId, remainingBalance, onSaved, onCancel }) => {
  const [amount, setAmount] = useState<number | ''>(remainingBalance > 0 ? remainingBalance : '');
  const [method, setMethod] = useState('CASH');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!amount || Number(amount) <= 0) { toast.error('Enter a valid amount'); return; }
    setIsSubmitting(true);
    try {
      await api.post('/payments', { orderId, amount: Number(amount), method, date, notes });
      toast.success('Payment recorded');
      onSaved();
    } catch (e: unknown) { toast.error(e instanceof Error ? e.message : 'Failed'); }
    finally { setIsSubmitting(false); }
  };

  return (
    <div className="space-y-4">
      <Input label="Amount (₹)" type="number" min="1" value={amount} onChange={(e) => setAmount(Number(e.target.value) || '')} required />
      <div>
        <label className="form-label">Payment Method</label>
        <select className="form-select" value={method} onChange={(e) => setMethod(e.target.value)}>
          {['CASH', 'UPI', 'CARD', 'BANK_TRANSFER', 'OTHER'].map((m) => <option key={m} value={m}>{m.replace('_', ' ')}</option>)}
        </select>
      </div>
      <Input label="Date" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
      <div>
        <label className="form-label">Notes</label>
        <input className="form-input" placeholder="Optional notes..." value={notes} onChange={(e) => setNotes(e.target.value)} />
      </div>
      <div className="flex justify-end gap-3">
        <Button variant="secondary" onClick={onCancel}>Cancel</Button>
        <Button onClick={handleSubmit} loading={isSubmitting}>Record Payment</Button>
      </div>
    </div>
  );
};

const AddAlterationForm: React.FC<{ orderId: string; customerId: string; garment: string; onSaved: () => void; onCancel: () => void }> = ({ orderId, customerId, garment, onSaved, onCancel }) => {
  const [measurementName, setMeasurementName] = useState('');
  const [oldValue, setOldValue] = useState<number | ''>('');
  const [newValue, setNewValue] = useState<number | ''>('');
  const [reason, setReason] = useState('');
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!measurementName || !oldValue || !newValue) { toast.error('Fill all required fields'); return; }
    setIsSubmitting(true);
    try {
      await api.post(`/orders/${orderId}/alterations`, {
        customerId, garment, measurementName, oldValue: Number(oldValue), newValue: Number(newValue),
        unit: 'inches', reason, notes, date: new Date().toISOString().split('T')[0],
      });
      toast.success('Alteration recorded');
      onSaved();
    } catch (e: unknown) { toast.error(e instanceof Error ? e.message : 'Failed'); }
    finally { setIsSubmitting(false); }
  };

  const diff = Number(newValue || 0) - Number(oldValue || 0);

  return (
    <div className="space-y-4">
      <Input label="Measurement Name" placeholder="e.g. Shoulder, Bust, Sleeve" value={measurementName} onChange={(e) => setMeasurementName(e.target.value)} required />
      <div className="grid grid-cols-2 gap-4">
        <Input label="Original Value (inches)" type="number" step="0.5" min="0" value={oldValue} onChange={(e) => setOldValue(parseFloat(e.target.value) || '')} required />
        <Input label="New Value (inches)" type="number" step="0.5" min="0" value={newValue} onChange={(e) => setNewValue(parseFloat(e.target.value) || '')} required />
      </div>
      {oldValue && newValue && (
        <div className={`p-3 rounded-xl text-sm font-medium ${diff > 0 ? 'bg-blush text-success' : diff < 0 ? 'bg-blush text-risk' : 'bg-surface-raised text-ink-light'}`}>
          Change: {diff > 0 ? '+' : ''}{diff.toFixed(1)}" ({diff > 0 ? 'increased' : diff < 0 ? 'decreased' : 'no change'})
        </div>
      )}
      <Input label="Reason" placeholder="e.g. Shoulder felt tight" value={reason} onChange={(e) => setReason(e.target.value)} />
      <div>
        <label className="form-label">Additional Notes</label>
        <textarea className="form-textarea" rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Any other notes..." />
      </div>
      <div className="flex justify-end gap-3">
        <Button variant="secondary" onClick={onCancel}>Cancel</Button>
        <Button onClick={handleSubmit} loading={isSubmitting}>Record Alteration</Button>
      </div>
    </div>
  );
};

export default OrderDetailPage;
