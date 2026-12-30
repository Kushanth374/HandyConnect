import { Link } from 'react-router-dom';
import { FiMail, FiPhone, FiMapPin } from 'react-icons/fi';

export default function Footer() {
  return (
    <footer className="bg-[#0B0D12] border-t border-zinc-800/80 text-white mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          <div>
            <div className="flex items-center gap-2.5 mb-5">
              <div className="w-9 h-9 bg-gradient-to-tr from-orange-600 to-amber-500 rounded-xl flex items-center justify-center shadow-lg shadow-orange-500/20">
                <span className="text-white font-black text-lg">H</span>
              </div>
              <span className="text-xl font-black text-white">Handy<span className="text-orange-400">Connect</span></span>
            </div>
            <p className="text-xs leading-relaxed text-slate-400">
              Connecting you with verified local home service professionals through a clean, on-demand digital experience.
            </p>
          </div>

          <div>
            <h4 className="text-white font-bold text-sm uppercase tracking-wider mb-5">Services</h4>
            <ul className="space-y-2.5 text-xs text-slate-400">
              {['Plumber', 'Electrician', 'Carpenter', 'Painter', 'AC Technician'].map((item) => (
                <li key={item}><Link to="/search" className="hover:text-orange-400 transition-colors">{item}</Link></li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-white font-bold text-sm uppercase tracking-wider mb-5">Quick Links</h4>
            <ul className="space-y-2.5 text-xs text-slate-400">
              <li><Link to="/search" className="hover:text-orange-400 transition-colors">Find Providers</Link></li>
              <li><Link to="/register/provider" className="hover:text-orange-400 transition-colors">Join as Provider</Link></li>
              <li><Link to="/register" className="hover:text-orange-400 transition-colors">Create Account</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-bold text-sm uppercase tracking-wider mb-5">Contact</h4>
            <ul className="space-y-3 text-xs text-slate-400">
              <li className="flex items-center gap-2"><FiMapPin size={14} className="text-orange-400 shrink-0" /> Srinivas University, Mangalore</li>
              <li className="flex items-center gap-2"><FiPhone size={14} className="text-teal-400 shrink-0" /> +91 98765 43210</li>
              <li className="flex items-center gap-2"><FiMail size={14} className="text-rose-400 shrink-0" /> support@handyconnect.in</li>
            </ul>
          </div>
        </div>

        <div className="border-t border-slate-800/80 mt-12 pt-8 text-center text-xs text-slate-500">
          © {new Date().getFullYear()} HandyConnect — MCA Project, Srinivas University. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
