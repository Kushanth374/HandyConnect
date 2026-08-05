import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import NotificationBell from './NotificationBell';
import { FiMenu, FiX, FiLogOut, FiSearch, FiGrid, FiUser, FiUsers, FiClipboard, FiHome } from 'react-icons/fi';
import { TbCurrencyRupee } from 'react-icons/tb';
import { useState } from 'react';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => { logout(); navigate('/'); setMobileOpen(false); };
  const getHomeLink = () => {
    if (user?.role === 'provider') return '/';
    return '/';
  };

  const getDashboardLink = () => {
    if (user?.role === 'admin') return '/admin';
    if (user?.role === 'provider') return '/provider/dashboard';
    return '/customer/dashboard';
  };

  return (
    <nav style={{ background: 'rgba(255,255,255,0.96)', borderBottom: '1px solid #E5E7EB' }} className="backdrop-blur-xl sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <Link to={getHomeLink()} className="flex items-center gap-2.5">
            <div style={{ background: '#4285F4' }} className="w-9 h-9 rounded-full flex items-center justify-center shadow-sm">
              <span className="font-bold text-lg" style={{ color: '#FFFFFF' }}>H</span>
            </div>
            <span className="text-xl font-semibold tracking-tight" style={{ color: '#202124' }}>
              Handy<span style={{ color: '#4285F4' }}>Connect</span>
            </span>
          </Link>

          <div className="hidden md:flex items-center gap-6">
            {user?.role !== 'provider' && (
              <Link to="/search" className="flex items-center gap-1.5 transition-colors text-sm font-medium" style={{ color: '#5F6368' }}
                onMouseEnter={e => e.currentTarget.style.color='#202124'}
                onMouseLeave={e => e.currentTarget.style.color='#5F6368'}>
                <FiSearch size={16} /> Find Services
              </Link>
            )}

            {user?.role === 'provider' && (
              <Link to="/" className="flex items-center gap-1.5 transition-colors text-sm font-medium" style={{ color: '#5F6368' }}
                onMouseEnter={e => e.currentTarget.style.color='#202124'}
                onMouseLeave={e => e.currentTarget.style.color='#5F6368'}>
                <FiHome size={16} /> Home
              </Link>
            )}

            {user ? (
              <>
                <Link to={getDashboardLink()} className="flex items-center gap-1.5 transition-colors text-sm font-medium" style={{ color: '#5F6368' }}>
                  <FiGrid size={16} /> Dashboard
                </Link>

                {user.role === 'customer' && (
                  <Link to="/my-bookings" className="flex items-center gap-1.5 transition-colors text-sm font-medium" style={{ color: '#5F6368' }}>
                    <FiClipboard size={16} /> My Bookings
                  </Link>
                )}

                {user.role === 'provider' && (
                  <>
                    <Link to="/provider/bookings" className="flex items-center gap-1.5 transition-colors text-sm font-medium" style={{ color: '#5F6368' }}>
                      <FiClipboard size={16} /> Jobs
                    </Link>
                    <Link to="/provider/service-charges" className="flex items-center gap-1.5 transition-colors text-sm font-medium" style={{ color: '#5F6368' }}>
                      <TbCurrencyRupee size={16} /> Service Charges
                    </Link>
                    <Link to="/provider/profile/edit" className="flex items-center gap-1.5 transition-colors text-sm font-medium" style={{ color: '#5F6368' }}>
                      <FiUser size={16} /> Profile
                    </Link>
                  </>
                )}

                {user.role === 'admin' && (
                  <>
                    <Link to="/admin/bookings" className="flex items-center gap-1.5 transition-colors text-sm font-medium" style={{ color: '#5F6368' }}>
                      <FiClipboard size={16} /> Bookings
                    </Link>
                    <Link to="/admin/users" className="flex items-center gap-1.5 transition-colors text-sm font-medium" style={{ color: '#5F6368' }}>
                      <FiUsers size={16} /> Users
                    </Link>
                  </>
                )}

                <div className="flex items-center gap-3 pl-4" style={{ borderLeft: '1px solid #E5E7EB' }}>
                  <NotificationBell />
                  <div className="text-right ml-1">
                    <p className="text-sm font-medium" style={{ color: '#202124' }}>{user.name}</p>
                    <p className="text-xs capitalize" style={{ color: '#4285F4' }}>{user.role}</p>
                  </div>
                  <button onClick={handleLogout} className="p-2 transition-colors cursor-pointer" style={{ color: '#5F6368' }} title="Logout">
                    <FiLogOut size={18} />
                  </button>
                </div>
              </>
            ) : (
              <div className="flex items-center gap-3">
                <Link to="/login" className="text-sm font-medium transition-colors" style={{ color: '#5F6368' }}>Login</Link>
                <Link to="/register" className="px-5 py-2.5 rounded-full text-sm font-medium glow-btn" style={{ background: '#4285F4', color: '#FFFFFF' }}>
                  Sign Up
                </Link>
              </div>
            )}
          </div>

          <button className="md:hidden p-2 transition-colors cursor-pointer" style={{ color: '#5F6368' }} onClick={() => setMobileOpen(!mobileOpen)}>
            {mobileOpen ? <FiX size={24} /> : <FiMenu size={24} />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden backdrop-blur-xl" style={{ borderTop: '1px solid #E5E7EB', background: 'rgba(255,255,255,0.98)' }}>
          <div className="px-4 py-3 space-y-3">
            {user?.role !== 'provider' && (
              <Link to="/search" onClick={() => setMobileOpen(false)} className="block py-2 text-sm font-medium" style={{ color: '#5F6368' }}>Find Services</Link>
            )}
            {user?.role === 'provider' && (
              <Link to="/" onClick={() => setMobileOpen(false)} className="block py-2 text-sm font-medium" style={{ color: '#5F6368' }}>Home</Link>
            )}
            {user ? (
              <>
                <Link to={getDashboardLink()} onClick={() => setMobileOpen(false)} className="block py-2 text-sm font-medium" style={{ color: '#5F6368' }}>Dashboard</Link>
                {user.role === 'customer' && (
                  <Link to="/my-bookings" onClick={() => setMobileOpen(false)} className="block py-2 text-sm font-medium" style={{ color: '#5F6368' }}>My Bookings</Link>
                )}
                {user.role === 'provider' && (
                  <>
                    <Link to="/provider/bookings" onClick={() => setMobileOpen(false)} className="block py-2 text-sm font-medium" style={{ color: '#5F6368' }}>Manage Jobs</Link>
                    <Link to="/provider/service-charges" onClick={() => setMobileOpen(false)} className="block py-2 text-sm font-medium" style={{ color: '#5F6368' }}>Service Charges</Link>
                    <Link to="/provider/profile/edit" onClick={() => setMobileOpen(false)} className="block py-2 text-sm font-medium" style={{ color: '#5F6368' }}>Edit Profile</Link>
                  </>
                )}
                {user.role === 'admin' && (
                  <>
                    <Link to="/admin/bookings" onClick={() => setMobileOpen(false)} className="block py-2 text-sm font-medium" style={{ color: '#5F6368' }}>All Bookings</Link>
                    <Link to="/admin/users" onClick={() => setMobileOpen(false)} className="block py-2 text-sm font-medium" style={{ color: '#5F6368' }}>Manage Users</Link>
                  </>
                )}
                <button onClick={handleLogout} className="w-full text-left py-2 text-sm font-medium" style={{ color: '#C0392B' }}>Logout ({user.name})</button>
              </>
            ) : (
              <>
                <Link to="/login" onClick={() => setMobileOpen(false)} className="block py-2 text-sm font-medium" style={{ color: '#5F6368' }}>Login</Link>
                <Link to="/register" onClick={() => setMobileOpen(false)} className="block text-center px-4 py-2.5 rounded-full font-medium text-sm" style={{ background: '#4285F4', color: '#FFFFFF' }}>Sign Up</Link>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
