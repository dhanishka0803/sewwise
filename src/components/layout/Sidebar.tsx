import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { cn } from '../../utils';
import { useAuth } from '../../context/AuthContext';
import SewWiseLogo from '../../assets/SewWiseLogo';
import {
  LayoutDashboard, Users, UserPlus, Ruler, Image, ShoppingBag, Scissors,
  CreditCard, Package, Grid3X3, Truck, BarChart3, Bell, MessageSquareText,
  Settings, LogOut, ChevronLeft, ChevronRight, Layers
} from 'lucide-react';
import { getInitials } from '../../utils';

interface NavItem {
  path: string;
  label: string;
  icon: React.ReactNode;
  roles?: string[];
  group?: string;
}

const navItems: NavItem[] = [
  { path: '/dashboard',       label: 'Dashboard',       icon: <LayoutDashboard className="w-4 h-4" />, group: 'shop' },
  { path: '/orders',          label: 'Orders',           icon: <ShoppingBag className="w-4 h-4" />,     group: 'shop', roles: ['OWNER','STAFF'] },
  { path: '/production',      label: 'Production',       icon: <Layers className="w-4 h-4" />,          group: 'shop', roles: ['OWNER','STAFF'] },
  { path: '/delivery',        label: 'Delivery',         icon: <Truck className="w-4 h-4" />,           group: 'shop', roles: ['OWNER','STAFF'] },
  { path: '/staff',           label: 'Staff',            icon: <Users className="w-4 h-4" />,           group: 'shop', roles: ['OWNER'] },
  { path: '/customers',       label: 'Customers',        icon: <Users className="w-4 h-4" />,           group: 'fit', roles: ['OWNER','STAFF'] },
  { path: '/customer-connections', label: 'Connection Requests', icon: <UserPlus className="w-4 h-4" />, group: 'fit', roles: ['OWNER','STAFF'] },
  { path: '/measurements',    label: 'Measurements',     icon: <Ruler className="w-4 h-4" />,            group: 'fit', roles: ['OWNER','STAFF'] },
  { path: '/designs',         label: 'Designs',          icon: <Image className="w-4 h-4" />,            group: 'fit', roles: ['OWNER','STAFF'] },
  { path: '/alterations',     label: 'Alterations',      icon: <Scissors className="w-4 h-4" />,         group: 'fit', roles: ['OWNER','STAFF'] },
  { path: '/payments',        label: 'Payments',         icon: <CreditCard className="w-4 h-4" />,       group: 'money', roles: ['OWNER'] },
  { path: '/analytics',       label: 'Analytics',        icon: <BarChart3 className="w-4 h-4" />,        group: 'money', roles: ['OWNER'] },
  { path: '/feedback',        label: 'Customer Feedback', icon: <MessageSquareText className="w-4 h-4" />, group: 'money', roles: ['OWNER'] },
  { path: '/inventory',       label: 'Inventory',        icon: <Package className="w-4 h-4" />,          group: 'tools', roles: ['OWNER','STAFF'] },
  { path: '/fabric-optimizer',label: 'Fabric Optimizer', icon: <Grid3X3 className="w-4 h-4" />,          group: 'tools', roles: ['OWNER','STAFF'] },
  { path: '/notifications',   label: 'Notifications',    icon: <Bell className="w-4 h-4" />,             group: 'tools' },
  { path: '/settings',        label: 'Settings',         icon: <Settings className="w-4 h-4" />,         group: 'tools', roles: ['OWNER'] },
];

const GROUP_LABELS: Record<string, string> = {
  shop: 'Shop',
  fit: 'Customers & Fit',
  money: 'Money',
  tools: 'Tools',
};

interface SidebarProps {
  isCollapsed: boolean;
  onToggle: () => void;
  unreadNotifications?: number;
}

