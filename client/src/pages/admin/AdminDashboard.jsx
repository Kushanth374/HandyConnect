import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { adminAPI } from '../../services/api';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { FiUsers, FiBriefcase, FiShield, FiAlertTriangle, FiTrendingUp } from 'react-icons/fi';

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => { adminAPI.getAnalytics().then(res => setData(res.data.data)).catch(() => {}).finally(() => setLoading(false)); }, []);

  if (loading) return <LoadingSpinner />;

  const statCards = [
    { label: 'Customers', value: data?.totalUsers || 0, icon: <FiUsers size={22} />, color: 'bg-blue-500/10 text-orange-400 border-orange-500/20' },
    { label: 'Providers', value: data?.totalProviders || 0, icon: <FiShield size={22} />, color: 'bg-violet-500/10 text-violet-400 border-violet-500/20' },
    { label: 'Total Bookings', value: data?.totalBookings || 0, icon: <FiBriefcase size={22} />, color: 'bg-purple-500/10 text-purple-400 border-purple-500/20' },
    { label: 'Pending Verifications', value: data?.pendingVerifications || 0, icon: <FiAlertTriangle size={22} />, color: 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20' },
    { label: 'Active Disputes', value: data?.activeDisputes || 0, icon: <FiTrendingUp size={22} />, color: 'bg-red-500/10 text-red-400 border-red-500/20' },
  ];

  const maxBookings = Math.max(...(data?.bookingsByMonth?.map(m => m.count) || [1]));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-white">Admin Dashboard</h1>
        <Link to="/admin/verifications" className="text-sm text-orange-400 hover:text-orange-300 font-medium">Manage Verifications →</Link>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 mb-8">
        {statCards.map((card, i) => (
          <div key={i} className={`bg-slate-800/30 backdrop-blur-sm border rounded-xl p-4 ${card.color}`}>
            <div className="w-9 h-9 rounded-lg flex items-center justify-center mb-2">{card.icon}</div>
            <p className="text-xl font-bold text-white">{card.value}</p>
            <p className="text-xs text-slate-400">{card.label}</p>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-slate-800/30 backdrop-blur-sm border border-slate-700/50 rounded-xl p-6">
          <h2 className="text-lg font-semibold text-white mb-4">Monthly Bookings</h2>
          {data?.bookingsByMonth?.length > 0 ? (
            <div className="flex items-end gap-2 h-48">
              {data.bookingsByMonth.map((m, i) => (
                <div key={i} className="flex-1 flex flex-col items-center gap-1">
                  <span className="text-xs text-slate-400 font-medium">{m.count}</span>
                  <div className="w-full bg-gradient-to-t from-blue-600 to-violet-500 rounded-t-md transition-all duration-500" style={{ height: `${(m.count / maxBookings) * 160}px` }} />
                  <span className="text-xs text-slate-600">{m._id.slice(5)}</span>
                </div>
              ))}
            </div>
          ) : <p className="text-slate-600 text-sm">No data yet</p>}
        </div>

        <div className="bg-slate-800/30 backdrop-blur-sm border border-slate-700/50 rounded-xl p-6">
          <h2 className="text-lg font-semibold text-white mb-4">Top Categories</h2>
          {data?.topCategories?.length > 0 ? (
            <div className="space-y-3">{data.topCategories.map((cat, i) => (
              <div key={i} className="flex items-center gap-3">
                <span className="text-sm text-slate-500 w-5">{i + 1}.</span>
                <div className="flex-1">
                  <div className="flex justify-between mb-1"><span className="text-sm font-medium text-white">{cat.categoryName}</span><span className="text-sm text-slate-400">{cat.count}</span></div>
                  <div className="w-full bg-slate-700/50 rounded-full h-1.5"><div className="bg-blue-500 h-1.5 rounded-full" style={{ width: `${(cat.count / data.topCategories[0].count) * 100}%` }} /></div>
                </div>
              </div>
            ))}</div>
          ) : <p className="text-slate-600 text-sm">No data yet</p>}
        </div>
      </div>
    </div>
  );
}