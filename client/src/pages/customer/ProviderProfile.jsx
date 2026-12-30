import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { customerAPI } from '../../services/api';
import StarRating from '../../components/common/StarRating';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { FiMapPin, FiPhone, FiBriefcase, FiStar, FiCheckCircle, FiClock } from 'react-icons/fi';
import { formatINR, formatINRPerHour } from '../../utils/currency';

import UserAvatar from '../../components/common/UserAvatar';

export default function ProviderProfile() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => { customerAPI.getProviderProfile(id).then(res => setData(res.data.data)).catch(() => navigate('/search')).finally(() => setLoading(false)); }, [id]);

  if (loading) return <LoadingSpinner />;
  if (!data) return null;
  const { provider, reviews } = data;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="bg-slate-800/30 backdrop-blur-sm border border-slate-700/50 rounded-2xl overflow-hidden mb-6">
        <div className="bg-gradient-to-r from-blue-900/50 to-violet-900/50 h-32 border-b border-slate-700/50" />
        <div className="px-6 pb-6 -mt-12">
          <div className="flex flex-col sm:flex-row gap-4 items-start">
            <UserAvatar user={provider} size="xl" showStatus={true} isAvailable={provider.isAvailable} className="border-4 border-slate-900 shadow-xl rounded-2xl" />
            <div className="flex-1">
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <h1 className="text-2xl font-bold text-white">{provider.name}</h1>
                <FiCheckCircle className="text-orange-400" size={20} title="Verified" />
              </div>
              {provider.businessName && <p className="text-slate-400 mb-2">{provider.businessName}</p>}
              <div className="flex flex-wrap items-center gap-4 text-sm text-slate-400">
                <span className="flex items-center gap-1"><FiMapPin size={14} />{provider.city}, {provider.area}</span>
                <span className="flex items-center gap-1"><FiBriefcase size={14} />{provider.experience} years</span>
                <span className="flex items-center gap-1"><FiStar size={14} />{provider.totalReviews} reviews</span>
              </div>
              {provider.serviceCategories?.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-3">
                  {provider.serviceCategories.map(cat => (<span key={cat._id} className="px-3 py-1 bg-blue-500/10 text-orange-300 border border-orange-500/20 rounded-full text-xs font-medium">{cat.icon} {cat.name}</span>))}
                </div>
              )}
            </div>
            <div className="text-center sm:text-right">
              <div className="text-2xl font-bold text-white">{formatINR(provider.hourlyRate)}<span className="text-sm text-slate-500 font-normal">/hr</span></div>
              {provider.averageRating > 0 && <StarRating rating={provider.averageRating} size={18} />}
            </div>
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-slate-800/30 backdrop-blur-sm border border-slate-700/50 rounded-xl p-6">
            <h2 className="text-lg font-semibold text-white mb-3">About</h2>
            <p className="text-slate-400 leading-relaxed">{provider.description || 'No description provided.'}</p>
          </div>
          {provider.skills?.length > 0 && (
            <div className="bg-slate-800/30 backdrop-blur-sm border border-slate-700/50 rounded-xl p-6">
              <h2 className="text-lg font-semibold text-white mb-3">Skills</h2>
              <div className="flex flex-wrap gap-2">{provider.skills.map((skill, i) => (<span key={i} className="px-3 py-1.5 bg-slate-700/50 text-slate-300 rounded-lg text-sm border border-slate-600/50">{skill}</span>))}</div>
            </div>
          )}
          <div className="bg-slate-800/30 backdrop-blur-sm border border-slate-700/50 rounded-xl p-6">
            <h2 className="text-lg font-semibold text-white mb-4">Reviews ({reviews.length})</h2>
            {reviews.length === 0 ? <p className="text-slate-600 text-sm">No reviews yet.</p> : (
              <div className="space-y-4">{reviews.map((r, i) => (
                <div key={i} className="border-b border-slate-700/50 pb-4 last:border-0 last:pb-0">
                  <div className="flex items-center justify-between mb-1"><StarRating rating={r.review.rating} size={14} showValue={false} /><span className="text-xs text-slate-600">{new Date(r.review.createdAt).toLocaleDateString()}</span></div>
                  <p className="text-sm text-slate-300">{r.review.comment || 'No comment'}</p>
                </div>
              ))}</div>
            )}
          </div>
        </div>
        <div className="lg:col-span-1">
          <div className="bg-slate-800/30 backdrop-blur-sm border border-slate-700/50 rounded-xl p-6 sticky top-24">
            <h3 className="font-semibold text-white mb-4">Book This Provider</h3>
            <div className="space-y-3 mb-6 text-sm">
              <div className="flex justify-between"><span className="text-slate-400">Hourly Rate</span><span className="font-medium text-white">{formatINRPerHour(provider.hourlyRate)}</span></div>
              <div className="flex justify-between"><span className="text-slate-400">Availability</span><span className={provider.isAvailable ? 'text-green-400' : 'text-red-400'}>{provider.isAvailable ? 'Available' : 'Unavailable'}</span></div>
              <div className="flex justify-between"><span className="text-slate-400">Working Hours</span><span className="font-medium text-white">{provider.workingHours?.start || '09:00'} - {provider.workingHours?.end || '18:00'}</span></div>
            </div>
            {provider.isAvailable ? (
              <Link to={`/book/${provider._id}`} className="block w-full bg-gradient-to-r from-blue-600 to-violet-500 text-white text-center py-3 rounded-xl font-semibold glow-btn">Book Now</Link>
            ) : (
              <button disabled className="w-full bg-slate-700 text-slate-500 py-3 rounded-xl font-semibold cursor-not-allowed">Currently Unavailable</button>
            )}
            <div className="mt-4 pt-4 border-t border-slate-700/50"><p className="text-xs text-slate-500 text-center">Contact: {provider.phone}</p></div>
          </div>
        </div>
      </div>
    </div>
  );
}