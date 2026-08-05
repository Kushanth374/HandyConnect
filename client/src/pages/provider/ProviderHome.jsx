import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import { providerAPI } from '../../services/api';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import StarRating from '../../components/common/StarRating';
import { formatINR, formatINRPerHour } from '../../utils/currency';
import {
  FiBriefcase, FiClock, FiCheckCircle, FiTag, FiUser, FiStar,
  FiAlertTriangle, FiArrowRight, FiClipboard, FiTrendingUp, FiShield,
} from 'react-icons/fi';
import { TbCurrencyRupee } from 'react-icons/tb';

const quickActions = [
  { to: '/provider/bookings', label: 'Manage Jobs', desc: 'Accept, start & complete bookings', icon: <FiClipboard size={22} />, tone: 'bg-[#E8F0FE] text-[#4285F4]' },
  { to: '/provider/service-charges', label: 'Service Charges', desc: 'Set prices in Indian Rupees', icon: <TbCurrencyRupee size={22} />, tone: 'bg-[#E6F4EA] text-[#34A853]' },
  { to: '/provider/profile/edit', label: 'Edit Profile', desc: 'Update skills, area & hourly rate', icon: <FiUser size={22} />, tone: 'bg-[#FEF7E0] text-[#C58B00]' },
  { to: '/provider/dashboard', label: 'Analytics', desc: 'Earnings charts & job stats', icon: <FiTrendingUp size={22} />, tone: 'bg-[#FCE8E6] text-[#EA4335]' },
  { to: '/provider/reviews', label: 'Reviews', desc: 'See what customers say about you', icon: <FiStar size={22} />, tone: 'bg-[#E8F0FE] text-[#4285F4]' },
];

const providerTips = [
  { title: 'Respond quickly', desc: 'Providers who accept jobs within an hour get more repeat customers.' },
  { title: 'Keep prices clear', desc: 'Add fixed service charges in ₹ so customers know what to expect.' },
  { title: 'Complete your profile', desc: 'A verified profile with skills and experience builds trust.' },
];

