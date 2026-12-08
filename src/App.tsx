import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import AppLayout from './components/layout/AppLayout';
import PortalLayout from './components/layout/PortalLayout';
import LoadingState from './components/ui/LoadingState';
import ErrorBoundary from './components/ui/ErrorBoundary';

// Lazy-loaded pages
const LandingPage = lazy(() => import('./pages/landing/LandingPage'));
const LoginPage = lazy(() => import('./pages/auth/LoginPage'));
const RegisterPage = lazy(() => import('./pages/auth/RegisterPage'));
const ForgotPasswordPage = lazy(() => import('./pages/auth/ForgotPasswordPage'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'));

const DashboardPage = lazy(() => import('./pages/dashboard/DashboardPage'));
const CustomersPage = lazy(() => import('./pages/customers/CustomersPage'));
const CustomerProfilePage = lazy(() => import('./pages/customers/CustomerProfilePage'));
const CustomerConnectionsPage = lazy(() => import('./pages/customers/CustomerConnectionsPage'));
const MeasurementsPage = lazy(() => import('./pages/measurements/MeasurementsPage'));
const MeasurementDetailPage = lazy(() => import('./pages/measurements/MeasurementDetailPage'));
const DesignsPage = lazy(() => import('./pages/designs/DesignsPage'));
const OrdersPage = lazy(() => import('./pages/orders/OrdersPage'));
const OrderDetailPage = lazy(() => import('./pages/orders/OrderDetailPage'));
const NewOrderPage = lazy(() => import('./pages/orders/NewOrderPage'));
const ProductionPage = lazy(() => import('./pages/production/ProductionPage'));
const AlterationsPage = lazy(() => import('./pages/alterations/AlterationsPage'));
const PaymentsPage = lazy(() => import('./pages/payments/PaymentsPage'));
const InventoryPage = lazy(() => import('./pages/inventory/InventoryPage'));
const FabricOptimizerPage = lazy(() => import('./pages/fabric/FabricOptimizerPage'));
const DeliveryPage = lazy(() => import('./pages/delivery/DeliveryPage'));
const AnalyticsPage = lazy(() => import('./pages/analytics/AnalyticsPage'));
const NotificationsPage = lazy(() => import('./pages/notifications/NotificationsPage'));
const SettingsPage = lazy(() => import('./pages/settings/SettingsPage'));
const StaffManagementPage = lazy(() => import('./pages/staff/StaffManagementPage'));
const FeedbackPage = lazy(() => import('./pages/feedback/FeedbackPage'));

// Customer portal
const CustomerPortalDashboard = lazy(() => import('./pages/portal/PortalDashboard'));
const CustomerPortalOrders = lazy(() => import('./pages/portal/PortalOrders'));
const CustomerPortalMeasurements = lazy(() => import('./pages/portal/PortalMeasurements'));
const CustomerPortalProfile = lazy(() => import('./pages/portal/PortalProfile'));
const CustomerShopDiscovery = lazy(() => import('./pages/portal/ShopDiscoveryPage'));

// Protected route component
const ProtectedRoute: React.FC<{
  children: React.ReactNode;
  roles?: string[];
  redirectTo?: string;
}> = ({ children, roles, redirectTo = '/login' }) => {
  const { isAuthenticated, user, isLoading } = useAuth();

  if (isLoading) {
    return <div className="min-h-screen flex items-center justify-center"><LoadingState /></div>;
  }

  if (!isAuthenticated) {
    return <Navigate to={redirectTo} replace />;
  }

  if (roles && user && !roles.includes(user.role)) {
    // Redirect customer to portal
    if (user.role === 'CUSTOMER') {
      return <Navigate to="/customer-portal" replace />;
    }
    return <Navigate to="/dashboard" replace />;
  }

  return <>{children}</>;
};

// Customer portal route
const CustomerRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated, user, isLoading } = useAuth();

  if (isLoading) {
    return <div className="min-h-screen flex items-center justify-center"><LoadingState /></div>;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login?role=CUSTOMER" replace />;
  }

  if (user && user.role !== 'CUSTOMER') {
    return <Navigate to="/dashboard" replace />;
  }

  return <>{children}</>;
};

