import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { Order, OrderStatus } from '../../types';
import { OrderStatusBadge } from '../../components/ui/Badge';
import Card from '../../components/ui/Card';
import Modal from '../../components/ui/Modal';
import Button from '../../components/ui/Button';
import LoadingState from '../../components/ui/LoadingState';
import EmptyState from '../../components/ui/EmptyState';
import { formatDate, formatCurrency, formatDeliveryCountdown, getDaysRemaining, getOrderStatusLabel } from '../../utils';
import { ShoppingBag, CheckCircle, Star, Copy, Share2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { cn } from '../../utils';
import { copyOrderTrackingId, shareOrderTracking } from '../../utils/orderTracking';

const ORDER_TIMELINE: OrderStatus[] = [
  'CONFIRMED', 'CUTTING', 'STITCHING', 'TRIAL', 'ALTERATION', 'READY', 'DELIVERED'
];

const RatingInput: React.FC<{ label: string; rating: number; onChange: (rating: number) => void }> = ({ label, rating, onChange }) => (
  <div className="text-left">
    <p className="form-label">{label}</p>
    <div className="flex gap-2" role="group" aria-label={label}>
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          onClick={() => onChange(star)}
          aria-label={`${star} star${star === 1 ? '' : 's'}`}
          aria-pressed={star === rating}
          className={cn('flex h-9 w-9 items-center justify-center rounded-full transition-colors', star <= rating ? 'text-warn' : 'text-ink-subtle hover:text-warn')}
        >
          <Star className="h-5 w-5" fill={star <= rating ? 'currentColor' : 'none'} />
        </button>
      ))}
    </div>
  </div>
);

