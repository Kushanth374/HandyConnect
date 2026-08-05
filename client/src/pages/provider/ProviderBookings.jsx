import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { providerAPI } from '../../services/api';
import { toast } from 'react-toastify';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ChatModal from '../../components/common/ChatModal';
import {
  FiCheck, FiX, FiPlay, FiDollarSign, FiCalendar, FiClock,
  FiMapPin, FiPhone, FiUser, FiRefreshCw, FiMessageSquare
} from 'react-icons/fi';

const STATUS_META = {
  pending:     { color: 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20', dot: 'bg-yellow-400', label: 'Pending Request' },
  accepted:    { color: 'bg-blue-500/10 text-blue-400 border-blue-500/20',       dot: 'bg-blue-400',   label: 'Accepted' },
  rejected:    { color: 'bg-red-500/10 text-red-400 border-red-500/20',          dot: 'bg-red-400',    label: 'Rejected' },
  in_progress: { color: 'bg-purple-500/10 text-purple-400 border-purple-500/20', dot: 'bg-purple-400', label: 'In Progress' },
  completed:   { color: 'bg-green-500/10 text-green-400 border-green-500/20',    dot: 'bg-green-400',  label: 'Completed' },
  cancelled:   { color: 'bg-slate-700/50 text-slate-400 border-slate-600/50',    dot: 'bg-slate-500',  label: 'Cancelled' },
};

const FILTER_TABS = [
  { value: '', label: 'All Jobs' },
  { value: 'pending', label: 'Pending' },
  { value: 'accepted', label: 'Accepted' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'completed', label: 'Completed' },
];

export default function ProviderBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');
  const [costModal, setCostModal] = useState(null); // bookingId
  const [finalCost, setFinalCost] = useState('');
  const [updatingId, setUpdatingId] = useState(null);
  const [chatBookingId, setChatBookingId] = useState(null);

  useEffect(() => { fetchBookings(); }, [filter]);

  const fetchBookings = async () => {
    setLoading(true);
    try {
      const params = filter ? { status: filter } : {};
      const res = await providerAPI.getBookings(params);
      setBookings(res.data.data);
    } catch {
      toast.error('Failed to load bookings');
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (id, status, cost) => {
    setUpdatingId(id);
    try {
      const data = { status };
      if (cost !== undefined) data.finalCost = Number(cost);
      await providerAPI.updateBookingStatus(id, data);
      toast.success(`Booking ${status.replace('_', ' ')}!`);
      fetchBookings();
      setCostModal(null);
      setFinalCost('');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update booking status');
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="min-h-screen py-8 px-4 text-white">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between mb-7"
        >
          <div>
            <h1 className="text-3xl font-extrabold text-white">Job Requests</h1>
            <p className="text-slate-400 text-sm mt-1">Manage customer bookings and update status</p>
          </div>
          <button
            onClick={fetchBookings}
            className="p-2.5 bg-slate-800 border border-slate-700 rounded-xl text-slate-400 hover:text-white hover:bg-slate-700 transition-all cursor-pointer"
            title="Refresh"
          >
            <FiRefreshCw size={16} />
          </button>
        </motion.div>

        {/* Filter Tabs */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-wrap gap-2 mb-6">
          {FILTER_TABS.map(tab => (
            <button
              key={tab.value}
              onClick={() => setFilter(tab.value)}
              className={`px-4 py-2 rounded-xl text-sm font-semibold border transition-all cursor-pointer ${
                filter === tab.value
                  ? 'bg-blue-600 border-blue-500 text-white shadow-lg shadow-blue-500/20'
                  : 'bg-slate-800/50 border-slate-700 text-slate-400 hover:border-slate-500 hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </motion.div>

        {/* Bookings List */}
        {loading ? (
          <div className="flex justify-center py-24"><LoadingSpinner /></div>
        ) : bookings.length === 0 ? (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-24">
            <div className="text-6xl mb-4">💼</div>
            <h3 className="text-xl font-semibold text-white mb-2">No bookings found</h3>
            <p className="text-slate-500">
              {filter ? `No ${filter.replace('_', ' ')} requests right now` : 'You have no incoming job requests yet.'}
            </p>
          </motion.div>
        ) : (
          <div className="space-y-4">
            {bookings.map((b, index) => {
              const meta = STATUS_META[b.status] || STATUS_META.pending;
              const isUpdating = updatingId === b._id;

              return (
                <motion.div
                  key={b._id}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: index * 0.05 }}
                  className="bg-slate-800/40 backdrop-blur-md border border-slate-700/60 rounded-2xl p-6 shadow-lg"
                >
                  {/* Top Bar */}
                  <div className="flex flex-col sm:flex-row justify-between gap-3 mb-4">
                    <div>
                      <h3 className="text-lg font-bold text-white mb-1">{b.serviceTitle}</h3>
                      <p className="text-sm text-slate-400 flex items-center gap-2">
                        <FiUser size={14} className="text-blue-400" />
                        <span className="text-white font-medium">{b.customerId?.name}</span>
                        {b.customerId?.phone && (
                          <span className="flex items-center gap-1 text-slate-500">
                            · <FiPhone size={12} /> {b.customerId.phone}
                          </span>
                        )}
                      </p>
                    </div>

                    <div className="self-start sm:self-auto">
                      <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border ${meta.color}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${meta.dot} ${b.status === 'in_progress' ? 'animate-pulse' : ''}`} />
                        {meta.label}
                      </span>
                    </div>
                  </div>

                  {/* Description if present */}
                  {b.description && (
                    <p className="text-sm text-slate-300 bg-slate-900/60 rounded-xl p-3 mb-4 border border-slate-700/40">
                      "{b.description}"
                    </p>
                  )}

                  {/* Schedule & Location Details */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-slate-400 mb-5 pb-4 border-b border-slate-700/50">
                    <div className="flex items-center gap-2">
                      <FiCalendar size={14} className="text-blue-400 shrink-0" />
                      <span>{new Date(b.preferredDate).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' })}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <FiClock size={14} className="text-violet-400 shrink-0" />
                      <span>{b.preferredTime}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <FiMapPin size={14} className="text-amber-400 shrink-0" />
                      <span className="truncate">{b.address}, {b.city}</span>
                    </div>
                  </div>

                  {/* Pricing & Actions */}
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="text-sm">
                      {b.finalCost ? (
                        <span className="text-emerald-400 font-bold text-base">Final Charged: ₹{b.finalCost}</span>
                      ) : b.estimatedCost ? (
                        <span className="text-slate-400">Est. Budget: <span className="text-white font-semibold">₹{b.estimatedCost}</span></span>
                      ) : null}
                    </div>

                    {/* Action buttons based on booking status */}
                    <div className="flex flex-wrap items-center gap-2 ml-auto">
                      {/* Chat Button */}
                      <button
                        onClick={() => setChatBookingId(b._id)}
                        className="px-3.5 py-2 bg-blue-600/20 text-blue-400 border border-blue-500/30 hover:bg-blue-600 hover:text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
                      >
                        <FiMessageSquare size={14} /> Chat with Customer
                      </button>

                      {b.status === 'pending' && (
                        <>
                          <button
                            disabled={isUpdating}
                            onClick={() => updateStatus(b._id, 'accepted')}
                            className="flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold transition-all disabled:opacity-50 cursor-pointer"
                          >
                            <FiCheck size={14} /> Accept Request
                          </button>
                          <button
                            disabled={isUpdating}
                            onClick={() => updateStatus(b._id, 'rejected')}
                            className="flex items-center gap-1.5 px-4 py-2 bg-red-600/80 hover:bg-red-600 text-white rounded-xl text-xs font-bold transition-all disabled:opacity-50 cursor-pointer"
                          >
                            <FiX size={14} /> Decline
                          </button>
                        </>
                      )}

                      {b.status === 'accepted' && (
                        <button
                          disabled={isUpdating}
                          onClick={() => updateStatus(b._id, 'in_progress')}
                          className="flex items-center gap-1.5 px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white rounded-xl text-xs font-bold transition-all disabled:opacity-50 cursor-pointer"
                        >
                          <FiPlay size={14} /> Start Service Job
                        </button>
                      )}

                      {b.status === 'in_progress' && (
                        <button
                          disabled={isUpdating}
                          onClick={() => { setCostModal(b._id); setFinalCost(b.estimatedCost || ''); }}
                          className="flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-blue-600 to-violet-500 text-white rounded-xl text-xs font-bold glow-btn transition-all disabled:opacity-50 cursor-pointer"
                        >
                          <FiDollarSign size={14} /> Complete Job & Set Cost
                        </button>
                      )}

                      {b.status === 'completed' && (
                        <span className="text-xs text-emerald-400 font-semibold flex items-center gap-1">
                          <FiCheck size={14} /> Job Finished
                        </span>
                      )}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>

      {/* Chat Modal */}
      {chatBookingId && (
        <ChatModal bookingId={chatBookingId} onClose={() => setChatBookingId(null)} />
      )}

      {/* Complete & Set Final Cost Dark Modal */}
      <AnimatePresence>
        {costModal && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center z-50 p-4"
            onClick={e => e.target === e.currentTarget && setCostModal(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }}
              className="bg-slate-900 border border-slate-700/80 rounded-2xl p-6 w-full max-w-sm shadow-2xl space-y-4 text-white"
            >
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-xl flex items-center justify-center">
                  <FiDollarSign size={20} />
                </div>
                <h3 className="text-lg font-bold text-white">Set Final Cost</h3>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase mb-2">Final Amount Charged (₹)</label>
                <input
                  type="number"
                  value={finalCost}
                  onChange={e => setFinalCost(e.target.value)}
                  placeholder="Enter final cost e.g. 450"
                  className="w-full px-4 py-3 bg-slate-950 border border-slate-700 text-white placeholder-slate-500 rounded-xl text-base font-semibold outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/50"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => { setCostModal(null); setFinalCost(''); }}
                  className="flex-1 py-3 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-xl text-sm font-semibold transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => updateStatus(costModal, 'completed', finalCost)}
                  disabled={!finalCost}
                  className="flex-1 py-3 bg-emerald-600 text-white rounded-xl text-sm font-bold hover:bg-emerald-500 disabled:opacity-50 transition-colors shadow-lg shadow-emerald-600/30"
                >
                  Complete Job
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}