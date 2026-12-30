import { useEffect, useState } from 'react';
import { customerAPI, bookingAPI } from '../../services/api';
import StarRating from '../../components/common/StarRating';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ChatModal from '../../components/common/ChatModal';
import BookingStatusTracker from '../../components/common/BookingStatusTracker';
import PaymentGatewayModal from '../../components/common/PaymentGatewayModal';
import { generateInvoicePDF } from '../../utils/InvoiceGenerator';
import { FiCalendar, FiClock, FiMapPin, FiMessageSquare, FiDownload, FiSlash, FiRefreshCw } from 'react-icons/fi';
import { TbCurrencyRupee } from 'react-icons/tb';
import { formatINR } from '../../utils/currency';
import { toast } from 'react-toastify';

const STATUS_COLORS = {
  pending: 'bg-amber-500/10 text-amber-400 border border-amber-500/20',
  accepted: 'bg-blue-500/10 text-orange-400 border border-orange-500/20',
  rejected: 'bg-red-500/10 text-red-400 border border-red-500/20',
  in_progress: 'bg-purple-500/10 text-purple-400 border border-purple-500/20',
  completed: 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20',
  cancelled: 'bg-slate-700/50 text-slate-400 border border-slate-600/50',
  disputed: 'bg-orange-500/10 text-orange-400 border border-orange-500/20',
};

