import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { customerAPI, adminAPI } from '../../services/api';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { FiSearch, FiCalendar, FiClock, FiCheckCircle, FiPlus, FiArrowRight } from 'react-icons/fi';
import { TbCurrencyRupee } from 'react-icons/tb';
import { formatINR } from '../../utils/currency';

export default function CustomerDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [bookings, setBookings] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [bRes, cRes] = await Promise.all([
        customerAPI.getMyBookings({ limit: 5 }),
        adminAPI.getCategories(),
      ]);
      setBookings(bRes.data.data || []);
      setCategories(cRes.data.data || []);
    } catch {
      // silent
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) navigate(`/search?search=${encodeURIComponent(searchQuery.trim())}`);
  };

  if (loading) return <LoadingSpinner />;

  const activeBookings = bookings.filter((b) => ['pending', 'accepted', 'in_progress'].includes(b.status));
  const completedBookings = bookings.filter((b) => b.status === 'completed');
  const totalSpent = completedBookings.reduce((sum, b) => sum + (b.finalCost || b.estimatedCost || 0), 0);

  const stats = [
    { label: 'Active Requests', value: activeBookings.length, icon: <FiClock size={22} />, tone: 'bg-blue-500/10 text-orange-400 border border-orange-500/20' },
    { label: 'Completed Jobs', value: completedBookings.length, icon: <FiCheckCircle size={22} />, tone: 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' },
    { label: 'Total Spent', value: formatINR(totalSpent), icon: <TbCurrencyRupee size={22} />, tone: 'bg-amber-500/10 text-amber-400 border border-amber-500/20' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in space-y-8 text-white">
      {/* Welcome Card */}
      <div className="app-card p-6 sm:p-10 relative overflow-hidden">
        <div className="absolute -top-12 -right-12 w-48 h-48 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
        <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-500/10 text-orange-400 border border-orange-500/20 text-xs font-bold mb-4">
          Customer Portal
        </span>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-white mb-2">
          Hello, <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-400">{user?.name || 'Customer'}</span>!
        </h1>
        <p className="text-slate-400 text-sm sm:text-base mb-6 max-w-2xl">
          Search verified local specialists, track your active service requests, and download instant PDF tax invoices.
        </p>

        <form onSubmit={handleSearchSubmit} className="flex items-center gap-2 bg-slate-950/90 border border-slate-700/80 p-2 rounded-full shadow-lg max-w-3xl">
          <FiSearch className="text-slate-500 ml-3 shrink-0" size={20} />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search electrician, plumber, AC repair..."
            className="w-full bg-transparent text-white placeholder-slate-500 text-sm focus:outline-none px-2"
          />
          <button type="submit" className="app-button px-6 py-2.5 text-xs font-bold shrink-0 cursor-pointer">
            Search
          </button>
        </form>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {stats.map((item) => (
          <div key={item.label} className={`app-card p-5 flex items-center gap-4 ${item.tone}`}>
            <div className="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 bg-slate-900/60 border border-current">
              {item.icon}
            </div>
            <div>
              <p className="text-2xl font-black text-white">{item.value}</p>
              <p className="text-xs text-slate-300 font-semibold">{item.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <FiCalendar className="text-orange-400" /> Recent Bookings
            </h3>
            <Link to="/my-bookings" className="text-xs app-link font-bold flex items-center gap-1">
              View All <FiArrowRight size={14} />
            </Link>
          </div>

          {bookings.length === 0 ? (
            <div className="app-card p-8 text-center">
              <p className="text-sm text-slate-400">You haven&apos;t requested any services yet.</p>
              <Link to="/search" className="inline-flex items-center gap-2 mt-4 px-5 py-2.5 app-button text-xs font-bold">
                <FiPlus size={14} /> Book Your First Service
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {bookings.map((booking) => (
                <div key={booking._id} className="app-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="font-bold text-white text-sm">{booking.serviceTitle}</h4>
                      <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-blue-500/10 text-orange-400 border border-orange-500/20 capitalize font-bold">
                        {booking.status.replace('_', ' ')}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400">
                      Provider: <span className="text-white font-medium">{booking.providerId?.name || 'Assigned Specialist'}</span> • Date: {new Date(booking.preferredDate).toLocaleDateString()}
                    </p>
                  </div>

                  <Link to="/my-bookings" className="px-4 py-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-semibold rounded-xl transition-colors self-start sm:self-auto shrink-0">
                    View Details
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Categories Sidebar */}
        <div className="space-y-4">
          <h3 className="text-lg font-bold text-white">Browse Categories</h3>
          <div className="grid grid-cols-2 gap-3">
            {categories.slice(0, 6).map((cat, index) => (
              <Link key={cat._id} to={`/search?category=${cat._id}`} className="app-card p-4 transition-all group text-center hover:border-orange-500/40">
                <div className="text-2xl mb-1 group-hover:scale-110 transition-transform">{cat.icon || '🛠️'}</div>
                <p className="text-xs font-semibold text-white">{cat.name}</p>
                <div className={`mt-3 h-1 rounded-full ${['bg-blue-500', 'bg-emerald-500', 'bg-amber-500', 'bg-purple-500', 'bg-blue-500', 'bg-emerald-500'][index]}`} />
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