const AppRoutes: React.FC = () => {
  const { isAuthenticated, user } = useAuth();

  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center"><LoadingState /></div>}>
      <Routes>
        {/* Public routes */}
        <Route
          path="/"
          element={
            isAuthenticated
              ? user?.role === 'CUSTOMER'
                ? <Navigate to="/customer-portal" replace />
                : <Navigate to="/dashboard" replace />
              : <LandingPage />
          }
        />
        <Route
          path="/login"
          element={
            isAuthenticated
              ? user?.role === 'CUSTOMER'
                ? <Navigate to="/customer-portal" replace />
                : <Navigate to="/dashboard" replace />
              : <LoginPage />
          }
        />
        <Route
          path="/register"
          element={
            isAuthenticated
              ? user?.role === 'CUSTOMER'
                ? <Navigate to="/customer-portal" replace />
                : <Navigate to="/dashboard" replace />
              : <RegisterPage />
          }
        />
        <Route
          path="/register/:role"
          element={
            isAuthenticated
              ? user?.role === 'CUSTOMER'
                ? <Navigate to="/customer-portal" replace />
                : <Navigate to="/dashboard" replace />
              : <RegisterPage />
          }
        />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />

        {/* App routes - Owner & Staff */}
        <Route
          element={
            <ProtectedRoute roles={['OWNER', 'STAFF']}>
              <AppLayout />
            </ProtectedRoute>
          }
        >
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/customers" element={<CustomersPage />} />
          <Route path="/customer-connections" element={<CustomerConnectionsPage />} />
          <Route path="/customers/:id" element={<CustomerProfilePage />} />
          <Route path="/measurements" element={<MeasurementsPage />} />
          <Route path="/measurements/:customerId" element={<MeasurementDetailPage />} />
          <Route path="/designs" element={<DesignsPage />} />
          <Route path="/orders" element={<OrdersPage />} />
          <Route path="/orders/new" element={<NewOrderPage />} />
          <Route path="/orders/:id" element={<OrderDetailPage />} />
          <Route path="/production" element={<ProductionPage />} />
          <Route path="/alterations" element={<AlterationsPage />} />
          <Route path="/payments" element={<ProtectedRoute roles={['OWNER']}><PaymentsPage /></ProtectedRoute>} />
          <Route path="/inventory" element={<InventoryPage />} />
          <Route path="/fabric-optimizer" element={<FabricOptimizerPage />} />
          <Route path="/delivery" element={<DeliveryPage />} />
          <Route path="/staff" element={<ProtectedRoute roles={['OWNER']}><StaffManagementPage /></ProtectedRoute>} />
          <Route path="/feedback" element={<ProtectedRoute roles={['OWNER']}><FeedbackPage /></ProtectedRoute>} />
          <Route path="/analytics" element={<ProtectedRoute roles={['OWNER']}><AnalyticsPage /></ProtectedRoute>} />
          <Route path="/notifications" element={<NotificationsPage />} />
          <Route path="/settings" element={<ProtectedRoute roles={['OWNER']}><SettingsPage /></ProtectedRoute>} />
        </Route>

        {/* Customer portal */}
        <Route
          element={
            <CustomerRoute>
              <PortalLayout />
            </CustomerRoute>
          }
        >
          <Route path="/customer-portal" element={<CustomerPortalDashboard />} />
          <Route path="/customer-portal/find-shop" element={<CustomerShopDiscovery />} />
          <Route path="/customer-portal/orders" element={<CustomerPortalOrders />} />
          <Route path="/customer-portal/measurements" element={<CustomerPortalMeasurements />} />
          <Route path="/customer-portal/profile" element={<CustomerPortalProfile />} />
        </Route>

        {/* Catch all */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );
};

const App: React.FC = () => {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ErrorBoundary>
          <AppRoutes />
        </ErrorBoundary>
      </AuthProvider>
    </BrowserRouter>
  );
};

export default App;
