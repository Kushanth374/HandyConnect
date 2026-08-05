import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import { authAPI } from '../../services/api';
import { toast } from 'react-toastify';
import { FiUser, FiMail, FiLock, FiEye, FiEyeOff, FiPhone, FiArrowRight } from 'react-icons/fi';

const perks = [
  { label: 'Verified providers', tone: 'bg-[#E8F0FE] text-[#4285F4]' },
  { label: 'Simple booking', tone: 'bg-[#E6F4EA] text-[#34A853]' },
  { label: 'Transparent reviews', tone: 'bg-[#FCE8E6] text-[#EA4335]' },
];

export default function Register() {
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '', phone: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirmPassword) return toast.error('Passwords do not match');
    setLoading(true);
    try {
      const res = await authAPI.registerCustomer({ name: form.name, email: form.email, password: form.password, phone: form.phone });
      login(res.data.token, res.data.user);
      toast.success('Account created successfully!');
      navigate('/search');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen app-shell">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-16">
        <div className="grid lg:grid-cols-[1fr_1fr] gap-8">
          <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} className="app-card p-8 lg:p-12">
            <Link to="/" className="inline-flex items-center gap-3 mb-8">
              <div className="w-11 h-11 rounded-full bg-[#4285F4] text-white flex items-center justify-center font-bold text-lg">H</div>
              <span className="text-2xl font-semibold text-[#202124]">Handy<span className="text-[#4285F4]">Connect</span></span>
            </Link>

            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#E6F4EA] text-[#34A853] text-sm font-medium mb-6">
              New customer account
            </div>

            <h1 className="text-4xl lg:text-5xl font-black text-[#202124] leading-tight mb-4">
              Create your account
            </h1>
            <p className="text-[#5F6368] text-lg leading-relaxed mb-8 max-w-xl">
              Book trusted local experts, track your requests, and manage home services from one clean dashboard.
            </p>

            <div className="flex flex-wrap gap-3 mb-8">
              {perks.map((perk) => (
                <span key={perk.label} className={`px-4 py-2 rounded-full text-sm font-medium ${perk.tone}`}>{perk.label}</span>
              ))}
            </div>

            <div className="app-card-soft p-6">
              <p className="text-sm text-[#5F6368] leading-relaxed">
                Customers use HandyConnect to find nearby professionals for plumbing, electrical work, cleaning, painting, and more — with a faster, lighter experience.
              </p>
            </div>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08 }} className="app-card p-8 lg:p-10">
            <h2 className="text-3xl font-bold text-[#202124] mb-2">Sign up</h2>
            <p className="text-[#5F6368] mb-8">Create your customer account in a few quick steps.</p>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-[#3C4043] mb-2">Full name</label>
                <div className="relative">
                  <FiUser className="absolute left-4 top-1/2 -translate-y-1/2 text-[#9AA0A6]" size={18} />
                  <input type="text" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="app-input pl-11 pr-4 py-3.5" placeholder="Your full name" />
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

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-[#3C4043] mb-2">Password</label>
                  <div className="relative">
                    <FiLock className="absolute left-4 top-1/2 -translate-y-1/2 text-[#9AA0A6]" size={18} />
                    <input type={showPassword ? 'text' : 'password'} required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="app-input pl-11 pr-12 py-3.5" placeholder="Create password" />
                    <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-[#9AA0A6] hover:text-[#5F6368]">
                      {showPassword ? <FiEyeOff size={18} /> : <FiEye size={18} />}
                    </button>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-[#3C4043] mb-2">Confirm password</label>
                  <input type={showPassword ? 'text' : 'password'} required value={form.confirmPassword} onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })} className="app-input px-4 py-3.5" placeholder="Repeat password" />
                </div>
              </div>

              <button type="submit" disabled={loading} className="app-button w-full py-3.5 font-medium text-base flex items-center justify-center gap-2 disabled:opacity-60">
                {loading ? <div className="w-5 h-5 border-2 border-white/40 border-t-white rounded-full animate-spin" /> : <>Create account <FiArrowRight size={18} /></>}
              </button>
            </form>

            <div className="mt-8 pt-6 border-t border-slate-200 text-sm text-[#5F6368] space-y-3">
              <p>Already have an account? <Link to="/login" className="app-link font-medium">Sign in</Link></p>
              <p>Want to offer services? <Link to="/register/provider" className="app-link font-medium">Register as provider</Link></p>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