const Sidebar: React.FC<SidebarProps> = ({ isCollapsed, onToggle, unreadNotifications = 0 }) => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const filteredItems = navItems.filter(item => !item.roles || (user?.role && item.roles.includes(user.role)));

  // Group items
  const groups = ['shop', 'fit', 'money', 'tools'];

  return (
    <aside
      className={cn(
        'fixed left-0 top-0 h-full z-40 flex flex-col transition-all duration-300 ease-in-out',
        isCollapsed ? 'w-16' : 'w-56'
      )}
      style={{
        backgroundColor: 'var(--aubergine)',
        borderRight: '1px solid rgb(251 243 246 / 0.14)',
        boxShadow: 'none',
      }}
    >
      {/* ── Logo row ───────────────────────────────────── */}
      <div
        className={cn('flex items-center h-14 px-3 flex-shrink-0', isCollapsed ? 'justify-center' : 'gap-2.5')}
        style={{ borderBottom: '1px solid rgb(251 243 246 / 0.14)' }}
      >
        <SewWiseLogo
          size={28}
          variant={isCollapsed ? 'icon' : 'full'}
          theme="dark"
          className={isCollapsed ? '' : 'flex-1 min-w-0'}
        />

        {!isCollapsed && (
          <>
            <button
              onClick={onToggle}
              className="p-1 rounded-md transition-colors flex-shrink-0"
              style={{ color: 'var(--pink-soft)' }}
              aria-label="Collapse sidebar"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
          </>
        )}
      </div>

      {/* Expand button when collapsed */}
      {isCollapsed && (
        <button
          onClick={onToggle}
          className="absolute -right-3 top-16 w-6 h-6 rounded-full border flex items-center justify-center transition-colors z-50"
          style={{ backgroundColor: 'var(--aubergine)', borderColor: 'var(--pink-soft)', boxShadow: 'none', color: 'var(--blush)' }}
          aria-label="Expand sidebar"
        >
          <ChevronRight className="w-3 h-3" />
        </button>
      )}

      {/* ── Navigation ─────────────────────────────────── */}
      <nav className="flex-1 overflow-y-auto py-3 no-scrollbar" style={{ padding: isCollapsed ? '12px 8px' : '12px 10px' }}>
        {groups.map(group => {
          const items = filteredItems.filter(i => i.group === group);
          if (items.length === 0) return null;
          return (
            <div key={group} className="mb-3">
              {!isCollapsed && GROUP_LABELS[group] && (
                <p className="px-3 mb-1" style={{ fontSize: '10px', fontWeight: 600, color: 'var(--surface)', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
                  {GROUP_LABELS[group]}
                </p>
              )}
              <div className="space-y-0.5">
                {items.map(item => {
                  const isActive = location.pathname === item.path ||
                    (item.path !== '/dashboard' && location.pathname.startsWith(item.path));
                  return (
                    <NavLink
                      key={item.path}
                      to={item.path}
                      title={isCollapsed ? item.label : undefined}
                      className={cn('sidebar-nav-item', isActive && 'active', isCollapsed && 'justify-center')}
                    >
                      <span className="relative flex-shrink-0">
                        {item.icon}
                        {item.path === '/notifications' && unreadNotifications > 0 && (
                          <span                           className="absolute -top-1.5 -right-1.5 w-3.5 h-3.5 rounded-full flex items-center justify-center font-bold"
                          style={{ backgroundColor: 'var(--rose)', color: 'var(--surface)', fontSize: '8px' }}>
                            {unreadNotifications > 9 ? '9+' : unreadNotifications}
                          </span>
                        )}
                      </span>
                      {!isCollapsed && (
                        <span className="flex-1 text-sm">{item.label}</span>
                      )}
                      {!isCollapsed && item.path === '/notifications' && unreadNotifications > 0 && (
                        <span className="ml-auto text-xs font-semibold rounded-full px-1.5 py-0.5"
                          style={{ backgroundColor: 'var(--rose)', color: 'var(--surface)', fontSize: '10px' }}>
                          {unreadNotifications}
                        </span>
                      )}
                    </NavLink>
                  );
                })}
              </div>
            </div>
          );
        })}
      </nav>

      {/* ── User row ───────────────────────────────────── */}
      <div style={{ borderTop: '1px solid rgb(251 243 246 / 0.14)', padding: '10px' }}>
        {!isCollapsed ? (
          <div className="flex items-center gap-2.5 px-2 py-2 rounded-lg" style={{ backgroundColor: 'rgb(255 255 255 / 0.06)' }}>
            <div
              className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold flex-shrink-0"
              style={{ backgroundColor: 'var(--rose)', color: 'var(--blush)' }}
            >
              {user ? getInitials(user.name) : 'U'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate" style={{ color: 'var(--blush)' }}>{user?.name}</p>
              <p className="text-xs capitalize" style={{ color: 'var(--pink-soft)' }}>{user?.role?.toLowerCase()}</p>
            </div>
            <button
              onClick={logout}
              className="p-1 rounded-md transition-colors flex-shrink-0"
              style={{ color: 'var(--pink-soft)' }}
              aria-label="Logout"
              title="Logout"
              onMouseEnter={e => (e.currentTarget.style.color = 'var(--rose)')}
              onMouseLeave={e => (e.currentTarget.style.color = 'var(--pink-soft)')}
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : (
          <button
            onClick={logout}
            className="w-full flex justify-center p-2 rounded-lg transition-colors"
            style={{ color: 'var(--pink-soft)' }}
            aria-label="Logout"
            title="Logout"
            onMouseEnter={e => (e.currentTarget.style.color = 'var(--rose)')}
            onMouseLeave={e => (e.currentTarget.style.color = 'var(--pink-soft)')}
          >
            <LogOut className="w-4 h-4" />
          </button>
        )}
      </div>
    </aside>
  );
};

export default Sidebar;
