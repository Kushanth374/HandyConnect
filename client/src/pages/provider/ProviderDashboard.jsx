import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { providerAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import StarRating from '../../components/common/StarRating';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { FiBriefcase, FiClock, FiCheckCircle, FiAlertTriangle, FiUser, FiTag, FiStar } from 'react-icons/fi';
import { TbCurrencyRupee } from 'react-icons/tb';
import { formatINR } from '../../utils/currency';

export default function ProviderDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    setLoading(true);
    try {
      const res = await providerAPI.getDashboard();
      setStats(res.data.data);
    } catch {
      // silent
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <LoadingSpinner />;

  const isPending = user?.verificationStatus === 'pending';
  const isRejected = user?.verificationStatus === 'rejected';

  if (isPending || isRejected) {
    return (
      <div className="max-w-lg mx-auto px-4 py-20 text-center animate-fade-in">
        <div className="bg-slate-800/40 backdrop-blur-sm border border-slate-700/60 rounded-2xl p-8 shadow-xl">
          <FiAlertTriangle className={`mx-auto mb-4 ${isRejected ? 'text-red-400' : 'text-amber-400'}`} size={48} />
          <h2 className="text-xl font-bold text-white mb-2">
            {isRejected ? 'Verification Rejected' : 'Verification Pending'}
          </h2>
          <p className="text-sm text-slate-400 mb-4">
            {isRejected
              ? `Reason: ${user.rejectionReason || 'Not specified'}`
              : 'Your uploaded credentials and documents are under review by our admin team.'}
          </p>
        </div>
      </div>
    );
  }

  const cards = [
    { label: 'Total Bookings', value: stats?.totalBookings || 0, icon: <FiBriefcase size={22} />, color: 'bg-blue-500/10 text-orange-400 border-orange-500/20' },
    { label: 'Pending Requests', value: stats?.pendingBookings || 0, icon: <FiClock size={22} />, color: 'bg-amber-500/10 text-amber-400 border-amber-500/20' },
    { label: 'Completed Jobs', value: stats?.completedBookings || 0, icon: <FiCheckCircle size={22} />, color: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' },
    { label: 'Total Earnings', value: formatINR(stats?.totalEarnings || 0), icon: <TbCurrencyRupee size={22} />, color: 'bg-purple-500/10 text-purple-400 border-purple-500/20' },
  ];

  // Chart Data
  const monthlyData = stats?.monthlyAnalytics?.length > 0 ? stats.monthlyAnalytics : [
    { month: 'Jan', earnings: 1200 },
    { month: 'Feb', earnings: 2400 },
    { month: 'Mar', earnings: 1800 },
    { month: 'Apr', earnings: 3200 },
    { month: 'May', earnings: (stats?.totalEarnings || 4500) },
  ];

  const pieData = [
    { name: 'Completed', value: stats?.completedBookings || 1, color: '#10b981' },
    { name: 'Active', value: stats?.activeBookings || 1, color: '#3b82f6' },
    { name: 'Pending', value: stats?.pendingBookings || 1, color: '#f59e0b' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white">Provider Workstation</h1>
          <p className="text-sm text-slate-400">Welcome back, {user?.name}</p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            to="/provider/profile/edit"
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-semibold rounded-xl flex items-center gap-1.5 transition-colors"
          >
            <FiUser size={14} /> Edit Profile
          </Link>
          <Link
            to="/provider/service-charges"
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-semibold rounded-xl flex items-center gap-1.5 transition-colors"
          >
            <FiTag size={14} /> Prices
          </Link>
          <Link
            to="/provider/reviews"
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-amber-400 text-xs font-semibold rounded-xl flex items-center gap-1.5 transition-colors"
          >
            <FiStar size={14} /> Reviews ({stats?.totalReviews || 0})
          </Link>
        </div>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((card, i) => (
          <div key={i} className={`bg-slate-800/40 backdrop-blur-sm border rounded-2xl p-5 ${card.color}`}>
            <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-3 bg-slate-900/60 border border-current">{card.icon}</div>
            <p className="text-2xl font-extrabold text-white">{card.value}</p>
            <p className="text-xs font-medium opacity-80 mt-1">{card.label}</p>
          </div>
        ))}
      </div>

      {/* Recharts Financial & Job Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Earnings Growth Chart */}
        <div className="lg:col-span-2 bg-slate-800/40 backdrop-blur-sm border border-slate-700/60 rounded-2xl p-6">
          <h3 className="text-base font-bold text-white mb-4">Earnings Analytics (₹)</h3>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlyData}>
                <defs>
                  <linearGradient id="colorEarnings" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="month" stroke="#64748b" fontSize={12} />
                <YAxis stroke="#64748b" fontSize={12} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', color: '#fff' }}
                />
                <Area type="monotone" dataKey="earnings" stroke="#6366f1" strokeWidth={3} fillOpacity={1} fill="url(#colorEarnings)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Job Status Breakdown Pie Chart */}
        <div className="bg-slate-800/40 backdrop-blur-sm border border-slate-700/60 rounded-2xl p-6 flex flex-col justify-between">
          <h3 className="text-base font-bold text-white mb-2">Job Distribution</h3>
          <div className="h-48 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={pieData} innerRadius={50} outerRadius={75} paddingAngle={5} dataKey="value">
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderRadius: '8px', border: 'none' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-3 gap-2 text-center pt-3 border-t border-slate-700/50">
            {pieData.map((p) => (
              <div key={p.name}>
                <span className="w-2.5 h-2.5 rounded-full inline-block mr-1" style={{ backgroundColor: p.color }} />
                <span className="text-[11px] text-slate-400 block">{p.name}</span>
                <span className="text-sm font-bold text-white">{p.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="flex justify-end">
        <Link
          to="/provider/bookings"
          className="px-6 py-3 bg-orange-600 hover:bg-orange-500 text-white rounded-xl text-sm font-bold shadow-lg shadow-orange-600/25 transition-all"
        >
          Manage All Bookings & Requests
        </Link>
      </div>
    </div>
  );
}