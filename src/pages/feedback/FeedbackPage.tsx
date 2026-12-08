import React, { useEffect, useState } from 'react';
import { Star } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../../services/api';
import Card from '../../components/ui/Card';
import EmptyState from '../../components/ui/EmptyState';
import LoadingState from '../../components/ui/LoadingState';
import { formatDateTime } from '../../utils';

interface CustomerFeedback {
  id: string;
  staffRating?: number | null;
  staffComment?: string | null;
  shopRating?: number | null;
  shopComment?: string | null;
  createdAt: string;
  customer: { name: string };
  staff?: { name: string } | null;
  order: { orderId: string; garmentType: string };
}

interface LegacyFeedback {
  id: string;
  description: string;
  createdAt: string;
  user: { name: string };
}

const Rating: React.FC<{ label: string; value?: number | null; comment?: string | null; subject?: string }> = ({ label, value, comment, subject }) => (
  <div className="rounded-lg border border-line bg-bg p-3">
    <div className="flex items-center justify-between gap-2">
      <p className="text-sm font-medium text-ink">{label}{subject ? ` · ${subject}` : ''}</p>
      {value ? (
        <span className="inline-flex items-center gap-1 text-sm font-semibold text-warn">
          <Star className="h-3.5 w-3.5" fill="currentColor" /> {value}/5
        </span>
      ) : <span className="text-xs text-ink-subtle">No rating</span>}
    </div>
    {comment && <p className="mt-2 whitespace-pre-wrap text-sm text-ink-muted">{comment}</p>}
  </div>
);

const FeedbackPage: React.FC = () => {
  const [feedback, setFeedback] = useState<CustomerFeedback[]>([]);
  const [legacyFeedback, setLegacyFeedback] = useState<LegacyFeedback[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    api.get('/feedback')
      .then((response) => {
        if (response.data.success) {
          setFeedback(response.data.data.feedback);
          setLegacyFeedback(response.data.data.legacyFeedback);
        }
      })
      .catch((error: unknown) => toast.error(error instanceof Error ? error.message : 'Unable to load feedback.'))
      .finally(() => setIsLoading(false));
  }, []);

  if (isLoading) return <LoadingState />;

  return (
    <div className="max-w-3xl space-y-5 animate-fade-in">
      <div>
        <h1 className="page-title">Customer Feedback</h1>
        <p className="mt-1 text-sm text-ink-muted">Staff and shop feedback for orders in your shop.</p>
      </div>

      {feedback.length ? feedback.map((entry) => (
        <Card key={entry.id} padding="md">
          <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
            <div>
              <p className="font-semibold text-ink">{entry.customer.name}</p>
              <p className="text-sm text-ink-muted">{entry.order.orderId} · {entry.order.garmentType}</p>
            </div>
            <time className="text-xs text-ink-subtle">{formatDateTime(entry.createdAt)}</time>
          </div>
          <div className="space-y-2">
            <Rating label="Shop feedback" value={entry.shopRating} comment={entry.shopComment} />
            {(entry.staffRating || entry.staffComment) && (
              <Rating label="Staff feedback" value={entry.staffRating} comment={entry.staffComment} subject={entry.staff?.name} />
            )}
          </div>
        </Card>
      )) : (
        <EmptyState title="No new feedback yet" description="Customer ratings and comments will appear here after an order is delivered." />
      )}

      {legacyFeedback.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-ink">Earlier feedback</h2>
          {legacyFeedback.map((entry) => (
            <Card key={entry.id} padding="sm">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-medium text-ink">{entry.user.name}</p>
                  <p className="mt-1 text-sm text-ink-muted">{entry.description}</p>
                </div>
                <time className="flex-shrink-0 text-xs text-ink-subtle">{formatDateTime(entry.createdAt)}</time>
              </div>
            </Card>
          ))}
        </section>
      )}
    </div>
  );
};

export default FeedbackPage;
