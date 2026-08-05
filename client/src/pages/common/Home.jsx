import { Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { adminAPI } from '../../services/api';
import { FiSearch, FiStar, FiClock, FiArrowRight } from 'react-icons/fi';
import AnimatedSection, { fadeInUp, staggerContainer } from '../../components/common/AnimatedSection';

const categoryImages = {
  plumber: 'https://images.unsplash.com/photo-1585704032915-c3400ca199e7?w=400&h=300&fit=crop',
  electrician: 'https://images.unsplash.com/photo-1621905252507-b35492cc74b4?w=400&h=300&fit=crop',
  carpenter: 'https://images.unsplash.com/photo-1565793298595-6a879b1d9492?w=400&h=300&fit=crop',
  painter: 'https://images.unsplash.com/photo-1562259949-e8e7689d7828?w=400&h=300&fit=crop',
  'ac-technician': 'https://images.unsplash.com/photo-1631567091046-7dbe4d6b1b47?w=400&h=300&fit=crop',
  cleaner: 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=400&h=300&fit=crop',
  'pest-control': 'https://images.unsplash.com/photo-1598760616608-15cb1b9e49e7?w=400&h=300&fit=crop',
  'appliance-repair': 'https://images.unsplash.com/photo-1626806787461-102c1bfaaea1?w=400&h=300&fit=crop',
};

const quickTags = [
  { label: 'Plumbing', className: 'bg-[#E8F0FE] text-[#4285F4]' },
  { label: 'Cleaning', className: 'bg-[#E6F4EA] text-[#34A853]' },
  { label: 'Painting', className: 'bg-[#FCE8E6] text-[#EA4335]' },
  { label: 'Electrician', className: 'bg-[#FEF7E0] text-[#C58B00]' },
];

export default function Home() {
  const [categories, setCategories] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    adminAPI.getCategories().then((res) => setCategories(res.data.data)).catch(() => {});
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) window.location.href = `/search?q=${encodeURIComponent(searchQuery)}`;
  };

  return (
    <div className="overflow-hidden bg-white">
      <section className="relative min-h-[86vh] flex items-center justify-center">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(66,133,244,0.10),transparent_28%),linear-gradient(180deg,#ffffff,#f8f9fa)]" />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 w-full text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="max-w-4xl mx-auto"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.15 }}
              className="inline-flex items-center gap-2 bg-white border border-slate-200 shadow-sm text-[#5F6368] px-4 py-1.5 rounded-full text-sm font-medium mb-8"
            >
              <div className="w-2 h-2 bg-[#34A853] rounded-full animate-pulse" />
              Trusted local home services
            </motion.div>

            <h1 className="text-5xl md:text-7xl font-black tracking-tight text-[#202124] leading-tight mb-6">
              Find reliable
              <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#4285F4] via-[#EA4335] to-[#FBBC05]">
                home experts
              </span>
            </h1>

            <p className="text-lg text-[#5F6368] mb-10 leading-relaxed max-w-2xl mx-auto">
              Search verified professionals for plumbing, cleaning, repairs, and more. Fast booking, simple flow, and a clean experience.
            </p>

            <form onSubmit={handleSearch} className="relative max-w-3xl mx-auto">
              <div className="flex bg-white border border-slate-200 rounded-full overflow-hidden shadow-lg shadow-slate-200/70 focus-within:border-[#4285F4] transition-colors">
                <input
                  type="text"
                  placeholder="What service do you need?"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="flex-1 px-7 py-5 text-[#202124] text-lg outline-none placeholder-[#9AA0A6] bg-transparent"
                />
                <button
                  type="submit"
                  className="bg-[#4285F4] hover:bg-[#3367D6] px-8 flex items-center gap-2 text-white font-medium transition-all m-1.5 rounded-full"
                >
                  <FiSearch size={20} />
                  <span className="hidden sm:inline">Search</span>
                </button>
              </div>
            </form>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              {quickTags.map((tag) => (
                <span key={tag.label} className={`px-4 py-2 rounded-full text-sm font-medium ${tag.className}`}>
                  {tag.label}
                </span>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
        <AnimatedSection className="text-center mb-16">
          <h2 className="text-4xl font-bold text-[#202124] mb-4">Browse by category</h2>
          <p className="text-[#5F6368] max-w-md mx-auto">Choose from a wide range of verified home services.</p>
        </AnimatedSection>

        <motion.div variants={staggerContainer} initial="hidden" whileInView="visible" viewport={{ once: true }} className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {categories.map((cat) => (
            <motion.div key={cat._id} variants={fadeInUp}>
              <Link
                to={`/search?category=${cat._id}`}
                className="group relative block h-56 rounded-3xl overflow-hidden border border-slate-200 hover:border-[#4285F4]/30 transition-all duration-300 shadow-sm hover:shadow-md"
              >
                <img
                  src={categoryImages[cat.slug] || 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=400&h=300&fit=crop'}
                  alt={cat.name}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110 opacity-85 group-hover:opacity-100"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-5 text-white">
                  <h3 className="text-xl font-bold mb-1">{cat.name}</h3>
                  <p className="text-sm text-slate-200 opacity-0 group-hover:opacity-100 transition-opacity duration-300">{cat.description}</p>
                </div>
              </Link>
            </motion.div>
          ))}
        </motion.div>
      </section>

      <section className="py-24 bg-[#F8F9FA]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <AnimatedSection className="text-center mb-16">
            <h2 className="text-4xl font-bold text-[#202124] mb-4">How it works</h2>
            <p className="text-[#5F6368]">Three simple steps to get your job done.</p>
          </AnimatedSection>

          <div className="grid md:grid-cols-3 gap-8 relative">
            {[
              { icon: <FiSearch size={32} />, title: 'Search & Compare', desc: 'Browse verified professionals by category, location, and rating.', color: 'bg-[#E8F0FE] text-[#4285F4] border-[#D2E3FC]', step: '#4285F4' },
              { icon: <FiClock size={32} />, title: 'Book Instantly', desc: 'Choose your preferred date, time, and describe your need.', color: 'bg-[#FEF7E0] text-[#C58B00] border-[#FDE293]', step: '#FBBC05' },
              { icon: <FiStar size={32} />, title: 'Rate & Review', desc: 'Share your experience to help others find the best.', color: 'bg-[#E6F4EA] text-[#34A853] border-[#CEEAD6]', step: '#34A853' },
            ].map((step, i) => (
              <AnimatedSection key={i} className="relative z-10">
                <motion.div
                  whileHover={{ y: -8, borderColor: 'rgba(66, 133, 244, 0.25)' }}
                  className="bg-white border border-slate-200 rounded-3xl p-10 text-center transition-all duration-300 h-full shadow-sm"
                >
                  <div className={`w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-6 border ${step.color}`}>{step.icon}</div>
                  <div className="text-xs font-bold mb-3 tracking-widest" style={{ color: step.step }}>STEP {i + 1}</div>
                  <h3 className="text-xl font-bold text-[#202124] mb-3">{step.title}</h3>
                  <p className="text-[#5F6368] leading-relaxed">{step.desc}</p>
                </motion.div>
              </AnimatedSection>
            ))}
          </div>
        </div>
      </section>

      <section className="relative h-[460px] flex items-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img src="https://images.unsplash.com/photo-1558618666-fcd25c85f82e?w=1920&h=600&fit=crop" alt="Join us" className="w-full h-full object-cover opacity-20" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#4285F4]/92 via-[#34A853]/85 to-[#FBBC05]/80" />
        </div>
        <AnimatedSection className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
          <div className="max-w-2xl">
            <h2 className="text-4xl font-extrabold text-white mb-4 leading-tight">Are you a skilled service professional?</h2>
            <p className="text-white/90 text-lg mb-8 leading-relaxed">Join HandyConnect, get verified, and grow your business with a cleaner, simpler customer experience.</p>
            <motion.div whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}>
              <Link to="/register/provider" className="inline-flex items-center gap-3 bg-white text-[#202124] px-8 py-4 rounded-full font-medium text-lg hover:bg-slate-100 transition-colors shadow-xl shadow-black/10">
                Register as Provider <FiArrowRight size={20} />
              </Link>
            </motion.div>
          </div>
        </AnimatedSection>
      </section>
    </div>
  );
}
