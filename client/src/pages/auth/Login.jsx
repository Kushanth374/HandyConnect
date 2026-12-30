import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import { authAPI } from '../../services/api';
import { toast } from 'react-toastify';
import { FiMail, FiLock, FiEye, FiEyeOff, FiArrowRight, FiUser, FiBriefcase, FiShield } from 'react-icons/fi';

const DEMO_ACCOUNTS = [
  {
    label: 'Demo Customer',
    email: 'customer@handyconnect.in',
    password: 'customer123',
    icon: FiUser,
    className:
      'border-orange-500/40 text-orange-400 hover:bg-orange-500/15 hover:border-orange-400',
  },
  {
    label: 'Demo Provider',
    email: 'provider@handyconnect.in',
    password: 'provider123',
    icon: FiBriefcase,
    className:
      'border-teal-500/40 text-teal-400 hover:bg-teal-500/15 hover:border-teal-400',
  },
  {
    label: 'Demo Admin',
    email: 'admin@handyconnect.in',
    password: 'admin123',
    icon: FiShield,
    className:
      'col-span-2 border-amber-500/40 text-amber-400 hover:bg-amber-500/15 hover:border-amber-400',
  },
];

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const performLogin = async (credentials) => {
    setLoading(true);
    try {
      const res = await authAPI.login(credentials);
      const user = res.data.user;

      login(res.data.token, user);
      toast.success(`Welcome back, ${user.name}!`);
      if (user.role === 'admin') navigate('/admin');
      else if (user.role === 'provider') navigate('/provider/dashboard');
      else navigate('/customer/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid email or password');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    await performLogin(form);
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center py-12 px-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        className="app-card w-full max-w-sm p-7 sm:p-8"
      >
        <div className="text-center mb-7">
          <Link to="/" className="inline-flex items-center gap-2 mb-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-orange-600 to-amber-500 text-white flex items-center justify-center font-black text-base shadow-md shadow-orange-500/25">
              H
            </div>
            <span className="text-xl font-black text-white">
              Handy<span className="text-orange-400">Connect</span>
            </span>
          </Link>
          <h1 className="text-2xl font-bold text-white">Sign In</h1>
          <p className="text-xs text-zinc-400 mt-1">Enter your email and password to continue</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-zinc-300 mb-1.5">Email</label>
            <div className="relative">
              <FiMail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400" size={16} />
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="app-input pl-10 pr-4 py-2.5 text-sm"
                placeholder="you@example.com"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-300 mb-1.5">Password</label>
            <div className="relative">
              <FiLock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400" size={16} />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                className="app-input pl-10 pr-10 py-2.5 text-sm"
                placeholder="••••••••"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-200 cursor-pointer"
                aria-label="Toggle password visibility"
              >
                {showPassword ? <FiEyeOff size={16} /> : <FiEye size={16} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="app-button w-full py-2.5 mt-2 text-sm flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
          >
            {loading ? (
              <div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
            ) : (
              <>
                Sign In <FiArrowRight size={15} />
              </>
            )}
          </button>
        </form>

        {/* Quick One-Click Demo Logins */}
        <div className="mt-5 pt-5 border-t border-zinc-800/80">
          <p className="text-[11px] font-bold uppercase tracking-wider text-zinc-500 text-center mb-2.5">
            Quick Demo Login
          </p>
          <div className="grid grid-cols-2 gap-2.5">
            {DEMO_ACCOUNTS.map((demo) => {
              const Icon = demo.icon;
              return (
                <button
                  key={demo.label}
                  type="button"
                  disabled={loading}
                  onClick={() => performLogin({ email: demo.email, password: demo.password })}
                  className={`py-2 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition-all disabled:opacity-50 cursor-pointer ${demo.className}`}
                >
                  <Icon size={14} />
                  <span>{demo.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-5 pt-4 border-t border-zinc-800/80 text-center text-xs text-zinc-400 space-y-2">
          <p>
            New here?{' '}
            <Link to="/register" className="app-link font-semibold">
              Create an account
            </Link>
          </p>
          <p>
            Service provider?{' '}
            <Link to="/register/provider" className="app-link font-semibold">
              Join as Provider
            </Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
}