export default function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');
  
  // Modals state
  const [chatBookingId, setChatBookingId] = useState(null);
  const [payBooking, setPayBooking] = useState(null);
  const [reviewModal, setReviewModal] = useState(null);
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '' });
  
  const [cancelModal, setCancelModal] = useState(null);
  const [cancelReason, setCancelReason] = useState('');
  
  const [rescheduleModal, setRescheduleModal] = useState(null);
  const [rescheduleData, setRescheduleData] = useState({ date: '', time: '10:00' });

  useEffect(() => { fetchBookings(); }, [filter]);

  const fetchBookings = async () => {
    setLoading(true);
    try {
      const params = filter ? { status: filter } : {};
      const res = await customerAPI.getMyBookings(params);
      setBookings(res.data.data || []);
    } catch {
      toast.error('Failed to load bookings');
    } finally {
      setLoading(false);
    }
  };

  const submitReview = async () => {
    try {
      await customerAPI.addReview(reviewModal, reviewForm);
      toast.success('Review submitted successfully!');
      setReviewModal(null);
      setReviewForm({ rating: 5, comment: '' });
      fetchBookings();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit review');
    }
  };

  const handleCancel = async () => {
    try {
      await bookingAPI.cancelBooking(cancelModal, cancelReason);
      toast.success('Booking cancelled');
      setCancelModal(null);
      setCancelReason('');
      fetchBookings();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to cancel booking');
    }
  };

  const handleReschedule = async () => {
    if (!rescheduleData.date) return toast.error('Please pick a date');
    try {
      await bookingAPI.rescheduleBooking(rescheduleModal, {
        preferredDate: rescheduleData.date,
        preferredTime: rescheduleData.time,
      });
      toast.success('Booking rescheduled!');
      setRescheduleModal(null);
      fetchBookings();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to reschedule');
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in">
      <h1 className="text-2xl font-bold text-white mb-6">My Bookings</h1>

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2 mb-6">
        {['', 'pending', 'accepted', 'in_progress', 'completed', 'cancelled'].map(s => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              filter === s
                ? 'bg-orange-600 text-white shadow-md'
                : 'bg-slate-800 border border-slate-700 text-slate-400 hover:bg-slate-700 hover:text-white'
            }`}
          >
            {s ? s.replace('_', ' ').toUpperCase() : 'ALL'}
          </button>
        ))}
      </div>

      {loading ? (
        <LoadingSpinner />
      ) : bookings.length === 0 ? (
        <div className="text-center py-16 text-slate-500 bg-slate-800/30 border border-slate-700/50 rounded-2xl">
          No bookings found.
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map((b) => (
            <div key={b._id} className="bg-slate-800/40 backdrop-blur-sm border border-slate-700/60 rounded-2xl p-5 shadow-lg space-y-4">
              <div className="flex flex-col sm:flex-row justify-between items-start gap-3">
                <div>
                  <h3 className="font-bold text-white text-base">{b.serviceTitle}</h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Provider: <span className="text-slate-200 font-semibold">{b.providerId?.name || 'Assigned Pro'}</span> • {b.categoryId?.icon} {b.categoryId?.name}
                  </p>
                </div>
                <span className={`px-3 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider ${STATUS_COLORS[b.status]}`}>
                  {b.status.replace('_', ' ')}
                </span>
              </div>

              <div className="flex flex-wrap gap-4 text-xs text-slate-400 pt-2 border-t border-slate-700/40">
                <span className="flex items-center gap-1.5"><FiCalendar className="text-orange-400" size={14} />{new Date(b.preferredDate).toLocaleDateString()}</span>
                <span className="flex items-center gap-1.5"><FiClock className="text-amber-400" size={14} />{b.preferredTime}</span>
                <span className="flex items-center gap-1.5"><FiMapPin className="text-purple-400" size={14} />{b.city}</span>
                <span className="font-bold text-emerald-400 text-sm ml-auto">{formatINR(b.finalCost || b.estimatedCost || 0)}</span>
              </div>

              {/* Live Status Tracker */}
              <BookingStatusTracker status={b.status} updatedAt={b.updatedAt} />

              {/* Review Snippet if available */}
              {b.review?.rating && (
                <div className="p-3 bg-slate-900/60 rounded-xl border border-slate-800 text-xs flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <StarRating rating={b.review.rating} size={14} />
                    {b.review.comment && <span className="text-slate-300 italic">"{b.review.comment}"</span>}
                  </div>
                  <span className="text-[10px] text-slate-500">Rated</span>
                </div>
              )}

              {/* Action Buttons Toolbar */}
              <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-700/40">
                {/* Chat Button */}
                <button
                  onClick={() => setChatBookingId(b._id)}
                  className="px-3 py-1.5 bg-orange-600/20 text-orange-400 border border-orange-500/30 hover:bg-orange-600 hover:text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
                >
                  <FiMessageSquare size={14} /> Chat with Pro
                </button>

                {/* Reschedule Button */}
                {['pending', 'accepted'].includes(b.status) && (
                  <button
                    onClick={() => setRescheduleModal(b._id)}
                    className="px-3 py-1.5 bg-slate-800 text-slate-300 border border-slate-700 hover:bg-slate-700 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <FiRefreshCw size={14} /> Reschedule
                  </button>
                )}

                {/* Cancel Button */}
                {['pending', 'accepted'].includes(b.status) && (
                  <button
                    onClick={() => setCancelModal(b._id)}
                    className="px-3 py-1.5 bg-red-500/10 text-red-400 border border-red-500/20 hover:bg-red-500 hover:text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <FiSlash size={14} /> Cancel
                  </button>
                )}

                {/* Payment Button */}
                {['accepted', 'in_progress', 'completed'].includes(b.status) && b.paymentStatus !== 'paid' && (
                  <button
                    onClick={() => setPayBooking(b)}
                    className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold shadow-md shadow-emerald-600/20 flex items-center gap-1.5 transition-all cursor-pointer ml-auto"
                  >
                    <TbCurrencyRupee size={14} /> Pay Now ({formatINR(b.finalCost || b.estimatedCost || 0)})
                  </button>
                )}

                {/* PDF Invoice Button */}
                {(b.paymentStatus === 'paid' || b.status === 'completed') && (
                  <button
                    onClick={() => generateInvoicePDF(b)}
                    className="px-3.5 py-1.5 bg-orange-600/20 text-amber-300 border border-orange-500/30 hover:bg-orange-600 hover:text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ml-auto"
                  >
                    <FiDownload size={14} /> Invoice PDF
                  </button>
                )}

                {/* Rate & Review Button */}
                {b.status === 'completed' && !b.review?.rating && (
                  <button
                    onClick={() => setReviewModal(b._id)}
                    className="px-3.5 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer"
                  >
                    <FiMessageSquare size={14} /> Rate Service
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Chat Modal */}
      {chatBookingId && (
        <ChatModal bookingId={chatBookingId} onClose={() => setChatBookingId(null)} />
      )}

      {/* Payment Gateway Modal */}
      {payBooking && (
        <PaymentGatewayModal
          booking={payBooking}
          isOpen={!!payBooking}
          onClose={() => setPayBooking(null)}
          onSuccess={() => { setPayBooking(null); fetchBookings(); }}
        />
      )}

      {/* Leave Review Modal */}
      {reviewModal && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-md flex items-center justify-center z-50 p-4 animate-fade-in">
          <div className="bg-slate-900 border border-slate-700/80 rounded-2xl p-6 w-full max-w-md space-y-4">
            <h3 className="text-lg font-bold text-white">Rate Service Experience</h3>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-2">Select Rating</label>
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map(star => (
                  <button
                    key={star}
                    onClick={() => setReviewForm({ ...reviewForm, rating: star })}
                    className={`text-3xl transition-transform ${star <= reviewForm.rating ? 'text-amber-400 scale-110' : 'text-slate-700'}`}
                  >
                    ★
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Your Review Comment</label>
              <textarea
                rows={3}
                value={reviewForm.comment}
                onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
                placeholder="Share how punctual and professional the provider was..."
                className="w-full p-3 bg-slate-950 border border-slate-700 rounded-xl text-sm text-white focus:outline-none resize-none"
              />
            </div>
            <div className="flex gap-3 pt-2">
              <button onClick={() => setReviewModal(null)} className="flex-1 py-2.5 border border-slate-700 rounded-xl text-sm font-medium text-slate-400 hover:bg-slate-800">
                Cancel
              </button>
              <button onClick={submitReview} className="flex-1 py-2.5 bg-orange-600 text-white rounded-xl text-sm font-bold shadow-md shadow-orange-600/20">
                Submit Review
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Cancel Booking Modal */}
      {cancelModal && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-md flex items-center justify-center z-50 p-4 animate-fade-in">
          <div className="bg-slate-900 border border-slate-700/80 rounded-2xl p-6 w-full max-w-md space-y-4">
            <h3 className="text-lg font-bold text-white">Cancel Booking Request</h3>
            <p className="text-xs text-slate-400">Are you sure you want to cancel this booking?</p>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Reason for Cancellation</label>
              <input
                type="text"
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                placeholder="e.g. Schedule conflict or issue resolved"
                className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-sm text-white focus:outline-none"
              />
            </div>
            <div className="flex gap-3 pt-2">
              <button onClick={() => setCancelModal(null)} className="flex-1 py-2.5 border border-slate-700 rounded-xl text-sm font-medium text-slate-400 hover:bg-slate-800">
                Keep Booking
              </button>
              <button onClick={handleCancel} className="flex-1 py-2.5 bg-red-600 hover:bg-red-500 text-white rounded-xl text-sm font-bold shadow-md">
                Confirm Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reschedule Modal */}
      {rescheduleModal && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-md flex items-center justify-center z-50 p-4 animate-fade-in">
          <div className="bg-slate-900 border border-slate-700/80 rounded-2xl p-6 w-full max-w-md space-y-4">
            <h3 className="text-lg font-bold text-white">Reschedule Service Date</h3>
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">New Preferred Date</label>
                <input
                  type="date"
                  value={rescheduleData.date}
                  onChange={(e) => setRescheduleData({ ...rescheduleData, date: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-sm text-white focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">New Preferred Time</label>
                <input
                  type="time"
                  value={rescheduleData.time}
                  onChange={(e) => setRescheduleData({ ...rescheduleData, time: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-sm text-white focus:outline-none"
                />
              </div>
            </div>
            <div className="flex gap-3 pt-2">
              <button onClick={() => setRescheduleModal(null)} className="flex-1 py-2.5 border border-slate-700 rounded-xl text-sm font-medium text-slate-400 hover:bg-slate-800">
                Cancel
              </button>
              <button onClick={handleReschedule} className="flex-1 py-2.5 bg-orange-600 hover:bg-orange-500 text-white rounded-xl text-sm font-bold shadow-md shadow-orange-600/20">
                Save Schedule
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}