import React, { FormEvent, useState } from 'react';
import { MapPin, Search, Store, Phone, Mail, ArrowLeft, ArrowRight, CheckCircle } from 'lucide-react';
import api from '../../services/api';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Modal from '../../components/ui/Modal';
import LoadingState from '../../components/ui/LoadingState';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';

interface ShopResult {
  id: string;
  name: string;
  logo?: string | null;
  address?: string | null;
  city?: string | null;
  phone?: string | null;
  email?: string | null;
  shopCode?: string | null;
  connected: boolean;
  connectionStatus: 'APPROVED' | 'PENDING' | 'REJECTED' | 'NOT_CONNECTED';
}

interface ShopSearchResponse {
  shops: ShopResult[];
  pagination: { page: number; limit: number; total: number; totalPages: number };
}

const ShopDiscoveryPage: React.FC = () => {
  const [location, setLocation] = useState('');
  const [searchedLocation, setSearchedLocation] = useState('');
  const [shops, setShops] = useState<ShopResult[]>([]);
  const [pagination, setPagination] = useState<ShopSearchResponse['pagination'] | null>(null);
  const [hasSearched, setHasSearched] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [searchError, setSearchError] = useState('');
  const [selectedShop, setSelectedShop] = useState<ShopResult | null>(null);
  const [isConnecting, setIsConnecting] = useState(false);

  const searchShops = async (term: string, page = 1) => {
    const trimmed = term.trim();
    if (!trimmed) {
      setSearchError('Enter a city, area, pincode, shop name, or shop code to search.');
      setHasSearched(false);
      return;
    }

    setIsLoading(true);
    setSearchError('');
    setHasSearched(true);
    setSearchedLocation(trimmed);
    try {
      const response = await api.get('/portal/shops', { params: { search: trimmed, page, limit: 12 } });
      if (response.data.success) {
        const result = response.data.data as ShopSearchResponse;
        setShops(result.shops);
        setPagination(result.pagination);
      }
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Unable to search tailoring shops.';
      setSearchError(message);
      setShops([]);
      setPagination(null);
    } finally {
      setIsLoading(false);
    }
  };

  const submitSearch = (event: FormEvent) => {
    event.preventDefault();
    searchShops(location, 1);
  };

  const connectSelectedShop = async () => {
    if (!selectedShop) return;

    setIsConnecting(true);
    try {
      const response = await api.post(`/portal/shops/${encodeURIComponent(selectedShop.id)}/connect`);
      toast.success(response.data.data.alreadyConnected
        ? `You are already connected to ${selectedShop.name}.`
        : `Connection request sent to ${selectedShop.name}.`);
      setSelectedShop(null);
      await searchShops(searchedLocation, pagination?.page || 1);
    } catch (error: unknown) {
      toast.error(error instanceof Error ? error.message : 'Unable to connect to this shop.');
    } finally {
      setIsConnecting(false);
    }
  };

  return (
    <div className="space-y-5 animate-fade-in">
      <div>
        <Link to="/customer-portal" className="mb-3 inline-flex items-center gap-1 text-sm font-medium text-brand hover:underline">
          <ArrowLeft className="h-4 w-4" /> Back to dashboard
        </Link>
        <h1 className="page-title">Find Your Tailoring Shop</h1>
        <p className="mt-1 text-sm text-ink-muted">Search registered shops by city, area, pincode, shop name, or shop code.</p>
      </div>

      <Card padding="md">
        <form onSubmit={submitSearch} className="flex flex-col gap-3 sm:flex-row">
          <label htmlFor="shop-location" className="sr-only">Location, shop name, or shop code</label>
          <div className="relative min-w-0 flex-1">
            <MapPin className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-subtle" />
            <input
              id="shop-location"
              type="search"
              value={location}
              onChange={(event) => setLocation(event.target.value)}
              placeholder="For example, Coimbatore, a shop name, or SW-…"
              className="form-input pl-10"
              autoComplete="postal-code"
            />
          </div>
          <Button type="submit" loading={isLoading} icon={<Search className="h-4 w-4" />}>
            Search shops
          </Button>
        </form>
        {searchError && <p role="alert" className="mt-3 text-sm text-risk">{searchError}</p>}
      </Card>

      {isLoading ? (
        <LoadingState />
      ) : hasSearched && shops.length === 0 && !searchError ? (
        <Card padding="md">
          <div className="py-8 text-center">
            <Store className="mx-auto mb-3 h-8 w-8 text-ink-subtle" />
            <p className="font-medium text-ink">No SewWise tailoring shops found in this location yet.</p>
            <p className="mt-1 text-sm text-ink-muted">Try another location, shop name, or code.</p>
          </div>
        </Card>
      ) : shops.length > 0 ? (
        <>
          <p className="text-sm text-ink-muted">
            {pagination?.total} {pagination?.total === 1 ? 'shop' : 'shops'} found for <span className="font-medium text-ink">{searchedLocation}</span>
          </p>
          <div className="grid gap-3">
            {shops.map((shop) => (
              <Card key={shop.id} padding="md">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                  <div className="flex h-14 w-14 flex-shrink-0 items-center justify-center overflow-hidden rounded-lg border border-line bg-bg">
                    {shop.logo
                      ? <img src={shop.logo} alt={`${shop.name} logo`} className="h-full w-full object-contain" />
                      : <Store className="h-6 w-6 text-brand" aria-hidden="true" />}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-semibold text-ink">{shop.name}</h2>
                      {shop.connectionStatus !== 'NOT_CONNECTED' && (
                        <span className={`inline-flex items-center gap-1 rounded-full bg-bg px-2 py-1 text-xs font-medium ${shop.connectionStatus === 'APPROVED' ? 'text-ok' : shop.connectionStatus === 'PENDING' ? 'text-warn' : 'text-risk'}`}>
                          {shop.connectionStatus === 'APPROVED' ? <CheckCircle className="h-3.5 w-3.5" /> : null}
                          {shop.connectionStatus === 'APPROVED' ? 'Connected' : shop.connectionStatus === 'PENDING' ? 'Awaiting approval' : 'Request not approved'}
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-sm text-ink-muted">
                      {[shop.address, shop.city].filter(Boolean).join(', ') || 'Location details unavailable'}
                    </p>
                    <p className="mt-1 text-xs text-ink-subtle">Shop code: {shop.shopCode || 'Unavailable'}</p>
                    <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink-subtle">
                      {shop.phone && <a href={`tel:${shop.phone}`} className="inline-flex items-center gap-1 hover:text-brand"><Phone className="h-3.5 w-3.5" />{shop.phone}</a>}
                      {shop.email && <a href={`mailto:${shop.email}`} className="inline-flex items-center gap-1 hover:text-brand"><Mail className="h-3.5 w-3.5" />{shop.email}</a>}
                    </div>
                  </div>
                  <Button
                    type="button"
                    variant={shop.connectionStatus === 'APPROVED' || shop.connectionStatus === 'PENDING' ? 'secondary' : 'primary'}
                    disabled={shop.connectionStatus === 'APPROVED' || shop.connectionStatus === 'PENDING'}
                    onClick={() => setSelectedShop(shop)}
                    icon={shop.connectionStatus === 'APPROVED' ? <CheckCircle className="h-4 w-4" /> : undefined}
                  >
                    {shop.connectionStatus === 'APPROVED' ? 'Connected' : shop.connectionStatus === 'PENDING' ? 'Request pending' : shop.connectionStatus === 'REJECTED' ? 'Request again' : 'Select This Shop'}
                  </Button>
                </div>
              </Card>
            ))}
          </div>

          {pagination && pagination.totalPages > 1 && (
            <div className="flex items-center justify-between">
              <p className="text-sm text-ink-muted">Page {pagination.page} of {pagination.totalPages}</p>
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  disabled={pagination.page <= 1}
                  onClick={() => searchShops(searchedLocation, pagination.page - 1)}
                  icon={<ArrowLeft className="h-4 w-4" />}
                >Previous</Button>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  disabled={pagination.page >= pagination.totalPages}
                  onClick={() => searchShops(searchedLocation, pagination.page + 1)}
                  iconRight={<ArrowRight className="h-4 w-4" />}
                >Next</Button>
              </div>
            </div>
          )}
        </>
      ) : null}

      <Modal
        isOpen={Boolean(selectedShop)}
        onClose={() => { if (!isConnecting) setSelectedShop(null); }}
        title="Confirm your tailoring shop"
        size="sm"
        footer={
          <>
            <Button type="button" variant="secondary" disabled={isConnecting} onClick={() => setSelectedShop(null)}>Cancel</Button>
            <Button type="button" loading={isConnecting} onClick={connectSelectedShop}>Send request</Button>
          </>
        }
      >
        {selectedShop && (
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 flex-shrink-0 items-center justify-center overflow-hidden rounded-lg border border-line bg-bg">
                {selectedShop.logo
                  ? <img src={selectedShop.logo} alt="" className="h-full w-full object-contain" />
                  : <Store className="h-5 w-5 text-brand" aria-hidden="true" />}
              </div>
              <div>
                <p className="font-semibold text-ink">{selectedShop.name}</p>
                <p className="text-sm text-ink-muted">{[selectedShop.address, selectedShop.city].filter(Boolean).join(', ')}</p>
              </div>
            </div>
            <p className="text-sm text-ink-muted">
              Send this shop a connection request. The owner or an authorized staff member will review it before your account is linked.
            </p>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default ShopDiscoveryPage;
