import { useState, useEffect } from 'react';
import { providerAPI, authAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { FiSave, FiUser, FiBriefcase, FiDollarSign, FiMapPin, FiClock, FiCheckSquare } from 'react-icons/fi';
import { toast } from 'react-toastify';

export default function ProviderProfileEdit() {
  const { user, setUser } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [formData, setFormData] = useState({
    businessName: '',
    description: '',
    hourlyRate: 0,
    experience: 0,
    city: '',
    area: '',
    pincode: '',
    skills: '',
    isAvailable: true,
    workingHoursStart: '09:00',
    workingHoursEnd: '18:00',
    workingDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
  });

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    setLoading(true);
    try {
      const res = await authAPI.getMe();
      const p = res.data.user;
      setFormData({
        businessName: p.businessName || '',
        description: p.description || '',
        hourlyRate: p.hourlyRate || 0,
        experience: p.experience || 0,
        city: p.city || '',
        area: p.area || '',
        pincode: p.pincode || '',
        skills: Array.isArray(p.skills) ? p.skills.join(', ') : p.skills || '',
        isAvailable: p.isAvailable ?? true,
        workingHoursStart: p.workingHours?.start || '09:00',
        workingHoursEnd: p.workingHours?.end || '18:00',
        workingDays: p.workingHours?.workingDays || ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
      });
    } catch (err) {
      toast.error('Failed to load profile details');
    } finally {
      setLoading(false);
    }
  };

  const handleDayToggle = (day) => {
    setFormData((prev) => {
      const days = prev.workingDays.includes(day)
        ? prev.workingDays.filter((d) => d !== day)
        : [...prev.workingDays, day];
      return { ...prev, workingDays: days };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        businessName: formData.businessName,
        description: formData.description,
        hourlyRate: Number(formData.hourlyRate),
        experience: Number(formData.experience),
        city: formData.city,
        area: formData.area,
        pincode: formData.pincode,
        skills: formData.skills.split(',').map((s) => s.trim()).filter(Boolean),
        isAvailable: formData.isAvailable,
        workingHours: {
          start: formData.workingHoursStart,
          end: formData.workingHoursEnd,
          workingDays: formData.workingDays,
        },
      };

      const res = await providerAPI.updateProfile(payload);
      toast.success('Profile updated successfully!');
      if (setUser) setUser(res.data.data);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingSpinner />;

  const weekDays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <FiUser className="text-orange-400" /> Edit Provider Profile
          </h1>
          <p className="text-sm text-slate-400">Keep your business info, pricing, and availability up to date</p>
        </div>

        {/* Availability Switch */}
        <div className="flex items-center gap-3 bg-slate-800/80 border border-slate-700 p-3 rounded-xl">
          <span className="text-xs font-semibold text-slate-300">Availability:</span>
          <button
            type="button"
            onClick={() => setFormData({ ...formData, isAvailable: !formData.isAvailable })}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              formData.isAvailable
                ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                : 'bg-red-500/20 text-red-400 border border-red-500/40'
            }`}
          >
            {formData.isAvailable ? '🟢 Accepting Jobs' : '🔴 Offline'}
          </button>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Business Info Section */}
        <div className="bg-slate-800/40 backdrop-blur-sm border border-slate-700/60 rounded-2xl p-6 space-y-4">
          <h3 className="text-base font-bold text-white flex items-center gap-2 pb-3 border-b border-slate-700/60">
            <FiBriefcase className="text-orange-400" /> Business Details
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Business / Trade Name</label>
              <input
                type="text"
                value={formData.businessName}
                onChange={(e) => setFormData({ ...formData, businessName: e.target.value })}
                placeholder="e.g. Apex Electrical Services"
                className="w-full px-3.5 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-sm text-white focus:outline-none focus:border-orange-500"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Years of Experience</label>
              <input
                type="number"
                min="0"
                value={formData.experience}
                onChange={(e) => setFormData({ ...formData, experience: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-sm text-white focus:outline-none focus:border-orange-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Skills & Specializations (Comma Separated)</label>
            <input
              type="text"
              value={formData.skills}
              onChange={(e) => setFormData({ ...formData, skills: e.target.value })}
              placeholder="e.g. Wiring, MCB Tripping, Ceiling Fans, Solar Installation"
              className="w-full px-3.5 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-sm text-white focus:outline-none focus:border-orange-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Bio / Profile Description</label>
            <textarea
              rows={3}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Describe your background, certifications, and service guarantee..."
              className="w-full px-3.5 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-sm text-white focus:outline-none focus:border-orange-500 resize-none"
            />
          </div>
        </div>

        {/* Pricing & Location Section */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-slate-800/40 backdrop-blur-sm border border-slate-700/60 rounded-2xl p-6 space-y-4">
            <h3 className="text-base font-bold text-white flex items-center gap-2 pb-3 border-b border-slate-700/60">
              <FiDollarSign className="text-emerald-400" /> Hourly Rate
            </h3>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Base Hourly Rate (INR)</label>
              <div className="relative">
                <span className="absolute left-3.5 top-2.5 text-slate-500 text-sm">₹</span>
                <input
                  type="number"
                  min="0"
                  value={formData.hourlyRate}
                  onChange={(e) => setFormData({ ...formData, hourlyRate: e.target.value })}
                  className="w-full pl-8 pr-3.5 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-sm text-white focus:outline-none focus:border-orange-500 font-bold"
                  required
                />
              </div>
              <p className="text-[11px] text-slate-500 mt-1">This rate is displayed on provider search results.</p>
            </div>
          </div>

          <div className="bg-slate-800/40 backdrop-blur-sm border border-slate-700/60 rounded-2xl p-6 space-y-4">
            <h3 className="text-base font-bold text-white flex items-center gap-2 pb-3 border-b border-slate-700/60">
              <FiMapPin className="text-purple-400" /> Service Location
            </h3>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">City</label>
                <input
                  type="text"
                  value={formData.city}
                  onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-sm text-white"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Area / Suburb</label>
                <input
                  type="text"
                  value={formData.area}
                  onChange={(e) => setFormData({ ...formData, area: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-sm text-white"
                  required
                />
              </div>
            </div>
          </div>
        </div>

        {/* Working Hours & Schedule Section */}
        <div className="bg-slate-800/40 backdrop-blur-sm border border-slate-700/60 rounded-2xl p-6 space-y-4">
          <h3 className="text-base font-bold text-white flex items-center gap-2 pb-3 border-b border-slate-700/60">
            <FiClock className="text-amber-400" /> Working Hours & Schedule
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Start Time</label>
              <input
                type="time"
                value={formData.workingHoursStart}
                onChange={(e) => setFormData({ ...formData, workingHoursStart: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">End Time</label>
              <input
                type="time"
                value={formData.workingHoursEnd}
                onChange={(e) => setFormData({ ...formData, workingHoursEnd: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-sm text-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-2">Available Days</label>
            <div className="flex flex-wrap gap-2">
              {weekDays.map((day) => {
                const active = formData.workingDays.includes(day);
                return (
                  <button
                    key={day}
                    type="button"
                    onClick={() => handleDayToggle(day)}
                    className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      active
                        ? 'bg-orange-600 text-white border border-blue-500 shadow-md'
                        : 'bg-slate-900 text-slate-400 border border-slate-800 hover:bg-slate-800'
                    }`}
                  >
                    {day}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Submit Action */}
        <div className="flex justify-end pt-2">
          <button
            type="submit"
            disabled={saving}
            className="px-6 py-3 bg-orange-600 hover:bg-orange-500 disabled:opacity-50 text-white font-bold rounded-xl text-sm shadow-xl shadow-orange-600/25 flex items-center gap-2 transition-all cursor-pointer"
          >
            <FiSave size={16} />
            <span>{saving ? 'Saving Changes...' : 'Save Profile Changes'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