const PortalOrders: React.FC = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selected, setSelected] = useState<Order | null>(null);
  const [showFeedback, setShowFeedback] = useState<string | null>(null);
  const [staffRating, setStaffRating] = useState(5);
  const [shopRating, setShopRating] = useState(5);
  const [staffComment, setStaffComment] = useState('');
  const [shopComment, setShopComment] = useState('');
  const [submittingFeedback, setSubmittingFeedback] = useState(false);

  useEffect(() => {
    api.get('/portal/orders')
      .then((r) => { if (r.data.success) setOrders(r.data.data); })
      .catch(() => toast.error('Unable to load your orders. Please try again.'))
      .finally(() => setIsLoading(false));
  }, []);

  const handleFeedback = async () => {
    if (!showFeedback) return;
    setSubmittingFeedback(true);
    try {
      const feedbackOrder = orders.find((order) => order.id === showFeedback);
      const response = await api.post('/feedback', {
        orderId: showFeedback,
        shopRating,
        shopComment,
        ...(feedbackOrder?.assignedStaff ? { staffRating, staffComment } : {}),
      });
      toast.success('Thank you for sharing your fitting feedback.');
      setOrders((current) => current.map((order) => order.id === showFeedback
        ? { ...order, feedback: response.data.data }
        : order));
      setShowFeedback(null);
      setStaffRating(5);
      setShopRating(5);
      setStaffComment('');
      setShopComment('');
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : 'Unable to send your feedback. Please try again.');
    } finally {
      setSubmittingFeedback(false);
    }
  };

  const copyTrackingId = async (orderId: string) => {
    try {
      await copyOrderTrackingId(orderId);
      toast.success('Order tracking ID copied');
    } catch {
      toast.error('Unable to copy the order tracking ID on this device.');
    }
  };

  const shareTrackingLink = async (order: Order) => {
    try {
      const result = await shareOrderTracking(order.orderId, order.business?.name);
      toast.success(result === 'shared' ? 'Tracking link shared' : 'Secure customer sign-in link copied');
    } catch (error: unknown) {
      if (error instanceof Error && error.name === 'AbortError') return;
      toast.error('Unable to share the order tracking link on this device.');
    }
  };

  if (isLoading) return <LoadingState />;

  const activeOrders = orders.filter(o => o.status !== 'DELIVERED' && o.status !== 'CANCELLED');
  const completedOrders = orders.filter(o => o.status === 'DELIVERED');
  const cancelledOrders = orders.filter(o => o.status === 'CANCELLED');

  return (
    <div className="space-y-5 animate-fade-in">
      <div>
        <h1 className="page-title">My Orders</h1>
        <p className="text-sm text-ink-muted">
          {activeOrders.length} in progress · {completedOrders.length} delivered
        </p>
      </div>

      {/* Active orders */}
      {activeOrders.length > 0 && (
        <div>
          <p className="text-xs font-semibold text-ink-muted uppercase tracking-wider mb-2">In progress</p>
          <div className="space-y-3">
            {activeOrders.map((o) => {
              const daysRemaining = getDaysRemaining(o.expectedDeliveryDate);
              return (
              <Card key={o.id} padding="md" hover onClick={() => setSelected(o)}>
                <div className="flex flex-col gap-2 mb-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-semibold text-sm" style={{ color: 'var(--ink)' }}>{o.orderId}</span>
                      <OrderStatusBadge status={o.status} />
                    </div>
                    <p className="text-sm text-ink-muted mt-0.5">{o.garmentType}</p>
                    {o.business && <p className="mt-1 text-xs text-ink-subtle">Shop: {o.business.name}</p>}
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className="font-bold text-sm" style={{ color: 'var(--ink)' }}>{formatCurrency(o.totalAmount)}</p>
                    {o.balanceAmount > 0 && (
                      <p className="text-xs text-risk">Balance due: {formatCurrency(o.balanceAmount)}</p>
                    )}
                  </div>
                </div>

                {/* Progress bar */}
                <div>
                  <div className="flex flex-col gap-0.5 text-xs text-ink-subtle mb-1.5 sm:flex-row sm:items-center sm:justify-between">
                    <span>Progress</span>
                    <span className={daysRemaining < 0 ? 'text-risk font-medium' : ''}>
                      {formatDate(o.expectedDeliveryDate)} · {formatDeliveryCountdown(o.expectedDeliveryDate)}
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    {ORDER_TIMELINE.map((s) => {
                      const isDone = ORDER_TIMELINE.indexOf(o.status) >= ORDER_TIMELINE.indexOf(s);
                      const isCurrent = o.status === s;
                      return (
                        <div
                          key={s}
                          title={getOrderStatusLabel(s)}
                          className={cn(
                            'flex-1 h-1.5 rounded-full transition-colors',
                            isCurrent ? 'bg-ink' :
                            isDone ? 'bg-ok' : 'bg-bg'
                          )}
                          style={isCurrent ? { backgroundColor: 'var(--brand)' } : undefined}
                        />
                      );
                    })}
                  </div>
                  <div className="flex justify-between text-[10px] text-ink-subtle mt-1">
                    <span>Confirmed</span>
                    <span>Delivered</span>
                  </div>
                </div>
              </Card>
              );
            })}
          </div>
        </div>
      )}

      {/* Completed orders */}
      {completedOrders.length > 0 && (
        <div>
          <p className="text-xs font-semibold text-ink-muted uppercase tracking-wider mb-2">Completed</p>
          <div className="space-y-2">
            {completedOrders.map((o) => (
              <Card key={o.id} padding="md" hover onClick={() => setSelected(o)}>
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-ok flex-shrink-0" />
                      <span className="font-medium text-sm">{o.orderId}</span>
                      <OrderStatusBadge status={o.status} />
                    </div>
                    <p className="text-xs text-ink-subtle ml-6">{o.garmentType}</p>
                    {o.business && <p className="ml-6 text-xs text-ink-subtle">Shop: {o.business.name}</p>}
                  </div>
                  {o.feedback ? (
                      <span className="text-xs font-medium text-ok">Feedback sent</span>
                  ) : (
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={(event) => {
                          event.stopPropagation();
                          setShowFeedback(o.id);
                          setStaffRating(5);
                          setShopRating(5);
                          setStaffComment('');
                          setShopComment('');
                        }}
                        icon={<Star className="w-3.5 h-3.5" />}
                      >
                        Review
                      </Button>
                  )}
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {cancelledOrders.length > 0 && (
        <div>
          <p className="text-xs font-semibold text-ink-muted uppercase tracking-wider mb-2">Cancelled</p>
          <div className="space-y-2">
            {cancelledOrders.map((o) => (
              <Card key={o.id} padding="md" hover onClick={() => setSelected(o)}>
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <span className="font-medium text-sm">{o.orderId}</span>
                    <p className="text-xs text-ink-subtle">{o.garmentType}</p>
                  </div>
                  <OrderStatusBadge status={o.status} />
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {orders.length === 0 && (
        <EmptyState
          icon={<ShoppingBag className="w-6 h-6" />}
          title="No orders have been placed yet"
          description="Orders entered by your tailor will appear here with fitting and delivery updates."
        />
      )}

      {/* Order detail modal */}
      {selected && (
        <Modal isOpen={!!selected} onClose={() => setSelected(null)} title="Order tracking details" size="md">
          <div className="space-y-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-xs text-ink-subtle">Order Tracking ID</p>
                <p className="font-semibold text-ink">{selected.orderId}</p>
              </div>
              <div className="flex gap-2">
                <Button type="button" size="sm" variant="secondary" onClick={() => copyTrackingId(selected.orderId)} icon={<Copy className="h-3.5 w-3.5" />}>
                  Copy ID
                </Button>
                <Button type="button" size="sm" variant="secondary" onClick={() => shareTrackingLink(selected)} icon={<Share2 className="h-3.5 w-3.5" />}>
                  Share
                </Button>
              </div>
            </div>
            <div className="flex items-center gap-2"><OrderStatusBadge status={selected.status} /></div>

            {/* Full timeline */}
            <div>
              <p className="text-xs font-semibold text-ink-muted mb-3">Production Progress</p>
              <div className="relative">
                {ORDER_TIMELINE.map((s, idx) => {
                  const currentIdx = ORDER_TIMELINE.indexOf(selected.status);
                  const isDone = currentIdx > idx;
                  const isCurrent = currentIdx === idx;
                  return (
                    <div
                      key={s}
                      className={cn(
                        'flex items-center gap-3 p-2.5 rounded-xl text-sm mb-1.5',
                        isCurrent ? 'border' : '',
                        isCurrent ? 'bg-surface-muted border-rose' :
                        isDone ? 'bg-bg' : 'bg-surface-raised'
                      )}
                    >
                      {isDone ? (
                        <CheckCircle className="w-4 h-4 text-ok flex-shrink-0" />
                      ) : isCurrent ? (
                        <div className="w-4 h-4 rounded-full border-2 border-rose bg-ink flex-shrink-0"
                          style={{ borderColor: 'var(--brand)', backgroundColor: 'var(--brand)' }} />
                      ) : (
                        <div className="w-4 h-4 rounded-full border-2 border-line flex-shrink-0" />
                      )}
                      <span className={cn(
                        isCurrent ? 'font-semibold' : '',
                        isDone ? 'text-ok' :
                        isCurrent ? 'text-rose' : 'text-ink-subtle'
                      )}
                        style={isCurrent ? { color: 'var(--brand)' } : undefined}>
                        {getOrderStatusLabel(s)}
                        {isCurrent && <span className="ml-1 text-xs font-normal">(Current)</span>}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
              {[
                { label: 'Garment', value: selected.garmentType },
                { label: 'Order Date', value: formatDate(selected.orderDate) },
                { label: 'Expected Delivery', value: formatDate(selected.expectedDeliveryDate) },
                { label: 'Delivery Status', value: selected.status === 'DELIVERED' ? `Delivered ${selected.deliveredDate ? `on ${formatDate(selected.deliveredDate)}` : ''}`.trim() : selected.status === 'READY' ? 'Ready for pickup' : selected.status === 'CANCELLED' ? 'Cancelled' : 'In progress' },
                { label: 'Alteration Status', value: selected.alterations?.length ? `${selected.alterations.length} update${selected.alterations.length === 1 ? '' : 's'} recorded` : 'No alteration updates' },
                { label: 'Total Amount', value: formatCurrency(selected.totalAmount) },
                { label: 'Balance Due', value: formatCurrency(selected.balanceAmount) },
              ].map(item => (
                <div key={item.label} className="bg-surface-raised rounded-xl p-3">
                  <p className="text-xs text-ink-subtle">{item.label}</p>
                  <p className={cn('font-semibold mt-0.5',
                    item.label === 'Balance Due' && selected.balanceAmount > 0 ? 'text-risk' :
                    item.label === 'Balance Due' ? 'text-ok' : ''
                  )}>
                    {item.value}
                  </p>
                </div>
              ))}
            </div>

            {!!selected.timeline?.length && (
              <div className="rounded-lg border border-line bg-surface p-3">
                <p className="mb-2 text-xs font-semibold text-ink-muted">Latest updates</p>
                <div className="space-y-2">
                  {[...selected.timeline].reverse().slice(0, 5).map((event) => (
                    <div key={event.id} className="flex items-start justify-between gap-3 text-sm">
                      <p className="text-ink">{event.description}</p>
                      <time className="flex-shrink-0 text-xs text-ink-subtle">{formatDate(event.createdAt)}</time>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {selected.business && (
              <div className="rounded-lg border border-line bg-bg p-3 text-sm">
                <p className="text-xs text-ink-subtle">Shop contact</p>
                <p className="font-semibold text-ink">{selected.business.name}</p>
                {selected.business.phone && <a className="text-brand hover:underline" href={`tel:${selected.business.phone}`}>{selected.business.phone}</a>}
                {selected.business.email && <a className="block text-brand hover:underline" href={`mailto:${selected.business.email}`}>{selected.business.email}</a>}
                {(selected.business.address || selected.business.city) && (
                  <p className="mt-1 text-xs text-ink-muted">{[selected.business.address, selected.business.city].filter(Boolean).join(', ')}</p>
                )}
              </div>
            )}

            {selected.status === 'DELIVERED' && !selected.feedback && (
              <Button
                className="w-full"
                variant="secondary"
                onClick={() => { setSelected(null); setShowFeedback(selected.id); }}
                icon={<Star className="w-4 h-4" />}
              >
                Leave Feedback
              </Button>
            )}
          </div>
        </Modal>
      )}

      {/* Feedback modal */}
      <Modal
        isOpen={!!showFeedback}
        onClose={() => { setShowFeedback(null); setStaffRating(5); setShopRating(5); setStaffComment(''); setShopComment(''); }}
        title="Share your feedback"
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setShowFeedback(null)}>Cancel</Button>
            <Button onClick={handleFeedback} loading={submittingFeedback} icon={<Star className="w-4 h-4" />}>
              Send feedback
            </Button>
          </>
        }
      >
        <div className="space-y-4 text-center">
          <p className="text-sm text-ink-muted">Your feedback is visible only to the tailoring shop.</p>
          {orders.find((order) => order.id === showFeedback)?.assignedStaff && (
            <>
              <RatingInput
                label={`Staff feedback · ${orders.find((order) => order.id === showFeedback)?.assignedStaff?.name}`}
                rating={staffRating}
                onChange={setStaffRating}
              />
              <div className="text-left">
                <label className="form-label">Staff comment (optional)</label>
                <textarea
                  className="form-textarea"
                  rows={2}
                  maxLength={1000}
                  placeholder="Share feedback about the staff member."
                  value={staffComment}
                  onChange={(event) => setStaffComment(event.target.value)}
                />
              </div>
            </>
          )}
          <RatingInput label="Shop feedback" rating={shopRating} onChange={setShopRating} />
          <div className="text-left">
            <label className="form-label">Shop comment (optional)</label>
            <textarea
              className="form-textarea"
              rows={3}
              maxLength={1000}
              placeholder="Share feedback about your shop experience."
              value={shopComment}
              onChange={(event) => setShopComment(event.target.value)}
            />
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default PortalOrders;
