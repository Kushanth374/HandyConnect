import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Layout from './components/layout/Layout';
import LoadingSpinner from './components/common/LoadingSpinner';

// Lazy-loaded pages
import { lazy, Suspense } from 'react';

const Home = lazy(() => import('./pages/common/Home'));
const ProviderHome = lazy(() => import('./pages/provider/ProviderHome'));
const Login = lazy(() => import('./pages/auth/Login'));
const Register = lazy(() => import('./pages/auth/Register'));
const ProviderRegister = lazy(() => import('./pages/auth/ProviderRegister'));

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
  if (!user) return <Navigate to="/login" />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/" />;

  return children;
}

function HomeRoute() {
  const { user, loading } = useAuth();

  if (loading) return <LoadingSpinner fullScreen />;
  if (user?.role === 'provider') return <ProviderHome />;
  if (user?.role === 'admin') return <Navigate to="/admin" replace />;
  return <Home />;
}

function App() {
  const { user } = useAuth();

  return (
    <Suspense fallback={<LoadingSpinner fullScreen />}>
      <Layout>
        <Routes>
          {/* Public */}
          <Route path="/" element={<HomeRoute />} />
          <Route path="/login" element={user ? <Navigate to={user.role === 'admin' ? '/admin' : user.role === 'provider' ? '/' : '/customer/dashboard'} /> : <Login />} />
          <Route path="/register" element={user ? <Navigate to="/" /> : <Register />} />
          <Route path="/register/provider" element={user ? <Navigate to={user.role === 'provider' ? '/' : '/'} /> : <ProviderRegister />} />

          {/* Customer */}
          <Route path="/customer/dashboard" element={<ProtectedRoute roles={['customer']}><CustomerDashboard /></ProtectedRoute>} />
          <Route path="/search" element={<ProtectedRoute roles={['customer', 'provider', 'admin']}><SearchProviders /></ProtectedRoute>} />
          <Route path="/provider/:id" element={<ProtectedRoute roles={['customer', 'provider', 'admin']}><ProviderProfile /></ProtectedRoute>} />
          <Route path="/book/:providerId" element={<ProtectedRoute roles={['customer']}><BookService /></ProtectedRoute>} />
          <Route path="/my-bookings" element={<ProtectedRoute roles={['customer']}><MyBookings /></ProtectedRoute>} />

          {/* Provider */}
          <Route path="/provider/dashboard" element={<ProtectedRoute roles={['provider']}><ProviderDashboard /></ProtectedRoute>} />
          <Route path="/provider/bookings" element={<ProtectedRoute roles={['provider']}><ProviderBookings /></ProtectedRoute>} />
          <Route path="/provider/profile/edit" element={<ProtectedRoute roles={['provider']}><ProviderProfileEdit /></ProtectedRoute>} />
          <Route path="/provider/service-charges" element={<ProtectedRoute roles={['provider']}><ServiceCharges /></ProtectedRoute>} />
          <Route path="/provider/reviews" element={<ProtectedRoute roles={['provider']}><ProviderReviews /></ProtectedRoute>} />

          {/* Admin */}
          <Route path="/admin" element={<ProtectedRoute roles={['admin']}><AdminDashboard /></ProtectedRoute>} />
          <Route path="/admin/verifications" element={<ProtectedRoute roles={['admin']}><AdminVerifications /></ProtectedRoute>} />
          <Route path="/admin/bookings" element={<ProtectedRoute roles={['admin']}><AdminBookings /></ProtectedRoute>} />
          <Route path="/admin/users" element={<ProtectedRoute roles={['admin']}><AdminUsers /></ProtectedRoute>} />

          {/* 404 */}
          <Route path="*" element={<div className="text-center py-20"><h1 className="text-4xl font-bold text-gray-400">404 — Page Not Found</h1></div>} />
        </Routes>
      </Layout>
    </Suspense>
  );
}

export default App;