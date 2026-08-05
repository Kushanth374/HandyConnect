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
    { label: 'Active Requests', value: activeBookings.length, icon: <FiClock size={22} />, tone: 'bg-[#E8F0FE] text-[#4285F4]' },
    { label: 'Completed Jobs', value: completedBookings.length, icon: <FiCheckCircle size={22} />, tone: 'bg-[#E6F4EA] text-[#34A853]' },
    { label: 'Total Spent', value: formatINR(totalSpent), icon: <TbCurrencyRupee size={22} />, tone: 'bg-[#FEF7E0] text-[#C58B00]' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in space-y-8 app-shell">
      <div className="app-card p-6 sm:p-10">
        <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#E8F0FE] text-[#4285F4] text-sm font-medium mb-4">
          Welcome back
        </span>
        <h1 className="text-3xl sm:text-4xl font-black text-[#202124] mb-2">
          Hello, {user?.name || 'Customer'}!
        </h1>
        <p className="text-[#5F6368] text-sm sm:text-base mb-6 max-w-2xl">
          Search verified specialists, track your active service requests, and manage everything from one clean dashboard.
        </p>

        <form onSubmit={handleSearchSubmit} className="flex items-center gap-2 bg-white border border-slate-200 p-2 rounded-full shadow-sm max-w-3xl">
          <FiSearch className="text-[#9AA0A6] ml-3 shrink-0" size={20} />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search electrician, plumber, AC repair..."
            className="w-full bg-transparent text-[#202124] placeholder-[#9AA0A6] text-sm focus:outline-none px-2"
          />
          <button type="submit" className="app-button px-5 py-2.5 text-sm font-medium shrink-0">
            Search
          </button>
        </form>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {stats.map((item) => (
          <div key={item.label} className="app-card p-5 flex items-center gap-4">
            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${item.tone}`}>
              {item.icon}
            </div>
            <div>
              <p className="text-2xl font-bold text-[#202124]">{item.value}</p>
              <p className="text-xs text-[#5F6368] font-medium">{item.label}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold text-[#202124] flex items-center gap-2">
              <FiCalendar className="text-[#4285F4]" /> Recent Bookings
            </h3>
            <Link to="/my-bookings" className="text-sm app-link font-medium flex items-center gap-1">
              View All <FiArrowRight size={14} />
            </Link>
          </div>

          {bookings.length === 0 ? (
            <div className="app-card p-8 text-center">
              <p className="text-sm text-[#5F6368]">You haven&apos;t requested any services yet.</p>
              <Link to="/search" className="inline-flex items-center gap-2 mt-4 px-5 py-2.5 app-button text-sm font-medium">
                <FiPlus size={14} /> Book Your First Service
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {bookings.map((booking) => (
                <div key={booking._id} className="app-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="font-bold text-[#202124] text-sm">{booking.serviceTitle}</h4>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#E8F0FE] text-[#4285F4] capitalize">
                        {booking.status.replace('_', ' ')}
                      </span>
                    </div>
                    <p className="text-xs text-[#5F6368]">
                      Provider: <span className="text-[#202124]">{booking.providerId?.name || 'Assigned Specialist'}</span> • Date: {new Date(booking.preferredDate).toLocaleDateString()}
                    </p>
                  </div>

                  <Link to="/my-bookings" className="px-4 py-2 bg-[#F8F9FA] hover:bg-slate-100 border border-slate-200 text-[#3C4043] text-xs font-medium rounded-full transition-colors self-start sm:self-auto shrink-0">
                    View Details
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-4">
          <h3 className="text-lg font-bold text-[#202124]">Browse Categories</h3>
          <div className="grid grid-cols-2 gap-3">
            {categories.slice(0, 6).map((cat, index) => (
              <Link key={cat._id} to={`/search?category=${cat._id}`} className="app-card p-4 transition-all group text-center hover:shadow-md">
                <div className="text-2xl mb-1 group-hover:scale-110 transition-transform">{cat.icon || '🛠️'}</div>
                <p className="text-xs font-medium text-[#202124]">{cat.name}</p>
                <div className={`mt-3 h-1.5 rounded-full ${['bg-[#4285F4]', 'bg-[#34A853]', 'bg-[#FBBC05]', 'bg-[#EA4335]', 'bg-[#4285F4]', 'bg-[#34A853]'][index]}`} />
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
