import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useArea } from '../../context/AreaContext';
import NotificationBell from './NotificationBell';
import ThemeToggle from '../common/ThemeToggle';
import AreaSelectorModal from '../common/AreaSelectorModal';
import AiPriceEstimatorModal from '../common/AiPriceEstimatorModal';
import { FiMenu, FiX, FiLogOut, FiSearch, FiGrid, FiUser, FiUsers, FiClipboard, FiStar, FiMapPin, FiCpu } from 'react-icons/fi';
import { TbCurrencyRupee } from 'react-icons/tb';
import { useState } from 'react';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { selectedArea } = useArea();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [areaModalOpen, setAreaModalOpen] = useState(false);
  const [aiModalOpen, setAiModalOpen] = useState(false);

  const handleLogout = () => { logout(); navigate('/login'); setMobileOpen(false); };
  const getHomeLink = () => {
    if (user?.role === 'provider') return '/provider/dashboard';
    if (user?.role === 'admin') return '/admin';
    return '/';
  };

  const getDashboardLink = () => {
    if (user?.role === 'admin') return '/admin';
    if (user?.role === 'provider') return '/provider/dashboard';
    return '/customer/dashboard';
  };

  return (
    <>
      <nav className="bg-[#0B0D12]/85 backdrop-blur-xl border-b border-zinc-800/80 sticky top-0 z-50 transition-all">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo */}
            <div className="flex items-center space-x-4">
              <Link to={getHomeLink()} className="flex items-center gap-2.5 group">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-orange-600 to-amber-500 text-white flex items-center justify-center font-black text-lg shadow-lg shadow-orange-500/25 group-hover:scale-105 transition-transform">
                  H
                </div>
                <span className="text-xl font-black tracking-tight text-white">
                  Handy<span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-400 to-amber-400">Connect</span>
                </span>
              </Link>

              {/* Area Selector Pill */}
              <button
                onClick={() => setAreaModalOpen(true)}
                className="hidden lg:flex items-center space-x-1.5 py-1 px-3 bg-zinc-800/80 hover:bg-zinc-800 border border-zinc-700/80 rounded-full text-xs font-semibold text-orange-300 transition-all shadow-sm"
              >
                <FiMapPin className="text-orange-400" />
                <span>{selectedArea.name}</span>
              </button>
            </div>

            {/* Desktop Navigation Links */}
            <div className="hidden md:flex items-center gap-5">
              {/* AI Estimator Button */}
              <button
                onClick={() => setAiModalOpen(true)}
                className="flex items-center gap-1.5 py-1.5 px-3 bg-gradient-to-r from-orange-600/25 to-amber-600/25 hover:from-orange-600/45 hover:to-amber-600/45 border border-orange-500/40 text-orange-200 rounded-full text-xs font-bold transition-all shadow-sm"
              >
                <FiCpu className="text-orange-400 animate-pulse" />
                <span>AI Estimator</span>
              </button>

              {/* Customer Only Links */}
              {(!user || user.role === 'customer') && (
                <Link to="/search" className="flex items-center gap-1.5 text-zinc-300 hover:text-orange-400 transition-colors text-sm font-semibold">
                  <FiSearch size={16} className="text-orange-400" /> Find Services
                </Link>
              )}

              {user ? (
                <>
                  <Link to={getDashboardLink()} className="flex items-center gap-1.5 text-slate-300 hover:text-blue-400 transition-colors text-sm font-semibold">
                    <FiGrid size={16} className="text-indigo-400" /> Dashboard
                  </Link>

                  {/* Customer Specific Items */}
                  {user.role === 'customer' && (
                    <Link to="/my-bookings" className="flex items-center gap-1.5 text-slate-300 hover:text-blue-400 transition-colors text-sm font-semibold">
                      <FiClipboard size={16} className="text-emerald-400" /> My Bookings
                    </Link>
                  )}

                  {/* Provider Specific Items */}
                  {user.role === 'provider' && (
                    <>
                      <Link to="/provider/bookings" className="flex items-center gap-1.5 text-slate-300 hover:text-blue-400 transition-colors text-sm font-semibold">
                        <FiClipboard size={16} className="text-emerald-400" /> Incoming Jobs
                      </Link>
                      <Link to="/provider/service-charges" className="flex items-center gap-1.5 text-slate-300 hover:text-blue-400 transition-colors text-sm font-semibold">
                        <TbCurrencyRupee size={16} className="text-amber-400" /> Pricing List
                      </Link>
                      <Link to="/provider/reviews" className="flex items-center gap-1.5 text-slate-300 hover:text-blue-400 transition-colors text-sm font-semibold">
                        <FiStar size={16} className="text-amber-400" /> Ratings & Reviews
                      </Link>
                      <Link to="/provider/profile/edit" className="flex items-center gap-1.5 text-slate-300 hover:text-blue-400 transition-colors text-sm font-semibold">
                        <FiUser size={16} className="text-blue-400" /> Edit Profile
                      </Link>
                    </>
                  )}

                  {/* Admin Specific Items */}
                  {user.role === 'admin' && (
                    <>
                      <Link to="/admin/bookings" className="flex items-center gap-1.5 text-slate-300 hover:text-blue-400 transition-colors text-sm font-semibold">
                        <FiClipboard size={16} className="text-[#34D399]" /> All Bookings
                      </Link>
                      <Link to="/admin/users" className="flex items-center gap-1.5 text-slate-300 hover:text-blue-400 transition-colors text-sm font-semibold">
                        <FiUsers size={16} className="text-blue-400" /> User Management
                      </Link>
                    </>
                  )}

                  {/* Theme Switcher & Profile Section */}
                  <div className="flex items-center gap-3 pl-4 border-l border-slate-800">
                    <ThemeToggle />
                    <NotificationBell />
                    <div className="text-right ml-1">
                      <p className="text-xs font-bold text-white leading-tight">{user.name}</p>
                      <p className="text-[10px] uppercase font-extrabold tracking-wider text-blue-400">
                        {user.role}
                      </p>
                    </div>
                    <button onClick={handleLogout} className="p-2 text-slate-400 hover:text-rose-400 transition-colors cursor-pointer" title="Logout">
                      <FiLogOut size={18} />
                    </button>
                  </div>
                </>
              ) : (
                <div className="flex items-center gap-3">
                  <ThemeToggle />
                  <Link to="/login" className="text-sm font-semibold text-slate-300 hover:text-white transition-colors">Sign In</Link>
                  <Link to="/register" className="px-5 py-2 rounded-full text-xs font-bold text-white bg-gradient-to-r from-orange-600 to-amber-500 hover:from-orange-500 hover:to-amber-400 shadow-md shadow-orange-600/30 transition-all">
                    Customer Sign Up
                  </Link>
                  <Link to="/register/provider" className="px-4 py-2 rounded-full text-xs font-bold border border-teal-500/40 text-teal-400 hover:bg-teal-500/10 transition-all">
                    Join as Provider
                  </Link>
                </div>
              )}
            </div>

            <button className="md:hidden p-2 text-slate-400 hover:text-white transition-colors cursor-pointer" onClick={() => setMobileOpen(!mobileOpen)}>
              {mobileOpen ? <FiX size={24} /> : <FiMenu size={24} />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileOpen && (
          <div className="md:hidden bg-[#0F172A]/95 backdrop-blur-xl border-b border-slate-800">
            <div className="px-4 py-4 space-y-3">
              <button
                onClick={() => { setAreaModalOpen(true); setMobileOpen(false); }}
                className="w-full text-left py-2 px-3 bg-slate-800/80 rounded-xl text-xs font-semibold text-indigo-300 flex items-center space-x-2"
              >
                <FiMapPin className="text-indigo-400" />
                <span>Location: {selectedArea.name} ({selectedArea.city})</span>
              </button>

              <button
                onClick={() => { setAiModalOpen(true); setMobileOpen(false); }}
                className="w-full text-left py-2 px-3 bg-indigo-600/20 text-indigo-300 rounded-xl text-xs font-bold flex items-center space-x-2 border border-indigo-500/30"
              >
                <FiCpu className="text-indigo-400" />
                <span>AI Price Estimator</span>
              </button>

              {(!user || user.role === 'customer') && (
                <Link to="/search" onClick={() => setMobileOpen(false)} className="block py-2 text-sm font-semibold text-slate-300">Find Services</Link>
              )}
              {user ? (
                <>
                  <Link to={getDashboardLink()} onClick={() => setMobileOpen(false)} className="block py-2 text-sm font-semibold text-slate-300">Dashboard</Link>
                  {user.role === 'customer' && (
                    <Link to="/my-bookings" onClick={() => setMobileOpen(false)} className="block py-2 text-sm font-semibold text-slate-300">My Bookings</Link>
                  )}
                  {user.role === 'provider' && (
                    <>
                      <Link to="/provider/bookings" onClick={() => setMobileOpen(false)} className="block py-2 text-sm font-semibold text-slate-300">Incoming Jobs</Link>
                      <Link to="/provider/service-charges" onClick={() => setMobileOpen(false)} className="block py-2 text-sm font-semibold text-slate-300">Pricing List</Link>
                      <Link to="/provider/reviews" onClick={() => setMobileOpen(false)} className="block py-2 text-sm font-semibold text-slate-300">Reviews & Ratings</Link>
                      <Link to="/provider/profile/edit" onClick={() => setMobileOpen(false)} className="block py-2 text-sm font-semibold text-slate-300">Edit Profile</Link>
                    </>
                  )}
                  {user.role === 'admin' && (
                    <>
                      <Link to="/admin/bookings" onClick={() => setMobileOpen(false)} className="block py-2 text-sm font-semibold text-slate-300">All Bookings</Link>
                      <Link to="/admin/users" onClick={() => setMobileOpen(false)} className="block py-2 text-sm font-semibold text-slate-300">User Management</Link>
                    </>
                  )}
                  <button onClick={handleLogout} className="w-full text-left py-2 text-sm font-semibold text-rose-400">Logout ({user.name})</button>
                </>
              ) : (
                <>
                  <Link to="/login" onClick={() => setMobileOpen(false)} className="block py-2 text-sm font-semibold text-slate-300">Sign In</Link>
                  <Link to="/register" onClick={() => setMobileOpen(false)} className="block text-center px-4 py-2 rounded-full font-bold text-xs text-white bg-blue-600">Customer Sign Up</Link>
                  <Link to="/register/provider" onClick={() => setMobileOpen(false)} className="block text-center px-4 py-2 rounded-full font-bold text-xs text-emerald-400 border border-emerald-500/40">Join as Provider</Link>
                </>
              )}
            </div>
          </div>
        )}
      </nav>

      {/* Modals */}
      <AreaSelectorModal isOpen={areaModalOpen} onClose={() => setAreaModalOpen(false)} />
      <AiPriceEstimatorModal isOpen={aiModalOpen} onClose={() => setAiModalOpen(false)} />
    </>
  );
}
