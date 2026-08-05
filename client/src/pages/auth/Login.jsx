import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import { authAPI } from '../../services/api';
import { toast } from 'react-toastify';
import { FiMail, FiLock, FiEye, FiEyeOff, FiArrowRight, FiCheckCircle } from 'react-icons/fi';

const benefits = [
  'Search verified local professionals',
  'Track every booking in one place',
  'Book faster with a simpler flow',
];

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await authAPI.login(form);
      login(res.data.token, res.data.user);
      toast.success('Welcome back!');
      const role = res.data.user.role;
      navigate(role === 'admin' ? '/admin' : role === 'provider' ? '/' : '/search');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen app-shell">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-16">
        <div className="grid lg:grid-cols-[1.05fr_0.95fr] gap-8 items-stretch">
          <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} className="app-card p-8 lg:p-12 flex flex-col justify-between">
            <div>
              <Link to="/" className="inline-flex items-center gap-3 mb-10">
                <div className="w-11 h-11 rounded-full bg-[#4285F4] text-white flex items-center justify-center font-bold text-lg">H</div>
                <span className="text-2xl font-semibold text-[#202124]">Handy<span className="text-[#4285F4]">Connect</span></span>
              </Link>

              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#E8F0FE] text-[#4285F4] text-sm font-medium mb-6">
                <div className="w-2 h-2 rounded-full bg-[#34A853]" />
                Sign in to continue
              </div>

              <h1 className="text-4xl lg:text-5xl font-black text-[#202124] leading-tight mb-4">
                Welcome back to
                <br />
                HandyConnect
              </h1>
              <p className="text-[#5F6368] text-lg leading-relaxed max-w-xl">
                Continue with a clean, fast booking experience inspired by the same style as the new homepage.
              </p>
            </div>

            <div className="grid sm:grid-cols-3 gap-4 mt-10">
              {benefits.map((item, index) => (
                <div key={item} className="app-card-soft p-4">
                  <div className="w-10 h-10 rounded-2xl mb-3 flex items-center justify-center text-white" style={{ background: ['#4285F4', '#34A853', '#FBBC05'][index] }}>
                    <FiCheckCircle size={18} />
                  </div>
                  <p className="text-sm font-medium text-[#3C4043] leading-relaxed">{item}</p>
                </div>
              ))}
            </div>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08 }} className="app-card p-8 lg:p-10 flex items-center">
            <div className="w-full max-w-md mx-auto">
              <h2 className="text-3xl font-bold text-[#202124] mb-2">Sign in</h2>
              <p className="text-[#5F6368] mb-8">Use your account to manage bookings and services.</p>

              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <label className="block text-sm font-medium text-[#3C4043] mb-2">Email address</label>
                  <div className="relative">
                    <FiMail className="absolute left-4 top-1/2 -translate-y-1/2 text-[#9AA0A6]" size={18} />
                    <input
                      type="email"
                      required
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      className="app-input pl-11 pr-4 py-3.5"
                      placeholder="name@example.com"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between items-center mb-2">
                    <label className="block text-sm font-medium text-[#3C4043]">Password</label>
                    <button type="button" className="text-sm app-link font-medium">Forgot password?</button>
                  </div>
                  <div className="relative">
                    <FiLock className="absolute left-4 top-1/2 -translate-y-1/2 text-[#9AA0A6]" size={18} />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={form.password}
                      onChange={(e) => setForm({ ...form, password: e.target.value })}
                      className="app-input pl-11 pr-12 py-3.5"
                      placeholder="••••••••"
                    />
                    <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-[#9AA0A6] hover:text-[#5F6368]">
                      {showPassword ? <FiEyeOff size={18} /> : <FiEye size={18} />}
                    </button>
                  </div>
                </div>

                <label className="flex items-center gap-2 text-sm text-[#5F6368]">
                  <input type="checkbox" className="w-4 h-4 rounded border-slate-300" />
                  Keep me signed in
                </label>

                <button type="submit" disabled={loading} className="app-button w-full py-3.5 font-medium text-base flex items-center justify-center gap-2 disabled:opacity-60">
                  {loading ? <div className="w-5 h-5 border-2 border-white/40 border-t-white rounded-full animate-spin" /> : <>Sign in <FiArrowRight size={18} /></>}
                </button>
              </form>

              <div className="mt-8 pt-6 border-t border-slate-200 text-sm text-[#5F6368] space-y-3">
                <p>Don&apos;t have an account? <Link to="/register" className="app-link font-medium">Create account</Link></p>
                <p>Want to offer services? <Link to="/register/provider" className="app-link font-medium">Join as provider</Link></p>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
