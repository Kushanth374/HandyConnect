import { useState, useEffect } from 'react';
import { adminAPI } from '../../services/api';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { FiClipboard, FiSearch, FiCheckCircle, FiAlertCircle, FiX } from 'react-icons/fi';
import { toast } from 'react-toastify';

export default function AdminBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');
  const [disputeModal, setDisputeModal] = useState(null);
  const [resolutionText, setResolutionText] = useState('');
  const [resolving, setResolving] = useState(false);

  useEffect(() => {
    fetchBookings();
  }, [statusFilter]);

  const fetchBookings = async () => {
    setLoading(true);
    try {
      const params = {};
      if (statusFilter) params.status = statusFilter;
      if (search) params.search = search;
      const res = await adminAPI.getAllBookings(params);
      setBookings(res.data.data || []);
    } catch (err) {
      toast.error('Failed to load bookings');
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchBookings();
  };

  const handleResolveDispute = async () => {
    if (!resolutionText.trim()) return;
    setResolving(true);
    try {
      await adminAPI.resolveDispute(disputeModal, { resolution: resolutionText });
      toast.success('Dispute marked as resolved');
      setDisputeModal(null);
      setResolutionText('');
      fetchBookings();
    } catch (err) {
      toast.error('Failed to resolve dispute');
    } finally {
      setResolving(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <FiClipboard className="text-orange-400" /> Platform Bookings Management
          </h1>
          <p className="text-sm text-slate-400">View and resolve disputes across all user transactions</p>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-slate-800/40 backdrop-blur-sm border border-slate-700/60 p-4 rounded-2xl flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="flex flex-wrap gap-1.5">
          {['', 'pending', 'accepted', 'in_progress', 'completed', 'cancelled', 'disputed'].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                statusFilter === st
                  ? 'bg-orange-600 text-white shadow-md'
                  : 'bg-slate-900 text-slate-400 border border-slate-800 hover:bg-slate-800'
              }`}
            >
              {st ? st.replace('_', ' ').toUpperCase() : 'ALL'}
            </button>
          ))}
        </div>

        <form onSubmit={handleSearchSubmit} className="flex gap-2 w-full md:w-auto">
          <div className="relative flex-1 md:w-64">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search title, city..."
              className="w-full pl-9 pr-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none"
            />
            <FiSearch className="absolute left-3 top-2.5 text-slate-500" size={14} />
          </div>
          <button type="submit" className="px-4 py-2 bg-orange-600 text-white text-xs font-bold rounded-xl hover:bg-orange-500">
            Search
          </button>
        </form>
      </div>

      {/* Table */}
      {loading ? (
        <LoadingSpinner />
      ) : bookings.length === 0 ? (
        <div className="bg-slate-800/30 border border-slate-700/50 rounded-2xl p-12 text-center text-slate-500">
          No bookings match the filter criteria.
        </div>
      ) : (
        <div className="bg-slate-800/40 backdrop-blur-sm border border-slate-700/60 rounded-2xl overflow-x-auto shadow-xl">
          <table className="w-full text-left text-sm text-slate-300">
            <thead className="bg-slate-900/80 text-xs font-bold uppercase tracking-wider text-slate-400 border-b border-slate-700/60">
              <tr>
                <th className="p-4">Service</th>
                <th className="p-4">Customer</th>
                <th className="p-4">Provider</th>
                <th className="p-4">Date</th>
                <th className="p-4">Status</th>
                <th className="p-4">Amount</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {bookings.map((b) => (
                <tr key={b._id} className="hover:bg-slate-800/30 transition-colors">
                  <td className="p-4 font-semibold text-white">
                    {b.serviceTitle}
                    <div className="text-[11px] text-slate-500 font-normal">{b.city}</div>
                  </td>
                  <td className="p-4">
                    <p className="font-medium text-slate-200">{b.customerId?.name || 'N/A'}</p>
                    <p className="text-[11px] text-slate-500">{b.customerId?.email}</p>
                  </td>
                  <td className="p-4">
                    <p className="font-medium text-slate-200">{b.providerId?.name || 'N/A'}</p>
                    <p className="text-[11px] text-slate-500">{b.providerId?.businessName}</p>
                  </td>
                  <td className="p-4 text-xs text-slate-400">
                    {new Date(b.preferredDate).toLocaleDateString()}
                  </td>
                  <td className="p-4">
                    <span
                      className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                        b.status === 'completed'
                          ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                          : b.status === 'disputed'
                          ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                          : b.status === 'cancelled'
                          ? 'bg-red-500/20 text-red-400 border border-red-500/30'
                          : 'bg-blue-500/20 text-orange-400 border border-orange-500/30'
                      }`}
                    >
                      {b.status.replace('_', ' ')}
                    </span>
                  </td>
                  <td className="p-4 font-bold text-white">
                    ₹{(b.finalCost || b.estimatedCost || 0).toLocaleString()}
                  </td>
                  <td className="p-4 text-right">
                    {b.status === 'disputed' && (
                      <button
                        onClick={() => setDisputeModal(b._id)}
                        className="px-3 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-xl shadow-md cursor-pointer"
                      >
                        Resolve Dispute
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Dispute Modal */}
      {disputeModal && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-md flex items-center justify-center z-50 p-4 animate-fade-in">
          <div className="bg-slate-900 border border-slate-700/80 rounded-2xl shadow-2xl w-full max-w-md p-6 space-y-4">
            <div className="flex justify-between items-center pb-3 border-b border-slate-800">
              <h3 className="font-bold text-white text-base">Resolve Customer Dispute</h3>
              <button onClick={() => setDisputeModal(null)} className="text-slate-400 hover:text-white">
                <FiX size={18} />
              </button>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Resolution Summary</label>
              <textarea
                rows={3}
                value={resolutionText}
                onChange={(e) => setResolutionText(e.target.value)}
                placeholder="Detail resolution terms (refund, re-service, or payout)..."
                className="w-full p-3 bg-slate-950 border border-slate-700 rounded-xl text-sm text-white focus:outline-none resize-none"
              />
            </div>
            <div className="flex gap-3">
              <button onClick={() => setDisputeModal(null)} className="flex-1 py-2.5 border border-slate-700 text-slate-400 rounded-xl text-sm font-medium">
                Cancel
              </button>
              <button
                onClick={handleResolveDispute}
                disabled={resolving || !resolutionText.trim()}
                className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-sm font-bold shadow-md shadow-emerald-600/20"
              >
                {resolving ? 'Resolving...' : 'Confirm Resolution'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
