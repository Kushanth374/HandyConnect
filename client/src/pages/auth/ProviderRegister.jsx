import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import { authAPI, adminAPI } from '../../services/api';
import { toast } from 'react-toastify';
import { FiUser, FiMail, FiLock, FiPhone, FiBriefcase, FiMapPin, FiAward, FiArrowRight } from 'react-icons/fi';
import { TbCurrencyRupee } from 'react-icons/tb';

const providerHighlights = [
  { label: 'Direct bookings', tone: 'bg-[#E8F0FE] text-[#4285F4]' },
  { label: 'Cleaner dashboard', tone: 'bg-[#E6F4EA] text-[#34A853]' },
  { label: 'Trusted network', tone: 'bg-[#FEF7E0] text-[#C58B00]' },
];

export default function ProviderRegister() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    businessName: '',
    categoryId: '',
    experience: '',
    hourlyRate: '',
    city: 'Mangalore',
    area: '',
    skills: '',
    description: '',
  });

  useEffect(() => {
    adminAPI.getCategories().then((res) => setCategories(res.data.data)).catch(() => {});
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = {
        name: form.name,
        email: form.email,
        password: form.password,
        phone: form.phone,
        businessName: form.businessName,
        serviceCategories: form.categoryId ? [form.categoryId] : [],
        experience: Number(form.experience) || 0,
        hourlyRate: Number(form.hourlyRate) || 0,
        city: form.city,
        area: form.area,
        skills: form.skills.split(',').map((item) => item.trim()).filter(Boolean),
        description: form.description,
      };

      const res = await authAPI.registerProvider(payload);
      login(res.data.token, res.data.user);
      toast.success('Welcome to HandyConnect!');
      navigate('/');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Provider registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen app-shell">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-16">
        <div className="grid lg:grid-cols-[1fr_1.1fr] gap-8">
          <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} className="app-card p-8 lg:p-12">
            <Link to="/" className="inline-flex items-center gap-3 mb-8">
              <div className="w-11 h-11 rounded-full bg-[#4285F4] text-white flex items-center justify-center font-bold text-lg">H</div>
              <span className="text-2xl font-semibold text-[#202124]">Handy<span className="text-[#4285F4]">Connect</span></span>
            </Link>

            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#FCE8E6] text-[#EA4335] text-sm font-medium mb-6">
              Join as provider
            </div>

            <h1 className="text-4xl lg:text-5xl font-black text-[#202124] leading-tight mb-4">
              Grow with more
              <br />
              local bookings
            </h1>
            <p className="text-[#5F6368] text-lg leading-relaxed mb-8 max-w-xl">
              Build your profile, set your pricing, and start receiving service requests from nearby customers with the same clean experience as the homepage.
            </p>

            <div className="flex flex-wrap gap-3 mb-8">
              {providerHighlights.map((item) => (
                <span key={item.label} className={`px-4 py-2 rounded-full text-sm font-medium ${item.tone}`}>{item.label}</span>
              ))}
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div className="app-card-soft p-5">
                <h3 className="text-sm font-semibold text-[#202124] mb-2">Set your category</h3>
                <p className="text-sm text-[#5F6368]">Choose your trade and make it easy for customers to find you.</p>
              </div>
              <div className="app-card-soft p-5">
                <h3 className="text-sm font-semibold text-[#202124] mb-2">Control your rate</h3>
                <p className="text-sm text-[#5F6368]">Set pricing, experience, and location details from day one.</p>
              </div>
            </div>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08 }} className="app-card p-8 lg:p-10">
            <h2 className="text-3xl font-bold text-[#202124] mb-2">Provider sign up</h2>
            <p className="text-[#5F6368] mb-8">Create your professional profile and start receiving bookings.</p>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-[#3C4043] mb-2">Full name</label>
                  <div className="relative">
                    <FiUser className="absolute left-4 top-1/2 -translate-y-1/2 text-[#9AA0A6]" size={18} />
                    <input type="text" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="app-input pl-11 pr-4 py-3.5" placeholder="Your full name" />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#3C4043] mb-2">Business name</label>
                  <div className="relative">
                    <FiBriefcase className="absolute left-4 top-1/2 -translate-y-1/2 text-[#9AA0A6]" size={18} />
                    <input type="text" required value={form.businessName} onChange={(e) => setForm({ ...form, businessName: e.target.value })} className="app-input pl-11 pr-4 py-3.5" placeholder="Apex Services" />
                  </div>
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-[#3C4043] mb-2">Email</label>
                  <div className="relative">
                    <FiMail className="absolute left-4 top-1/2 -translate-y-1/2 text-[#9AA0A6]" size={18} />
                    <input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="app-input pl-11 pr-4 py-3.5" placeholder="name@example.com" />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#3C4043] mb-2">Phone</label>
                  <div className="relative">
                    <FiPhone className="absolute left-4 top-1/2 -translate-y-1/2 text-[#9AA0A6]" size={18} />
                    <input type="tel" required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="app-input pl-11 pr-4 py-3.5" placeholder="9876543210" />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-[#3C4043] mb-2">Password</label>
                <div className="relative">
                  <FiLock className="absolute left-4 top-1/2 -translate-y-1/2 text-[#9AA0A6]" size={18} />
                  <input type="password" required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="app-input pl-11 pr-4 py-3.5" placeholder="Create password" />
                </div>
              </div>

              <div className="grid sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-[#3C4043] mb-2">Category</label>
                  <select value={form.categoryId} onChange={(e) => setForm({ ...form, categoryId: e.target.value })} required className="app-input px-4 py-3.5">
                    <option value="">Select category</option>
                    {categories.map((item) => (
                      <option key={item._id} value={item._id}>{item.icon} {item.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#3C4043] mb-2">Experience</label>
                  <div className="relative">
                    <FiAward className="absolute left-4 top-1/2 -translate-y-1/2 text-[#9AA0A6]" size={18} />
                    <input type="number" min="0" required value={form.experience} onChange={(e) => setForm({ ...form, experience: e.target.value })} className="app-input pl-11 pr-4 py-3.5" placeholder="5" />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#3C4043] mb-2">Hourly Rate (₹ / hr)</label>
                  <div className="relative">
                    <TbCurrencyRupee className="absolute left-4 top-1/2 -translate-y-1/2 text-[#9AA0A6]" size={18} />
                    <input type="number" min="0" required value={form.hourlyRate} onChange={(e) => setForm({ ...form, hourlyRate: e.target.value })} className="app-input pl-11 pr-4 py-3.5" placeholder="400" />
                  </div>
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-[#3C4043] mb-2">City</label>
                  <input type="text" required value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} className="app-input px-4 py-3.5" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#3C4043] mb-2">Area</label>
                  <div className="relative">
                    <FiMapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-[#9AA0A6]" size={18} />
                    <input type="text" required value={form.area} onChange={(e) => setForm({ ...form, area: e.target.value })} className="app-input pl-11 pr-4 py-3.5" placeholder="Your service area" />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-[#3C4043] mb-2">Skills</label>
                <input type="text" value={form.skills} onChange={(e) => setForm({ ...form, skills: e.target.value })} className="app-input px-4 py-3.5" placeholder="Wiring, installations, repair" />
              </div>

              <div>
                <label className="block text-sm font-medium text-[#3C4043] mb-2">Description</label>
                <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={4} className="app-input px-4 py-3.5 resize-none" placeholder="Tell customers about your experience and services." />
              </div>

              <button type="submit" disabled={loading} className="app-button w-full py-3.5 font-medium text-base flex items-center justify-center gap-2 disabled:opacity-60">
                {loading ? <div className="w-5 h-5 border-2 border-white/40 border-t-white rounded-full animate-spin" /> : <>Create provider account <FiArrowRight size={18} /></>}
              </button>
            </form>

            <div className="mt-8 pt-6 border-t border-slate-200 text-sm text-[#5F6368] space-y-3">
              <p>Already have an account? <Link to="/login" className="app-link font-medium">Sign in</Link></p>
              <p>Looking for services instead? <Link to="/register" className="app-link font-medium">Create customer account</Link></p>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
