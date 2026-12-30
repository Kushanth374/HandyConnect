import { useState, useEffect } from 'react';
import { providerAPI } from '../../services/api';
import StarRating from '../../components/common/StarRating';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { FiStar, FiSmile, FiMeh, FiFrown, FiMessageSquare } from 'react-icons/fi';

export default function ProviderReviews() {
  const [reviews, setReviews] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchReviews();
  }, []);

  const fetchReviews = async () => {
    setLoading(true);
    try {
      const res = await providerAPI.getBookings({ status: 'completed' });
      const completedBookings = res.data.data || [];
      const reviewList = completedBookings.filter((b) => b.review?.rating);
      setReviews(reviewList);

      const dRes = await providerAPI.getDashboard();
      setStats(dRes.data.data);
    } catch {
      // silent
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <FiStar className="text-amber-400" /> Customer Ratings & Reviews
          </h1>
          <p className="text-sm text-slate-400">Feedback left by customers after completed jobs</p>
        </div>
      </div>

      {/* Stats Header */}
      <div className="bg-slate-800/40 backdrop-blur-sm border border-slate-700/60 rounded-2xl p-6 mb-8 flex flex-col sm:flex-row items-center justify-around gap-6 text-center sm:text-left">
        <div className="flex items-center gap-4">
          <div className="text-4xl font-black text-amber-400">
            {stats?.averageRating ? stats.averageRating.toFixed(1) : '0.0'}
          </div>
          <div>
            <StarRating rating={stats?.averageRating || 0} size={20} />
            <p className="text-xs text-slate-400 mt-1">{stats?.totalReviews || 0} Total Reviews</p>
          </div>
        </div>

        <div className="h-10 w-px bg-slate-700 hidden sm:block" />

        <div className="flex gap-4 text-xs text-slate-300">
          <div className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <FiSmile size={16} /> Positive Feedback
          </div>
          <div className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-blue-500/10 text-orange-400 border border-orange-500/20">
            <FiMeh size={16} /> Neutral
          </div>
        </div>
      </div>

      {/* Reviews List */}
      {reviews.length === 0 ? (
        <div className="bg-slate-800/30 border border-slate-700/50 rounded-2xl p-12 text-center text-slate-500">
          <FiMessageSquare size={40} className="mx-auto mb-2 opacity-50" />
          <p className="font-semibold text-slate-400">No Customer Reviews Yet</p>
          <p className="text-xs text-slate-600 mt-1">Completed jobs with customer ratings will appear here.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {reviews.map((b) => (
            <div
              key={b._id}
              className="bg-slate-800/40 backdrop-blur-sm border border-slate-700/60 rounded-2xl p-5"
            >
              <div className="flex justify-between items-start mb-3">
                <div>
                  <h4 className="font-bold text-white text-base">{b.serviceTitle}</h4>
                  <p className="text-xs text-slate-400">Customer: {b.customerId?.name || 'Customer'}</p>
                </div>
                <div className="flex items-center gap-2">
                  {b.review.reviewSentiment === 'positive' && (
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center gap-1">
                      <FiSmile size={10} /> Positive
                    </span>
                  )}
                  {b.review.reviewSentiment === 'negative' && (
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-red-500/10 text-red-400 border border-red-500/20 flex items-center gap-1">
                      <FiFrown size={10} /> Negative
                    </span>
                  )}
                  <StarRating rating={b.review.rating} size={14} />
                </div>
              </div>

              {b.review.comment ? (
                <p className="text-sm text-slate-300 bg-slate-900/60 p-3 rounded-xl border border-slate-800 font-normal italic">
                  "{b.review.comment}"
                </p>
              ) : (
                <p className="text-xs text-slate-500 italic">No written comment left.</p>
              )}

              <div className="text-[10px] text-slate-500 mt-3 text-right">
                Submitted on {new Date(b.review.createdAt || b.updatedAt).toLocaleDateString()}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
