import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import { authAPI, adminAPI } from '../../services/api';
import { toast } from 'react-toastify';
import { FiUser, FiMail, FiLock, FiPhone, FiBriefcase, FiMapPin, FiArrowRight } from 'react-icons/fi';
import { TbCurrencyRupee } from 'react-icons/tb';

export default function ProviderRegister() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    businessName: '',
    email: '',
    phone: '',
    categoryId: '',
    hourlyRate: '',
    city: 'Mumbai',
    password: '',
  });

  useEffect(() => {
    adminAPI.getCategories().then((res) => setCategories(res.data.data)).catch(() => {});
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.categoryId) return toast.error('Please select a service category');

    setLoading(true);
    try {
      const payload = {
        name: form.name,
        businessName: form.businessName,
        email: form.email,
        phone: form.phone,
        password: form.password,
        serviceCategories: [form.categoryId],
        hourlyRate: Number(form.hourlyRate) || 0,
        city: form.city,
        area: form.city || 'General',
      };

      const res = await authAPI.registerProvider(payload);
      login(res.data.token, res.data.user);
      toast.success('Provider account created! Awaiting admin approval.');
      navigate('/provider/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen app-shell flex items-center justify-center py-12 px-4 bg-transparent">
      <motion.div
        initial={{ opacity: 0, y: 30, rotateX: 10, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, rotateX: 0, scale: 1 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="app-card w-full max-w-lg p-8 sm:p-10 shadow-2xl border border-slate-800/90 relative overflow-hidden backdrop-blur-2xl"
      >
        <div className="absolute -top-20 -right-20 w-40 h-40 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none animate-pulse" />
        {/* Brand Header */}
        <div className="text-center mb-6">
          <Link to="/" className="inline-flex items-center gap-2.5 mb-3 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-500 text-white flex items-center justify-center font-black text-lg shadow-lg shadow-emerald-500/25">H</div>
            <span className="text-2xl font-black text-white">Handy<span className="text-emerald-400">Connect</span></span>
          </Link>
          <h1 className="text-2xl font-bold text-white">Service Provider Sign Up</h1>
          <p className="text-xs text-slate-400 mt-1">Join as a verified professional and get local jobs</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase mb-1.5">Full Name</label>
              <div className="relative">
                <FiUser className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="app-input pl-10 pr-3 py-2.5 text-sm"
                  placeholder="Sam Specialist"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase mb-1.5">Business Name</label>
              <div className="relative">
                <FiBriefcase className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
                <input
                  type="text"
                  required
                  value={form.businessName}
                  onChange={(e) => setForm({ ...form, businessName: e.target.value })}
                  className="app-input pl-10 pr-3 py-2.5 text-sm"
                  placeholder="Apex Repairs"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase mb-1.5">Email Address</label>
              <div className="relative">
                <FiMail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="app-input pl-10 pr-3 py-2.5 text-sm"
                  placeholder="sam@apex.com"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase mb-1.5">Phone Number</label>
              <div className="relative">
                <FiPhone className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
                <input
                  type="tel"
                  required
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="app-input pl-10 pr-3 py-2.5 text-sm"
                  placeholder="9876543211"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase mb-1.5">Primary Category</label>
              <select
                required
                value={form.categoryId}
                onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
                className="app-input px-3 py-2.5 text-sm bg-slate-900 text-white"
              >
                <option value="">Select category</option>
                {categories.map((c) => (
                  <option key={c._id} value={c._id}>{c.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase mb-1.5">Hourly Rate (₹)</label>
              <div className="relative">
                <TbCurrencyRupee className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
                <input
                  type="number"
                  min="0"
                  required
                  value={form.hourlyRate}
                  onChange={(e) => setForm({ ...form, hourlyRate: e.target.value })}
                  className="app-input pl-10 pr-3 py-2.5 text-sm"
                  placeholder="450"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase mb-1.5">Operating City</label>
              <div className="relative">
                <FiMapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
                <input
                  type="text"
                  required
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                  className="app-input pl-10 pr-3 py-2.5 text-sm"
                  placeholder="Mumbai"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase mb-1.5">Password</label>
              <div className="relative">
                <FiLock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
                <input
                  type="password"
                  required
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  className="app-input pl-10 pr-3 py-2.5 text-sm"
                  placeholder="••••••••"
                />
              </div>
            </div>
          </div>

          <button type="submit" disabled={loading} className="app-button w-full py-3 mt-2 font-bold text-sm flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer !bg-emerald-600 hover:!bg-emerald-500 shadow-emerald-600/30">
            {loading ? <div className="w-5 h-5 border-2 border-white/40 border-t-white rounded-full animate-spin" /> : <>Register as Provider <FiArrowRight size={16} /></>}
          </button>
        </form>

        <div className="mt-6 pt-5 border-t border-slate-800/80 text-center text-xs text-slate-400 space-y-2">
          <p>Already have a provider account? <Link to="/login" className="app-link font-semibold">Sign in</Link></p>
          <p>Looking to hire a pro? <Link to="/register" className="app-link font-semibold">Customer Sign Up</Link></p>
        </div>
      </motion.div>
    </div>
  );
}
