import React, { useState, useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import { cn, getInitials } from '../../utils';
import { Menu, Bell } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { Link } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import SearchBar from '../ui/SearchBar';

const AppLayout: React.FC = () => {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const { user } = useAuth();
  const location = useLocation();

  useEffect(() => { setMobileSidebarOpen(false); }, [location.pathname]);

  useEffect(() => {
    const handleResize = () => { if (window.innerWidth < 1024) setSidebarCollapsed(true); };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    const fetchUnread = async () => {
      try {
        const res = await import('../../services/api').then(m => m.default.get('/notifications'));
        if (res.data.success) setUnreadCount(res.data.data.filter((n: { isRead: boolean }) => !n.isRead).length);
      } catch { /* silent */ }
    };
    fetchUnread();
    const id = setInterval(fetchUnread, 60000);
    return () => clearInterval(id);
  }, []);

  const pageTitle = getPageTitle(location.pathname);

  return (
    <div className="min-h-screen flex" style={{ backgroundColor: 'var(--bg)' }}>
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: 'var(--surface)',
            color: 'var(--ink)',
            border: '1px solid var(--line)',
            borderRadius: '10px',
            boxShadow: 'none',
            fontSize: '0.875rem',
          },
        }}
      />

      {/* Desktop Sidebar */}
      <div className="hidden lg:block flex-shrink-0">
        <Sidebar
          isCollapsed={sidebarCollapsed}
          onToggle={() => setSidebarCollapsed(!sidebarCollapsed)}
          unreadNotifications={unreadCount}
        />
      </div>

      {/* Mobile Sidebar */}
      {mobileSidebarOpen && (
        <>
          <div
            className="fixed inset-0 z-30 lg:hidden"
            style={{ backgroundColor: 'rgb(46 26 51 / 0.42)' }}
            onClick={() => setMobileSidebarOpen(false)}
          />
          <div className="fixed inset-y-0 left-0 z-40 w-56 lg:hidden">
            <Sidebar
              isCollapsed={false}
              onToggle={() => setMobileSidebarOpen(false)}
              unreadNotifications={unreadCount}
            />
          </div>
        </>
      )}

      {/* Main column */}
      <div
        className={cn(
          'flex-1 flex flex-col min-h-screen transition-all duration-300 ease-in-out',
          sidebarCollapsed ? 'lg:pl-16' : 'lg:pl-56'
        )}
      >
        {/* ── Top bar ─────────────────────────────────── */}
        <header
          className="sticky top-0 z-20 flex items-center gap-3 px-4 lg:px-6"
          style={{
            height: '56px',
            backgroundColor: 'var(--surface)',
            borderBottom: '1px solid var(--line)',
            boxShadow: 'none',
          }}
        >
          {/* Mobile hamburger */}
          <button
            className="lg:hidden p-1.5 rounded-md transition-colors"
            onClick={() => setMobileSidebarOpen(true)}
            style={{ color: 'var(--muted)' }}
            aria-label="Open menu"
          >
            <Menu className="w-5 h-5" />
          </button>

          {/* Page title */}
          <div className="flex-1 hidden sm:block">
            <h1 className="text-sm font-semibold" style={{ color: 'var(--ink)' }}>{pageTitle}</h1>
          </div>

          {/* Search */}
          <SearchBar />

          {/* Actions */}
          <div className="flex items-center gap-1 ml-2">
            {/* Bell */}
            <Link
              to="/notifications"
              className="relative p-2 rounded-md transition-colors"
              style={{ color: 'var(--muted)' }}
              aria-label={`Notifications${unreadCount > 0 ? ` (${unreadCount} unread)` : ''}`}
              onMouseEnter={e => (e.currentTarget.style.backgroundColor = 'var(--bg)')}
              onMouseLeave={e => (e.currentTarget.style.backgroundColor = 'transparent')}
            >
              <Bell className="w-4.5 h-4.5" style={{ width: '18px', height: '18px' }} />
              {unreadCount > 0 && (
                <span
                  className="absolute top-1 right-1 w-4 h-4 rounded-full flex items-center justify-center font-bold"
                  style={{ backgroundColor: 'var(--rose)', color: 'var(--aubergine)', fontSize: '9px' }}
                >
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </Link>

            {/* Divider */}
            <div className="w-px h-5 mx-1" style={{ backgroundColor: 'var(--line)' }} />

            {/* User avatar */}
            <div className="flex items-center gap-2">
              <div
                className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold flex-shrink-0"
                style={{ backgroundColor: 'var(--bg)', color: 'var(--brand)' }}
              >
                {user ? getInitials(user.name) : 'U'}
              </div>
              <span className="text-sm font-medium hidden sm:block" style={{ color: 'var(--ink)' }}>
                {user?.name?.split(' ')[0]}
              </span>
            </div>
          </div>
        </header>

        {/* ── Page content ────────────────────────────── */}
        <main
          className="flex-1 overflow-auto"
          style={{ padding: '24px 24px', backgroundColor: 'var(--bg)' }}
        >
          <div style={{ maxWidth: '1280px', margin: '0 auto' }}>
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};

function getPageTitle(pathname: string): string {
  const routes: Record<string, string> = {
    '/dashboard':       'Dashboard',
    '/customers':       'Customers',
    '/customer-connections': 'Customer Connection Requests',
    '/measurements':    'Measurements',
    '/designs':         'Designs',
    '/orders':          'Orders',
    '/orders/new':      'New Order',
    '/production':      'Production Board',
    '/alterations':     'Alterations',
    '/payments':        'Payments',
    '/inventory':       'Inventory',
    '/fabric-optimizer':'Fabric Optimizer',
    '/delivery':        'Delivery',
    '/staff':           'Staff Management',
    '/analytics':       'Analytics',
    '/feedback':        'Customer Feedback',
    '/notifications':   'Notifications',
    '/settings':        'Settings',
  };
  if (routes[pathname]) return routes[pathname];
  if (pathname.startsWith('/customers/'))  return 'Customer Profile';
  if (pathname.startsWith('/orders/'))     return 'Order Details';
  if (pathname.startsWith('/measurements/')) return 'Measurement Passport';
  return 'SewWise';
}

export default AppLayout;