export default function ProviderHome() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [recentBookings, setRecentBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [dashRes, bookingsRes] = await Promise.all([
        providerAPI.getDashboard(),
        providerAPI.getBookings({ limit: 5, status: 'pending' }),
      ]);
      setStats(dashRes.data.data);
      setRecentBookings(bookingsRes.data.data || []);
    } catch {
      // silent
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <LoadingSpinner />;

  const isPending = user?.verificationStatus === 'pending';
  const isRejected = user?.verificationStatus === 'rejected';
  const isVerified = user?.verificationStatus === 'approved';

  const statCards = [
    { label: 'Pending Requests', value: stats?.pendingBookings || 0, icon: <FiClock size={22} />, tone: 'bg-[#FEF7E0] text-[#C58B00]' },
    { label: 'Completed Jobs', value: stats?.completedBookings || 0, icon: <FiCheckCircle size={22} />, tone: 'bg-[#E6F4EA] text-[#34A853]' },
    { label: 'Total Earnings', value: formatINR(stats?.totalEarnings || 0), icon: <TbCurrencyRupee size={22} />, tone: 'bg-[#FCE8E6] text-[#EA4335]' },
    { label: 'Total Bookings', value: stats?.totalBookings || 0, icon: <FiBriefcase size={22} />, tone: 'bg-[#E8F0FE] text-[#4285F4]' },
  ];

  return (
    <div className="overflow-hidden bg-white">
      {/* Hero */}
      <section className="relative">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(52,168,83,0.12),transparent_28%),linear-gradient(180deg,#ffffff,#f8f9fa)]" />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="app-card p-6 sm:p-10">
            <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#E6F4EA] text-[#34A853] text-sm font-medium mb-4">
              <FiShield size={14} /> Provider Portal
            </span>
            <h1 className="text-3xl sm:text-5xl font-black text-[#202124] mb-2">
              Welcome, {user?.name}!
            </h1>
            <p className="text-[#5F6368] text-sm sm:text-base mb-6 max-w-2xl">
              Manage your jobs, set service charges in Indian Rupees, and grow your business on HandyConnect.
            </p>

            <div className="flex flex-wrap items-center gap-4 text-sm">
              {user?.businessName && (
                <span className="px-4 py-2 rounded-full bg-[#F8F9FA] border border-slate-200 text-[#3C4043] font-medium">
                  {user.businessName}
                </span>
              )}
              {user?.hourlyRate > 0 && (
                <span className="px-4 py-2 rounded-full bg-[#E8F0FE] text-[#4285F4] font-semibold">
                  {formatINRPerHour(user.hourlyRate)}
                </span>
              )}
              {stats?.averageRating > 0 && (
                <span className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#FEF7E0] text-[#C58B00] font-medium">
                  <StarRating rating={stats.averageRating} size={14} showValue={false} />
                  {stats.averageRating.toFixed(1)}
                </span>
              )}
            </div>
          </motion.div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16 space-y-8">
        {/* Verification banner */}
        {(isPending || isRejected) && (
          <div className={`app-card p-5 flex items-start gap-4 ${isRejected ? 'border-red-200 bg-red-50' : 'border-amber-200 bg-amber-50'}`}>
            <FiAlertTriangle className={`shrink-0 mt-0.5 ${isRejected ? 'text-red-500' : 'text-amber-500'}`} size={24} />
            <div>
              <h2 className="font-bold text-[#202124] mb-1">
                {isRejected ? 'Verification Rejected' : 'Verification Under Review'}
              </h2>
              <p className="text-sm text-[#5F6368]">
                {isRejected
                  ? `Reason: ${user.rejectionReason || 'Not specified'}. Please update your profile and contact support.`
                  : 'Your documents are being reviewed. You can still set up your profile and service charges while you wait.'}
              </p>
              <Link to="/provider/profile/edit" className="inline-flex items-center gap-1 mt-3 text-sm app-link font-medium">
                Update Profile <FiArrowRight size={14} />
              </Link>
            </div>
          </div>
        )}

        {isVerified && (
          <div className="app-card p-4 flex items-center gap-3 border-[#CEEAD6] bg-[#E6F4EA]/50">
            <FiCheckCircle className="text-[#34A853] shrink-0" size={20} />
            <p className="text-sm text-[#3C4043] font-medium">Your profile is verified — you&apos;re visible to customers across Mangalore.</p>
          </div>
        )}

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {statCards.map((card) => (
            <div key={card.label} className="app-card p-5 flex items-center gap-4">
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${card.tone}`}>
                {card.icon}
              </div>
              <div>
                <p className="text-xl sm:text-2xl font-bold text-[#202124]">{card.value}</p>
                <p className="text-xs text-[#5F6368] font-medium">{card.label}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Quick actions */}
        <div>
          <h2 className="text-xl font-bold text-[#202124] mb-4">Quick Actions</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {quickActions.map((action) => (
              <Link
                key={action.to}
                to={action.to}
                className="app-card p-5 hover:shadow-md transition-all group flex items-start gap-4"
              >
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${action.tone}`}>
                  {action.icon}
                </div>
                <div>
                  <h3 className="font-bold text-[#202124] group-hover:text-[#4285F4] transition-colors flex items-center gap-1">
                    {action.label} <FiArrowRight size={14} className="opacity-0 group-hover:opacity-100 transition-opacity" />
                  </h3>
                  <p className="text-xs text-[#5F6368] mt-1">{action.desc}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Pending requests */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-[#202124] flex items-center gap-2">
                <FiClock className="text-[#C58B00]" /> New Job Requests
              </h2>
              <Link to="/provider/bookings" className="text-sm app-link font-medium flex items-center gap-1">
                View All <FiArrowRight size={14} />
              </Link>
            </div>

            {recentBookings.length === 0 ? (
              <div className="app-card p-8 text-center">
                <FiBriefcase className="mx-auto text-[#9AA0A6] mb-3" size={36} />
                <p className="text-sm text-[#5F6368]">No pending requests right now. Keep your profile updated to attract more customers.</p>
                <Link to="/provider/profile/edit" className="inline-flex items-center gap-2 mt-4 px-5 py-2.5 app-button text-sm font-medium">
                  Update Profile <FiArrowRight size={14} />
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {recentBookings.map((booking) => (
                  <div key={booking._id} className="app-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <h4 className="font-bold text-[#202124] text-sm">{booking.serviceTitle}</h4>
                      <p className="text-xs text-[#5F6368] mt-1">
                        {booking.customerId?.name || 'Customer'} • {new Date(booking.preferredDate).toLocaleDateString('en-IN')} • {booking.preferredTime}
                      </p>
                      {booking.estimatedCost > 0 && (
                        <p className="text-xs text-[#34A853] font-semibold mt-1">Budget: {formatINR(booking.estimatedCost)}</p>
                      )}
                    </div>
                    <Link
                      to="/provider/bookings"
                      className="px-4 py-2 app-button text-xs font-medium shrink-0 self-start sm:self-auto"
                    >
                      Review Request
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Tips */}
          <div className="space-y-4">
            <h2 className="text-xl font-bold text-[#202124]">Grow Your Business</h2>
            {providerTips.map((tip, i) => (
              <div key={tip.title} className="app-card p-5">
                <span className="text-xs font-bold text-[#4285F4] tracking-widest">TIP {i + 1}</span>
                <h3 className="font-bold text-[#202124] mt-1 mb-1">{tip.title}</h3>
                <p className="text-xs text-[#5F6368] leading-relaxed">{tip.desc}</p>
              </div>
            ))}

            <div className="app-card p-5 bg-gradient-to-br from-[#4285F4] to-[#34A853] text-white">
              <FiTag className="mb-2" size={24} />
              <h3 className="font-bold mb-1">Set Service Charges</h3>
              <p className="text-sm text-white/90 mb-4">List fixed prices in ₹ for common jobs — customers love transparent pricing.</p>
              <Link to="/provider/service-charges" className="inline-flex items-center gap-2 bg-white text-[#202124] px-4 py-2 rounded-full text-sm font-medium hover:bg-slate-100 transition-colors">
                Manage Prices <FiArrowRight size={14} />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
