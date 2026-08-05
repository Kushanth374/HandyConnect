import { Link } from 'react-router-dom';
import { FiMail, FiPhone, FiMapPin } from 'react-icons/fi';

export default function Footer() {
  return (
    <footer className="bg-white border-t border-slate-200 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          <div>
            <div className="flex items-center gap-2.5 mb-5">
              <div className="w-9 h-9 bg-[#4285F4] rounded-full flex items-center justify-center">
                <span className="text-white font-bold">H</span>
              </div>
              <span className="text-lg font-semibold text-[#202124]">Handy<span className="text-[#4285F4]">Connect</span></span>
            </div>
            <p className="text-sm leading-relaxed text-[#5F6368]">
              Connecting you with verified local home service professionals through a cleaner, faster booking experience.
            </p>
          </div>

          <div>
            <h4 className="text-[#202124] font-semibold mb-5">Services</h4>
            <ul className="space-y-2.5 text-sm">
              {['Plumber', 'Electrician', 'Carpenter', 'Painter', 'AC Technician'].map((item) => (
                <li key={item}><Link to="/search" className="text-[#5F6368] hover:text-[#4285F4] transition-colors">{item}</Link></li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-[#202124] font-semibold mb-5">Quick Links</h4>
            <ul className="space-y-2.5 text-sm">
              <li><Link to="/search" className="text-[#5F6368] hover:text-[#4285F4] transition-colors">Find Providers</Link></li>
              <li><Link to="/register/provider" className="text-[#5F6368] hover:text-[#4285F4] transition-colors">Join as Provider</Link></li>
              <li><Link to="/register" className="text-[#5F6368] hover:text-[#4285F4] transition-colors">Create Account</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-[#202124] font-semibold mb-5">Contact</h4>
            <ul className="space-y-3 text-sm text-[#5F6368]">
              <li className="flex items-center gap-2"><FiMapPin size={14} className="text-[#4285F4]" /> Srinivas University, Mangalore</li>
              <li className="flex items-center gap-2"><FiPhone size={14} className="text-[#34A853]" /> +91 98765 43210</li>
              <li className="flex items-center gap-2"><FiMail size={14} className="text-[#EA4335]" /> support@handyconnect.in</li>
            </ul>
          </div>
        </div>

        <div className="border-t border-slate-200 mt-12 pt-8 text-center text-sm text-[#5F6368]">
          © {new Date().getFullYear()} HandyConnect — MCA Project, Srinivas University.
        </div>
      </div>
    </footer>
  );
}
