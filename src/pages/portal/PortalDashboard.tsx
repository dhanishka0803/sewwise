import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { Order } from '../../types';
import { OrderStatusBadge } from '../../components/ui/Badge';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import LoadingState from '../../components/ui/LoadingState';
import { formatDate, formatCurrency, formatDeliveryCountdown, getDaysRemaining, getInitials } from '../../utils';
import { ShoppingBag, CreditCard, Calendar, ChevronRight, MapPin, Store, Phone } from 'lucide-react';
import toast from 'react-hot-toast';

interface ConnectedShop {
  id: string;
  name: string;
  logo?: string | null;
  address?: string | null;
  city?: string | null;
  phone?: string | null;
  email?: string | null;
}

interface ShopConnectionRequest {
  id: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  business: ConnectedShop;
}

const PortalDashboard: React.FC = () => {
  const { user } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [shops, setShops] = useState<ConnectedShop[]>([]);
  const [connectionRequests, setConnectionRequests] = useState<ShopConnectionRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const [ordersResponse, profileResponse] = await Promise.all([
        api.get('/portal/orders'),
        api.get('/portal/profile'),
      ]);
      if (ordersResponse.data.success) setOrders(ordersResponse.data.data);
      if (profileResponse.data.success) {
        const uniqueShops = new Map<string, ConnectedShop>();
        profileResponse.data.data.customers.forEach((customer: { business: ConnectedShop }) => {
          uniqueShops.set(customer.business.id, customer.business);
        });
        setShops(Array.from(uniqueShops.values()));
        setConnectionRequests(profileResponse.data.data.connectionRequests || []);
      }
    } catch { toast.error('Unable to load your order summary. Please try again.'); }
    finally { setIsLoading(false); }
  };

  const activeOrders = orders.filter((o) => o.status !== 'DELIVERED' && o.status !== 'CANCELLED');
  const unapprovedRequests = connectionRequests.filter((request) => request.status === 'PENDING' || request.status === 'REJECTED');
  const totalBalance = orders.reduce((s, o) => s + o.balanceAmount, 0);
  const nextDelivery = [...activeOrders].sort((a, b) => new Date(a.expectedDeliveryDate).getTime() - new Date(b.expectedDeliveryDate).getTime())[0];

  if (isLoading) return <LoadingState />;

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Greeting */}
      <div className="flex items-center gap-3">
        <div className="w-12 h-12 rounded-full bg-pink-soft border-2 border-pink-soft flex items-center justify-center text-lg font-bold text-rose">
          {user ? getInitials(user.name) : 'U'}
        </div>
        <div>
          <h1 className="page-title">Hello, {user?.name?.split(' ')[0]}</h1>
          <p className="text-sm text-ink-muted">Here is the latest on your garments and deliveries.</p>
        </div>
      </div>

      <section aria-labelledby="connected-shops-heading" className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 id="connected-shops-heading" className="text-sm font-semibold uppercase tracking-wide text-ink">My Tailoring Shop</h2>
          <Link to="/customer-portal/find-shop" className="text-xs font-medium text-brand hover:underline">
            {shops.length ? 'Find another shop' : 'Find a shop'}
          </Link>
        </div>
        {shops.length ? shops.map((shop) => (
          <Card key={shop.id} padding="md">
            <div className="flex items-start gap-3">
              <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center overflow-hidden rounded-lg border border-line bg-bg">
                {shop.logo
                  ? <img src={shop.logo} alt={`${shop.name} logo`} className="h-full w-full object-contain" />
                  : <Store className="h-5 w-5 text-brand" aria-hidden="true" />}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-semibold text-ink">{shop.name}</p>
                  <span className="rounded-full bg-bg px-2 py-0.5 text-xs font-medium text-ok">Connected</span>
                </div>
                <p className="mt-1 flex items-start gap-1 text-sm text-ink-muted">
                  <MapPin className="mt-0.5 h-4 w-4 flex-shrink-0" />
                  <span>{[shop.address, shop.city].filter(Boolean).join(', ') || 'Address not provided'}</span>
                </p>
                {shop.phone && (
                  <a href={`tel:${shop.phone}`} className="mt-1 inline-flex items-center gap-1 text-sm text-brand hover:underline">
                    <Phone className="h-3.5 w-3.5" /> {shop.phone}
                  </a>
                )}
              </div>
            </div>
          </Card>
        )) : null}
        {unapprovedRequests.map((request) => (
          <Card key={request.id} padding="md">
            <div className="flex items-start gap-3">
              <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center overflow-hidden rounded-lg border border-line bg-bg">
                {request.business.logo
                  ? <img src={request.business.logo} alt={`${request.business.name} logo`} className="h-full w-full object-contain" />
                  : <Store className="h-5 w-5 text-brand" aria-hidden="true" />}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-semibold text-ink">{request.business.name}</p>
                  <span className={`rounded-full bg-bg px-2 py-0.5 text-xs font-medium ${request.status === 'PENDING' ? 'text-warn' : 'text-risk'}`}>
                    {request.status === 'PENDING' ? 'Awaiting approval' : 'Request not approved'}
                  </span>
                </div>
                <p className="mt-1 text-sm text-ink-muted">{[request.business.address, request.business.city].filter(Boolean).join(', ')}</p>
                {request.business.phone && (
                  <a href={`tel:${request.business.phone}`} className="mt-1 inline-flex items-center gap-1 text-sm text-brand hover:underline">
                    <Phone className="h-3.5 w-3.5" /> {request.business.phone}
                  </a>
                )}
              </div>
              {request.status === 'REJECTED' && (
                <Link to="/customer-portal/find-shop" className="text-xs font-medium text-brand hover:underline">Request again</Link>
              )}
            </div>
          </Card>
        ))}
        {!shops.length && !unapprovedRequests.length && (
          <Card padding="md">
            <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
              <p className="text-sm text-ink-muted">Connect a shop to see your orders, measurements, and delivery updates here.</p>
              <Link to="/customer-portal/find-shop" className="btn btn-primary btn-sm">
                Find a shop
              </Link>
            </div>
          </Card>
        )}
      </section>

      {/* Summary cards */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <Card padding="sm" className="text-center">
          <div className="w-8 h-8 rounded-lg bg-bg flex items-center justify-center mx-auto mb-1"><ShoppingBag className="w-4 h-4 text-brand" /></div>
          <p className="text-lg font-bold text-ink">{activeOrders.length}</p>
          <p className="text-xs text-ink-subtle">In progress</p>
        </Card>
        <Card padding="sm" className="text-center">
          <div className="w-8 h-8 rounded-lg bg-bg flex items-center justify-center mx-auto mb-1"><ShoppingBag className="w-4 h-4 text-ok" /></div>
          <p className="text-lg font-bold text-ink">{orders.filter((o) => o.status === 'DELIVERED').length}</p>
          <p className="text-xs text-ink-subtle">Delivered</p>
        </Card>
        <Card padding="sm" className="text-center">
          <div className="w-8 h-8 rounded-lg bg-bg flex items-center justify-center mx-auto mb-1"><CreditCard className="w-4 h-4 text-risk" /></div>
          <p className="text-lg font-bold text-risk">{formatCurrency(totalBalance)}</p>
          <p className="text-xs text-ink-subtle">Balance due</p>
        </Card>
      </div>

      {/* Next delivery */}
      {nextDelivery && (
        <Card padding="md">
          <div className="flex items-center gap-2 mb-2">
            <Calendar className="w-4 h-4 text-rose" />
            <p className="text-sm font-semibold text-ink">Upcoming Delivery</p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div className="min-w-0">
              <p className="font-semibold">{nextDelivery.orderId}</p>
              <p className="text-sm text-ink-muted">{nextDelivery.garmentType}</p>
              <OrderStatusBadge status={nextDelivery.status} />
            </div>
            <div className="text-left sm:text-right">
              <p className="text-xs text-ink-subtle">Expected</p>
              <p className="font-semibold text-sm">{formatDate(nextDelivery.expectedDeliveryDate)}</p>
              <p className={`text-xs font-medium ${getDaysRemaining(nextDelivery.expectedDeliveryDate) < 0 ? 'text-risk' : 'text-brand'}`}>
                {formatDeliveryCountdown(nextDelivery.expectedDeliveryDate)}
              </p>
            </div>
          </div>
          {nextDelivery.business && (
            <div className="mt-3 border-t border-line pt-3 text-xs text-ink-muted">
              <span className="font-medium text-ink">{nextDelivery.business.name}</span>
              {nextDelivery.business.phone && <> · <a className="text-brand hover:underline" href={`tel:${nextDelivery.business.phone}`}>{nextDelivery.business.phone}</a></>}
            </div>
          )}
        </Card>
      )}

      {/* Active orders */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <p className="text-sm font-semibold text-ink">My Orders</p>
          <Link to="/customer-portal/orders" className="text-xs text-rose font-medium">View all</Link>
        </div>
        <div className="space-y-2">
          {activeOrders.slice(0, 3).map((o) => {
            const daysRemaining = getDaysRemaining(o.expectedDeliveryDate);
            return (
              <Card key={o.id} padding="md">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-sm">{o.orderId}</span>
                      <OrderStatusBadge status={o.status} />
                    </div>
                    <p className="text-xs text-ink-muted mt-0.5">{o.garmentType}</p>
                  </div>
                  <div className={`flex items-center gap-1 ${daysRemaining < 0 ? 'text-risk' : 'text-ink-subtle'}`}>
                    <p className="text-xs">{formatDeliveryCountdown(o.expectedDeliveryDate)}</p>
                    <ChevronRight className="w-4 h-4" />
                  </div>
                </div>
              </Card>
            );
          })}
          {activeOrders.length === 0 && (
            <div className="text-center py-8 text-ink-subtle text-sm">No garments are in progress. Your tailor will list new orders here.</div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PortalDashboard;
