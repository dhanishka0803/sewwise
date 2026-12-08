import React from 'react';
import { Outlet, NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Home, MapPin, ShoppingBag, Ruler, User } from 'lucide-react';
import { Toaster } from 'react-hot-toast';
import { cn, getInitials } from '../../utils';
import Button from '../ui/Button';
import SewWiseLogo from '../../assets/SewWiseLogo';

const PortalLayout: React.FC = () => {
  const { user, logout } = useAuth();

  return (
    <div className="min-h-screen flex flex-col" style={{ backgroundColor: 'var(--bg)' }}>
      <Toaster position="top-center" toastOptions={{
        style: { background: 'var(--surface)', color: 'var(--ink)', border: '1px solid var(--line)', borderRadius: '10px', fontSize: '0.875rem' },
      }} />

      {/* ── Top bar ───────────────────────────────────── */}
      <header
        className="sticky top-0 z-10 flex h-[52px] items-center justify-between border-b border-line bg-surface px-4"
      >
        <SewWiseLogo size={26} />

        {/* User */}
        <div className="flex items-center gap-2">
          <div
            className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold"
            style={{ backgroundColor: 'var(--bg)', color: 'var(--brand)' }}
          >
            {user ? getInitials(user.name) : 'U'}
          </div>
          <Button onClick={logout} variant="secondary" size="sm">Sign out</Button>
        </div>
      </header>

      {/* ── Page content ─────────────────────────────── */}
      <main className="flex-1 overflow-auto px-4 pb-20 pt-5">
        <div style={{ maxWidth: '640px', margin: '0 auto' }}>
          <Outlet />
        </div>
      </main>

      {/* ── Bottom nav ───────────────────────────────── */}
      <nav
        className="fixed bottom-0 left-0 right-0 z-10 flex h-[60px] items-center justify-around border-t border-line bg-surface"
      >
        {[
          { to: '/customer-portal',              label: 'Home',    icon: <Home className="w-5 h-5" />,        end: true },
          { to: '/customer-portal/find-shop',    label: 'Find Shop', icon: <MapPin className="w-5 h-5" /> },
          { to: '/customer-portal/orders',       label: 'Orders',  icon: <ShoppingBag className="w-5 h-5" /> },
          { to: '/customer-portal/measurements', label: 'Measurements', icon: <Ruler className="w-5 h-5" /> },
          { to: '/customer-portal/profile',      label: 'Profile', icon: <User className="w-5 h-5" /> },
        ].map(item => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={() => cn('flex min-w-0 flex-1 flex-col items-center gap-0.5 text-[10px] font-medium transition-colors sm:text-xs')}
            style={({ isActive }) => ({
              color: isActive ? 'var(--brand)' : 'var(--muted)',
            })}
          >
            {item.icon}
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  );
};

export default PortalLayout;
