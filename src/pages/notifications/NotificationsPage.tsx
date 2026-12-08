import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { Notification } from '../../types';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import LoadingState from '../../components/ui/LoadingState';
import EmptyState from '../../components/ui/EmptyState';
import { Bell, ShoppingBag, CreditCard, Truck, Package, Settings, CheckCheck } from 'lucide-react';
import { formatDateTime } from '../../utils';
import toast from 'react-hot-toast';
import { cn } from '../../utils';

const TYPE_ICONS: Record<string, React.ReactNode> = {
  ORDER: <ShoppingBag className="w-4 h-4" />,
  PAYMENT: <CreditCard className="w-4 h-4" />,
  DELIVERY: <Truck className="w-4 h-4" />,
  INVENTORY: <Package className="w-4 h-4" />,
  SYSTEM: <Settings className="w-4 h-4" />,
};

const TYPE_COLORS: Record<string, string> = {
  ORDER: 'bg-blush text-rose',
  PAYMENT: 'bg-blush text-success',
  DELIVERY: 'bg-blush text-warning',
  INVENTORY: 'bg-blush text-risk',
  SYSTEM: 'bg-surface-raised text-ink-muted',
};

const NotificationsPage: React.FC = () => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filter, setFilter] = useState<string>('ALL');

  useEffect(() => { fetchNotifications(); }, []);

  const fetchNotifications = async () => {
    setIsLoading(true);
    try {
      const res = await api.get('/notifications');
      if (res.data.success) setNotifications(res.data.data);
    } catch { toast.error('Failed to load notifications'); }
    finally { setIsLoading(false); }
  };

  const markRead = async (id: string) => {
    try {
      await api.put(`/notifications/${id}/read`);
      setNotifications((prev) => prev.map((n) => n.id === id ? { ...n, isRead: true } : n));
    } catch {}
  };

  const markAllRead = async () => {
    try {
      await api.put('/notifications/read-all');
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      toast.success('All notifications marked as read');
    } catch (e: unknown) { toast.error(e instanceof Error ? e.message : 'Failed'); }
  };

  const filtered = filter === 'ALL' ? notifications : filter === 'UNREAD' ? notifications.filter((n) => !n.isRead) : notifications.filter((n) => n.type === filter);
  const unreadCount = notifications.filter((n) => !n.isRead).length;

  return (
    <div className="space-y-6 animate-fade-in max-w-2xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-ink">Notifications</h1>
          <p className="text-sm text-ink-muted">{unreadCount > 0 ? `${unreadCount} unread` : 'All caught up'}</p>
        </div>
        {unreadCount > 0 && (
          <Button variant="secondary" size="sm" icon={<CheckCheck className="w-4 h-4" />} onClick={markAllRead}>
            Mark all read
          </Button>
        )}
      </div>

      {/* Filter tabs */}
      <div className="flex gap-2 flex-wrap">
        {['ALL', 'UNREAD', 'ORDER', 'PAYMENT', 'DELIVERY', 'INVENTORY'].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={cn('px-3 py-1.5 rounded-full text-xs font-medium transition-colors', filter === f ? 'bg-ink text-blush' : 'bg-surface-raised text-ink-light hover:bg-surface-raised')}
          >
            {f === 'ALL' ? 'All' : f === 'UNREAD' ? `Unread (${unreadCount})` : f.charAt(0) + f.slice(1).toLowerCase()}
          </button>
        ))}
      </div>

      {isLoading ? <LoadingState /> : filtered.length === 0 ? (
        <EmptyState
          icon={<Bell className="w-6 h-6" />}
          title="You're all caught up"
          description="No notifications to show."
        />
      ) : (
        <div className="space-y-2">
          {filtered.map((n) => (
            <div
              key={n.id}
              className={cn('flex items-start gap-3 p-4 rounded-xl border transition-all cursor-pointer', n.isRead ? 'bg-surface border-surface-border' : 'bg-blush/50 border-pink-soft')}
              onClick={() => !n.isRead && markRead(n.id)}
            >
              <div className={cn('w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0', TYPE_COLORS[n.type] || TYPE_COLORS.SYSTEM)}>
                {TYPE_ICONS[n.type] || TYPE_ICONS.SYSTEM}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <p className={cn('text-sm', n.isRead ? 'font-normal text-ink' : 'font-semibold text-ink')}>
                    {n.title}
                  </p>
                  {!n.isRead && <span className="w-2 h-2 rounded-full bg-rose flex-shrink-0 mt-1.5" />}
                </div>
                <p className="text-xs text-ink-muted mt-0.5">{n.message}</p>
                <p className="text-xs text-ink-subtle mt-1">{formatDateTime(n.createdAt)}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default NotificationsPage;
