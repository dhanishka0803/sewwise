import React, { useCallback, useEffect, useState } from 'react';
import { Check, Clock3, Phone, X } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import LoadingState from '../../components/ui/LoadingState';
import EmptyState from '../../components/ui/EmptyState';
import { formatDate } from '../../utils';

interface ConnectionRequest {
  id: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  requestedAt: string;
  reviewedAt?: string | null;
  requester: { id: string; name: string; phone?: string | null; email?: string | null };
  customer?: { id: string; customerId: string; name: string; phone: string } | null;
  reviewedBy?: { id: string; name: string } | null;
}

const CustomerConnectionsPage: React.FC = () => {
  const [requests, setRequests] = useState<ConnectionRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [busyRequestId, setBusyRequestId] = useState<string | null>(null);

  const loadRequests = useCallback(async () => {
    try {
      const response = await api.get('/customer-connections');
      if (response.data.success) setRequests(response.data.data);
    } catch (error: unknown) {
      toast.error(error instanceof Error ? error.message : 'Unable to load customer requests.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => { loadRequests(); }, [loadRequests]);

  const decideRequest = async (requestId: string, decision: 'APPROVE' | 'REJECT') => {
    setBusyRequestId(requestId);
    try {
      await api.patch(`/customer-connections/${encodeURIComponent(requestId)}`, { decision });
      toast.success(decision === 'APPROVE' ? 'Customer connected to your shop.' : 'Connection request rejected.');
      await loadRequests();
    } catch (error: unknown) {
      toast.error(error instanceof Error ? error.message : 'Unable to update this request.');
    } finally {
      setBusyRequestId(null);
    }
  };

  if (isLoading) return <LoadingState />;

  const pendingRequests = requests.filter((request) => request.status === 'PENDING');
  const reviewedRequests = requests.filter((request) => request.status !== 'PENDING');

  return (
    <div className="max-w-3xl space-y-6 animate-fade-in">
      <div>
        <h1 className="page-title">Customer Connection Requests</h1>
        <p className="mt-1 text-sm text-ink-muted">Approve a request to match the customer to an existing shop record or create a record if none exists.</p>
      </div>

      <section className="space-y-3" aria-labelledby="pending-requests-heading">
        <h2 id="pending-requests-heading" className="text-sm font-semibold uppercase tracking-wide text-ink">
          Pending ({pendingRequests.length})
        </h2>
        {pendingRequests.length ? pendingRequests.map((request) => (
          <Card key={request.id} padding="md">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <Clock3 className="h-4 w-4 flex-shrink-0 text-warn" />
                  <p className="font-semibold text-ink">{request.requester.name}</p>
                </div>
                <p className="mt-1 text-sm text-ink-muted">
                  Requested {formatDate(request.requestedAt)}
                </p>
                {request.requester.phone && (
                  <a href={`tel:${request.requester.phone}`} className="mt-2 inline-flex items-center gap-1 text-sm text-brand hover:underline">
                    <Phone className="h-3.5 w-3.5" /> {request.requester.phone}
                  </a>
                )}
                {request.requester.email && <p className="text-sm text-ink-muted">{request.requester.email}</p>}
              </div>
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="secondary"
                  disabled={Boolean(busyRequestId)}
                  onClick={() => decideRequest(request.id, 'REJECT')}
                  icon={<X className="h-4 w-4" />}
                >
                  Reject
                </Button>
                <Button
                  type="button"
                  loading={busyRequestId === request.id}
                  disabled={Boolean(busyRequestId && busyRequestId !== request.id)}
                  onClick={() => decideRequest(request.id, 'APPROVE')}
                  icon={<Check className="h-4 w-4" />}
                >
                  Approve
                </Button>
              </div>
            </div>
          </Card>
        )) : (
          <EmptyState title="No pending requests" description="New customer connection requests will appear here." />
        )}
      </section>

      {reviewedRequests.length > 0 && (
        <section className="space-y-3" aria-labelledby="reviewed-requests-heading">
          <h2 id="reviewed-requests-heading" className="text-sm font-semibold uppercase tracking-wide text-ink">Recently reviewed</h2>
          {reviewedRequests.slice(0, 10).map((request) => (
            <Card key={request.id} padding="sm">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-medium text-ink">{request.requester.name}</p>
                  <p className="text-xs text-ink-muted">{formatDate(request.reviewedAt || request.requestedAt)}</p>
                </div>
                <span className={`rounded-full px-2 py-1 text-xs font-medium ${request.status === 'APPROVED' ? 'bg-bg text-ok' : 'bg-bg text-risk'}`}>
                  {request.status === 'APPROVED' ? 'Approved' : 'Rejected'}
                </span>
              </div>
            </Card>
          ))}
        </section>
      )}
    </div>
  );
};

export default CustomerConnectionsPage;
