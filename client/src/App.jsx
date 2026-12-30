import { useState, lazy, Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Layout from './components/layout/Layout';
import LoadingSpinner from './components/common/LoadingSpinner';
import AppSplashLoader from './components/common/AppSplashLoader';

// Lazy-loaded pages

const Home = lazy(() => import('./pages/common/Home'));
const Login = lazy(() => import('./pages/auth/Login'));
const Register = lazy(() => import('./pages/auth/Register'));
const ProviderRegister = lazy(() => import('./pages/auth/ProviderRegister'));
const AdminLogin = lazy(() => import('./pages/auth/AdminLogin'));

// Customer
const SearchProviders = lazy(() => import('./pages/customer/SearchProviders'));
const ProviderProfile = lazy(() => import('./pages/customer/ProviderProfile'));
const BookService = lazy(() => import('./pages/customer/BookService'));
const MyBookings = lazy(() => import('./pages/customer/MyBookings'));
const CustomerDashboard = lazy(() => import('./pages/customer/CustomerDashboard'));

// Provider
const ProviderDashboard = lazy(() => import('./pages/provider/ProviderDashboard'));
const ProviderBookings = lazy(() => import('./pages/provider/ProviderBookings'));
const ProviderProfileEdit = lazy(() => import('./pages/provider/ProviderProfileEdit'));
const ServiceCharges = lazy(() => import('./pages/provider/ServiceCharges'));
const ProviderReviews = lazy(() => import('./pages/provider/ProviderReviews'));

// Admin
const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard'));
const AdminVerifications = lazy(() => import('./pages/admin/AdminVerifications'));
const AdminBookings = lazy(() => import('./pages/admin/AdminBookings'));
const AdminUsers = lazy(() => import('./pages/admin/AdminUsers'));

function ProtectedRoute({ children, roles }) {
  const { user, loading } = useAuth();

  if (loading) return <LoadingSpinner fullScreen />;
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) {
    if (user.role === 'provider') return <Navigate to="/provider/dashboard" replace />;
    if (user.role === 'admin') return <Navigate to="/admin" replace />;
    return <Navigate to="/customer/dashboard" replace />;
  }

  return children;
}

function HomeRoute() {
  const { user, loading } = useAuth();

  if (loading) return <LoadingSpinner fullScreen />;
  if (user?.role === 'provider') return <Navigate to="/provider/dashboard" replace />;
  if (user?.role === 'admin') return <Navigate to="/admin" replace />;
  return <Home />;
}

function App() {
  const { user } = useAuth();
  const [splashFinished, setSplashFinished] = useState(false);

  const getRedirectPath = () => {
    if (user?.role === 'admin') return '/admin';
    if (user?.role === 'provider') return '/provider/dashboard';
    return '/customer/dashboard';
  };

  return (
    <>
      {!splashFinished && <AppSplashLoader onComplete={() => setSplashFinished(true)} />}
      <Suspense fallback={<LoadingSpinner fullScreen />}>
      <Layout>
        <Routes>
          {/* Public */}
          <Route path="/" element={<HomeRoute />} />
          <Route path="/login" element={user ? <Navigate to={getRedirectPath()} replace /> : <Login />} />
          <Route path="/admin/login" element={user?.role === 'admin' ? <Navigate to="/admin" replace /> : <AdminLogin />} />
          <Route path="/register" element={user ? <Navigate to={getRedirectPath()} replace /> : <Register />} />
          <Route path="/register/provider" element={user ? <Navigate to={getRedirectPath()} replace /> : <ProviderRegister />} />

          {/* Customer Specific */}
          <Route path="/customer/dashboard" element={<ProtectedRoute roles={['customer']}><CustomerDashboard /></ProtectedRoute>} />
          <Route path="/search" element={<ProtectedRoute roles={['customer', 'admin']}><SearchProviders /></ProtectedRoute>} />
          <Route path="/provider/:id" element={<ProtectedRoute roles={['customer', 'admin']}><ProviderProfile /></ProtectedRoute>} />
          <Route path="/book/:providerId" element={<ProtectedRoute roles={['customer']}><BookService /></ProtectedRoute>} />
          <Route path="/my-bookings" element={<ProtectedRoute roles={['customer']}><MyBookings /></ProtectedRoute>} />

          {/* Provider Specific */}
          <Route path="/provider/dashboard" element={<ProtectedRoute roles={['provider']}><ProviderDashboard /></ProtectedRoute>} />
          <Route path="/provider/bookings" element={<ProtectedRoute roles={['provider']}><ProviderBookings /></ProtectedRoute>} />
          <Route path="/provider/profile/edit" element={<ProtectedRoute roles={['provider']}><ProviderProfileEdit /></ProtectedRoute>} />
          <Route path="/provider/service-charges" element={<ProtectedRoute roles={['provider']}><ServiceCharges /></ProtectedRoute>} />
          <Route path="/provider/reviews" element={<ProtectedRoute roles={['provider']}><ProviderReviews /></ProtectedRoute>} />

          {/* Admin Specific */}
          <Route path="/admin" element={<ProtectedRoute roles={['admin']}><AdminDashboard /></ProtectedRoute>} />
          <Route path="/admin/verifications" element={<ProtectedRoute roles={['admin']}><AdminVerifications /></ProtectedRoute>} />
          <Route path="/admin/bookings" element={<ProtectedRoute roles={['admin']}><AdminBookings /></ProtectedRoute>} />
          <Route path="/admin/users" element={<ProtectedRoute roles={['admin']}><AdminUsers /></ProtectedRoute>} />
          <Route path="/admin/providers" element={<Navigate to="/admin/users" replace />} />

          {/* 404 */}
          <Route path="*" element={<div className="text-center py-20"><h1 className="text-4xl font-bold text-gray-400">404 — Page Not Found</h1></div>} />
        </Routes>
      </Layout>
    </Suspense>
    </>
  );
}

export default App;