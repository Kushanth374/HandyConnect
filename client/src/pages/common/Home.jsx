import { Link, useNavigate } from 'react-router-dom';
import { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence, useScroll, useSpring, useTransform } from 'framer-motion';
import { adminAPI } from '../../services/api';
import {
  FiSearch, FiClock, FiShield, FiArrowRight, FiBriefcase, FiDollarSign,
  FiUser, FiZap, FiCheck, FiStar, FiFileText, FiActivity, FiArrowUp,
  FiMapPin, FiMessageSquare, FiCheckCircle, FiTrendingUp, FiAward
} from 'react-icons/fi';
import AnimatedSection, {
  fadeInUp,
  perspective3D,
  scaleUpGlow,
  slideInLeft,
  slideInRight,
  staggerContainer,
} from '../../components/common/AnimatedSection';
import {
  AnimatedCounter,
  MagneticWrap,
  SpotlightCard,
  Tilt3D,
} from '../../components/common/MotionPrimitives';

const categoryImages = {
  plumber: 'https://images.unsplash.com/photo-1585704032915-c3400ca199e7?w=500&h=380&fit=crop',
  electrician: 'https://images.unsplash.com/photo-1621905252507-b35492cc74b4?w=500&h=380&fit=crop',
  carpenter: 'https://images.unsplash.com/photo-1565793298595-6a879b1d9492?w=500&h=380&fit=crop',
  painter: 'https://images.unsplash.com/photo-1562259949-e8e7689d7828?w=500&h=380&fit=crop',
  'ac-technician': 'https://images.unsplash.com/photo-1631567091046-7dbe4d6b1b47?w=500&h=380&fit=crop',
  cleaner: 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=500&h=380&fit=crop',
  'pest-control': 'https://images.unsplash.com/photo-1598760616608-15cb1b9e49e7?w=500&h=380&fit=crop',
  'appliance-repair': 'https://images.unsplash.com/photo-1626806787461-102c1bfaaea1?w=500&h=380&fit=crop',
};

const defaultImage = 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=500&h=380&fit=crop';

const liveActivityList = [
  { icon: '🔧', text: 'Suresh K. accepted Plumbing Leak Repair', location: 'Kodialbail', time: '2m ago' },
  { icon: '⚡', text: 'Anil V. completed Switchboard Wiring', location: 'Hampankatta', time: '5m ago' },
  { icon: '❄️', text: 'AC Servicing & Gas Refill booked', location: 'Kadri', time: '7m ago' },
  { icon: '🎨', text: 'Full House Paint Inspection requested', location: 'Indiranagar', time: '12m ago' },
];

const quickSearchTags = ['Plumber', 'Electrician', 'AC Repair', 'Carpenter', 'Deep Cleaning'];

const marqueeRowOne = [
  '🔧 Emergency Plumbing',
  '⚡ Certified Electricians',
  '❄️ AC Servicing & Gas',
  '🪚 Custom Carpentry',
  '🎨 Interior Painting',
  '🧹 Deep Home Cleaning',
  '🛡️ Verified Background Checks',
  '📄 Instant PDF Tax Invoices',
];

const marqueeRowTwo = [
  '⏱️ Under 30-Min Dispatch',
  '💬 Real-Time Pro Chat',
  '💎 Transparent Hourly Rates',
  '📍 Live Area Matching',
  '⭐ 4.9 Average Rating',
  '🔒 Zero Hidden Commissions',
  '🛠️ Appliance Diagnostics',
  '🪲 Eco Pest Control',
];

const customerSteps = [
  {
    step: '01',
    icon: FiSearch,
    title: 'Search Verified Pros',
    desc: 'Browse rated local specialists by skill, area, hourly rate, and verified customer reviews across your city.',
    accent: 'orange',
    spotlight: 'rgba(249, 115, 22, 0.18)',
  },
  {
    step: '02',
    icon: FiClock,
    title: 'Book Desired Time Slot',
    desc: 'Schedule service appointments at your convenience with live status tracking and direct encrypted chat.',
    accent: 'amber',
    spotlight: 'rgba(251, 191, 36, 0.16)',
  },
  {
    step: '03',
    icon: FiShield,
    title: 'Pay & Get PDF Receipt',
    desc: 'Pay securely upon completion and download itemized PDF tax invoices with full labor & parts transparency.',
    accent: 'teal',
    spotlight: 'rgba(20, 184, 166, 0.18)',
  },
];

const providerSteps = [
  {
    step: '01',
    icon: FiBriefcase,
    title: 'Simple Profile Setup',
    desc: 'Create your professional profile in under 1 minute with your business name, primary trade, and hourly rate.',
    accent: 'teal',
    spotlight: 'rgba(20, 184, 166, 0.18)',
  },
  {
    step: '02',
    icon: FiZap,
    title: 'Accept Local Job Requests',
    desc: 'Receive incoming booking notifications from nearby customers, chat directly, and accept jobs seamlessly.',
    accent: 'orange',
    spotlight: 'rgba(249, 115, 22, 0.18)',
  },
  {
    step: '03',
    icon: FiDollarSign,
    title: 'Itemized Billing & Earnings',
    desc: 'Set itemized labor and materials costs upon job completion, issue PDF bills, and track daily earnings.',
    accent: 'amber',
    spotlight: 'rgba(251, 191, 36, 0.18)',
  },
];

const accentClasses = {
  orange: 'bg-orange-500/10 text-orange-400 border-orange-500/25 shadow-orange-500/10',
  amber: 'bg-amber-500/10 text-amber-400 border-amber-500/25 shadow-amber-500/10',
  teal: 'bg-teal-500/10 text-teal-400 border-teal-500/25 shadow-teal-500/10',
};

const heroWords = ['Connect', 'with', 'verified', 'experts.'];

export default function Home() {
  const [categories, setCategories] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('customer');
  const [tickerIndex, setTickerIndex] = useState(0);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [scrolledHero, setScrolledHero] = useState(false);
  const heroRef = useRef(null);
  const navigate = useNavigate();

  const { scrollYProgress, scrollY } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 28, restDelta: 0.001 });
  const heroScale = useTransform(scrollY, [0, 520], [1, 0.95]);
  const heroOpacity = useTransform(scrollY, [0, 460], [1, 0.45]);
  const heroY = useTransform(scrollY, [0, 520], [0, 45]);

  useEffect(() => {
    adminAPI.getCategories().then((res) => setCategories(res.data.data || [])).catch(() => {});

    const interval = setInterval(() => {
      setTickerIndex((prev) => (prev + 1) % liveActivityList.length);
    }, 4000);

    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 400);
      setScrolledHero(window.scrollY > 120);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      clearInterval(interval);
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
    } else {
      navigate('/search');
    }
  };

  const scrollToTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });
  const scrollToExplore = () => window.scrollTo({ top: window.innerHeight * 0.88, behavior: 'smooth' });

  const activeActivity = liveActivityList[tickerIndex];
  const activeSteps = activeTab === 'customer' ? customerSteps : providerSteps;

  return (
    <div className="relative overflow-hidden bg-transparent text-white">
      {/* TOP SCROLL PROGRESS LASER BAR */}
      <motion.div
        style={{ scaleX }}
        className="fixed top-0 left-0 right-0 h-[3px] z-50 origin-left bg-gradient-to-r from-orange-500 via-amber-400 to-teal-400 shadow-[0_0_12px_rgba(249,115,22,0.8)]"
      />

      {/* AMBIENT AURORA MORPHING ORBS & ARCHITECTURAL GRID */}
      <div className="fixed inset-0 bg-cyber-grid opacity-30 pointer-events-none z-0" />
      <div className="absolute -top-20 left-1/5 w-[34rem] h-[34rem] bg-orange-500/18 blur-[145px] pointer-events-none animate-aurora" />
      <div className="absolute top-1/4 -right-20 w-[32rem] h-[32rem] bg-teal-500/15 blur-[150px] pointer-events-none animate-aurora" />
      <div className="absolute bottom-1/4 left-10 w-96 h-96 bg-amber-500/10 blur-[130px] pointer-events-none animate-aurora" />

      {/* ============================================================
          HERO SECTION — CRAFT & TRUST INTERACTIVE STAGE
         ============================================================ */}
      <section ref={heroRef} className="relative min-h-[92vh] flex items-center pt-10 pb-24 z-10">
        <motion.div
          style={{ scale: heroScale, opacity: heroOpacity, y: heroY }}
          className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full"
        >
          <div className="grid lg:grid-cols-12 gap-12 lg:gap-8 items-center">
            {/* LEFT COLUMN: KINETIC TYPOGRAPHY + COMMAND SEARCH */}
            <div className="lg:col-span-7 text-center lg:text-left">
              {/* Live Activity Ticker Pill */}
              <motion.div
                initial={{ opacity: 0, y: -16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                className="inline-flex items-center gap-2.5 bg-zinc-900/90 border border-orange-500/30 backdrop-blur-xl px-4 py-2 rounded-full text-xs text-zinc-300 shadow-2xl shadow-orange-500/10 mb-7 max-w-full"
              >
                <span className="relative flex h-2.5 w-2.5 shrink-0">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-teal-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-teal-400" />
                </span>
                <FiActivity className="text-teal-400 text-sm shrink-0 hidden sm:inline" />
                <span className="text-zinc-400 font-semibold shrink-0">Live:</span>
                <AnimatePresence mode="wait">
                  <motion.span
                    key={tickerIndex}
                    initial={{ opacity: 0, y: 10, filter: 'blur(4px)' }}
                    animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                    exit={{ opacity: 0, y: -10, filter: 'blur(4px)' }}
                    transition={{ duration: 0.35 }}
                    className="font-medium text-white flex items-center gap-1.5 truncate"
                  >
                    <span>{activeActivity.icon}</span>
                    <span className="truncate">{activeActivity.text}</span>
                    <span className="text-orange-400 font-semibold shrink-0 hidden sm:inline">
                      • {activeActivity.location}
                    </span>
                  </motion.span>
                </AnimatePresence>
              </motion.div>

              {/* Staggered Kinetic Headline */}
              <h1 className="text-4xl sm:text-6xl xl:text-[4.25rem] font-black tracking-tight text-white leading-[1.06] mb-6 font-display">
                <span className="flex flex-wrap justify-center lg:justify-start gap-x-3.5">
                  {heroWords.map((word, idx) => (
                    <motion.span
                      key={word}
                      initial={{ opacity: 0, y: 28, rotateX: 35 }}
                      animate={{ opacity: 1, y: 0, rotateX: 0 }}
                      transition={{
                        duration: 0.65,
                        delay: 0.1 + idx * 0.08,
                        ease: [0.16, 1, 0.3, 1],
                      }}
                      className="inline-block"
                    >
                      {word}
                    </motion.span>
                  ))}
                </span>

                <motion.span
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.75, delay: 0.45, ease: [0.16, 1, 0.3, 1] }}
                  className="relative inline-block mt-1 text-transparent bg-clip-text bg-gradient-to-r from-orange-400 via-amber-300 to-teal-400 shimmer-text"
                >
                  Or grow your trade business.
                  <svg
                    viewBox="0 0 420 18"
                    fill="none"
                    className="w-full h-3.5 mt-1 overflow-visible"
                    preserveAspectRatio="none"
                  >
                    <motion.path
                      d="M4 12 C 110 3, 280 3, 416 11"
                      stroke="url(#heroUnderline)"
                      strokeWidth="4"
                      strokeLinecap="round"
                      initial={{ pathLength: 0, opacity: 0 }}
                      animate={{ pathLength: 1, opacity: 1 }}
                      transition={{ duration: 1.1, delay: 0.75, ease: [0.16, 1, 0.3, 1] }}
                    />
                    <defs>
                      <linearGradient id="heroUnderline" x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="#F97316" />
                        <stop offset="50%" stopColor="#FBBF24" />
                        <stop offset="100%" stopColor="#14B8A6" />
                      </linearGradient>
                    </defs>
                  </svg>
                </motion.span>
              </h1>

              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.55 }}
                className="text-base sm:text-lg text-zinc-300 mb-8 leading-relaxed max-w-2xl mx-auto lg:mx-0"
              >
                Book background-checked local plumbers, electricians, and technicians in seconds—with upfront pricing, live tracking, and instant PDF receipts.
              </motion.p>

              {/* Glassmorphic Command Search Bar */}
              <motion.form
                onSubmit={handleSearch}
                initial={{ opacity: 0, y: 22 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.65 }}
                className="relative max-w-2xl mx-auto lg:mx-0 mb-5"
              >
                <div className="relative flex bg-zinc-900/90 border border-zinc-700/80 rounded-full overflow-hidden shadow-2xl shadow-orange-500/10 focus-within:border-orange-400 focus-within:ring-2 focus-within:ring-orange-500/30 transition-all p-1.5 backdrop-blur-xl">
                  <div className="hidden sm:flex items-center pl-4 text-zinc-400">
                    <FiSearch size={18} />
                  </div>
                  <input
                    type="text"
                    placeholder="Try 'Electrician', 'AC Servicing', 'Plumber'..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="flex-1 px-4 sm:px-3 py-3 text-white text-sm sm:text-base outline-none placeholder-zinc-400 bg-transparent"
                  />
                  <MagneticWrap strength={0.18}>
                    <motion.button
                      whileHover={{ scale: 1.03 }}
                      whileTap={{ scale: 0.96 }}
                      type="submit"
                      className="bg-gradient-to-r from-orange-600 via-orange-500 to-amber-500 hover:brightness-110 px-6 sm:px-7 py-3 flex items-center gap-2 text-white font-bold rounded-full transition-all shadow-lg shadow-orange-600/30 cursor-pointer text-sm"
                    >
                      <span>Find Pros</span>
                      <FiArrowRight size={16} />
                    </motion.button>
                  </MagneticWrap>
                </div>
              </motion.form>

              {/* Quick Filter Chips */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.7, delay: 0.75 }}
                className="flex flex-wrap items-center justify-center lg:justify-start gap-2 mb-8"
              >
                <span className="text-[11px] uppercase tracking-wider font-bold text-zinc-500 mr-1">Popular:</span>
                {quickSearchTags.map((tag) => (
                  <motion.button
                    key={tag}
                    type="button"
                    whileHover={{ y: -2, scale: 1.04 }}
                    whileTap={{ scale: 0.96 }}
                    onClick={() => navigate(`/search?q=${encodeURIComponent(tag)}`)}
                    className="px-3 py-1 rounded-full bg-zinc-900/80 border border-zinc-700/70 hover:border-orange-400/60 text-xs font-medium text-zinc-300 hover:text-orange-300 transition-colors cursor-pointer"
                  >
                    {tag}
                  </motion.button>
                ))}
              </motion.div>

              {/* Dual Persona CTA Buttons */}
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.85 }}
                className="flex flex-wrap items-center justify-center lg:justify-start gap-4"
              >
                <MagneticWrap strength={0.2}>
                  <Link
                    to="/search"
                    className="px-6 py-3 rounded-full bg-orange-500/15 border border-orange-400/40 text-orange-200 hover:bg-orange-600 hover:text-white text-sm font-bold transition-all flex items-center gap-2 shadow-lg shadow-orange-500/15 cursor-pointer"
                  >
                    <FiUser size={16} /> I Need a Service
                  </Link>
                </MagneticWrap>
                <MagneticWrap strength={0.2}>
                  <Link
                    to="/register/provider"
                    className="px-6 py-3 rounded-full bg-teal-500/15 border border-teal-400/40 text-teal-200 hover:bg-teal-600 hover:text-white text-sm font-bold transition-all flex items-center gap-2 shadow-lg shadow-teal-500/15 cursor-pointer"
                  >
                    <FiBriefcase size={16} /> Become a Provider
                  </Link>
                </MagneticWrap>
              </motion.div>
            </div>

            {/* RIGHT COLUMN: INTERACTIVE 3D BENTO SHOWCASE */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 30 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.9, delay: 0.35, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-5 relative"
            >
              <Tilt3D maxTilt={10} className="relative mx-auto max-w-md">
                {/* Glow Backdrop */}
                <div className="absolute -inset-4 rounded-[2.5rem] bg-gradient-to-tr from-orange-500/25 via-amber-500/15 to-teal-500/25 blur-2xl opacity-75 pointer-events-none" />

                {/* Main Live Booking UI Card */}
                <div className="relative rounded-3xl bg-zinc-900/90 border border-zinc-700/80 backdrop-blur-2xl p-6 shadow-2xl">
                  <div className="flex items-center justify-between mb-5">
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-orange-600 to-amber-400 flex items-center justify-center font-black text-white shadow-lg shadow-orange-500/30">
                        H
                      </div>
                      <div>
                        <p className="text-xs font-bold text-white">Live Dispatch</p>
                        <p className="text-[11px] text-zinc-400">Booking #HC-4092</p>
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-teal-500/15 border border-teal-500/30 text-[11px] font-bold text-teal-300">
                      <span className="w-1.5 h-1.5 rounded-full bg-teal-400 animate-pulse" />
                      En Route
                    </span>
                  </div>

                  {/* Assigned Pro Row */}
                  <div className="flex items-center justify-between p-3.5 rounded-2xl bg-zinc-950/85 border border-zinc-800 mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-orange-500 to-amber-600 flex items-center justify-center text-lg font-bold text-white shadow-md">
                        RM
                      </div>
                      <div>
                        <p className="text-sm font-bold text-white flex items-center gap-1.5">
                          Rajesh M.
                          <FiCheckCircle className="text-teal-400" size={13} />
                        </p>
                        <p className="text-xs text-zinc-400">Master Electrician • 4.96 ★</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-extrabold text-orange-400">₹450/hr</p>
                      <p className="text-[10px] text-zinc-500">Upfront Rate</p>
                    </div>
                  </div>

                  {/* Animated Arrival Progress Bar */}
                  <div className="mb-5">
                    <div className="flex justify-between text-xs mb-1.5">
                      <span className="text-zinc-400 flex items-center gap-1">
                        <FiMapPin className="text-orange-400" size={12} /> 1.4 km away
                      </span>
                      <span className="font-bold text-white">ETA 12 mins</span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-zinc-800 overflow-hidden">
                      <motion.div
                        initial={{ width: '25%' }}
                        animate={{ width: ['30%', '82%', '68%', '82%'] }}
                        transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
                        className="h-full rounded-full bg-gradient-to-r from-orange-500 via-amber-400 to-teal-400"
                      />
                    </div>
                  </div>

                  {/* Mini Feature Row */}
                  <div className="grid grid-cols-2 gap-3">
                    <div className="p-3 rounded-2xl bg-zinc-950/75 border border-zinc-800/90">
                      <p className="text-[11px] text-zinc-400 mb-0.5">Verified Jobs</p>
                      <p className="text-lg font-black text-white font-display">142+</p>
                    </div>
                    <div className="p-3 rounded-2xl bg-zinc-950/75 border border-zinc-800/90">
                      <p className="text-[11px] text-zinc-400 mb-0.5">Tax Receipt</p>
                      <p className="text-sm font-bold text-teal-400 flex items-center gap-1 mt-1">
                        <FiFileText size={14} /> Auto-PDF
                      </p>
                    </div>
                  </div>
                </div>

                {/* Floating Top-Right Badge */}
                <motion.div
                  animate={{ y: [0, -10, 0], rotate: [0, 1.5, 0] }}
                  transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
                  className="hidden sm:flex absolute -top-5 -right-5 items-center gap-2 px-3.5 py-2 rounded-2xl bg-zinc-900/95 border border-amber-400/40 backdrop-blur-xl shadow-xl shadow-amber-500/20 text-xs font-bold text-amber-300"
                >
                  <FiAward className="text-amber-400" size={15} />
                  <span>Top Rated Pro</span>
                </motion.div>

                {/* Floating Bottom-Left Badge */}
                <motion.div
                  animate={{ y: [0, 10, 0], rotate: [0, -1.5, 0] }}
                  transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut', delay: 0.8 }}
                  className="hidden sm:flex absolute -bottom-5 -left-5 items-center gap-2 px-3.5 py-2 rounded-2xl bg-zinc-900/95 border border-teal-400/40 backdrop-blur-xl shadow-xl shadow-teal-500/20 text-xs font-bold text-teal-300"
                >
                  <FiShield className="text-teal-400" size={15} />
                  <span>100% Price Protected</span>
                </motion.div>
              </Tilt3D>
            </motion.div>
          </div>
        </motion.div>

        {/* SCROLL DOWN MOUSE WIDGET */}
        <AnimatePresence>
          {!scrolledHero && (
            <motion.button
              onClick={scrollToExplore}
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 15 }}
              transition={{ duration: 0.4 }}
              className="absolute bottom-5 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center gap-2 text-xs font-semibold text-zinc-400 hover:text-orange-300 transition-colors cursor-pointer group"
            >
              <span className="tracking-widest uppercase text-[10px] text-amber-300/90 font-bold">
                Scroll to Explore
              </span>
              <div className="w-6 h-10 rounded-full border-2 border-orange-400/40 p-1 flex justify-center bg-zinc-900/60 backdrop-blur-sm group-hover:border-orange-400 transition-colors">
                <motion.div
                  animate={{ y: [0, 14, 0] }}
                  transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
                  className="w-1.5 h-2.5 rounded-full bg-orange-400 shadow-[0_0_8px_#F97316]"
                />
              </div>
            </motion.button>
          )}
        </AnimatePresence>
      </section>

      {/* ============================================================
          DUAL-ROW INFINITE MARQUEE STRIP
         ============================================================ */}
      <section className="relative z-10 border-y border-zinc-800/80 bg-zinc-950/75 py-5 backdrop-blur-md marquee-wrapper overflow-hidden">
        <div className="space-y-3">
          <div className="animate-marquee flex gap-4">
            {[...marqueeRowOne, ...marqueeRowOne].map((item, idx) => (
              <span
                key={`m1-${idx}`}
                className="inline-flex items-center px-4 py-1.5 rounded-full bg-zinc-900/90 border border-zinc-800 text-xs font-semibold text-zinc-300 whitespace-nowrap shadow-sm"
              >
                {item}
              </span>
            ))}
          </div>
          <div className="animate-marquee-reverse flex gap-4">
            {[...marqueeRowTwo, ...marqueeRowTwo].map((item, idx) => (
              <span
                key={`m2-${idx}`}
                className="inline-flex items-center px-4 py-1.5 rounded-full bg-zinc-900/70 border border-orange-500/20 text-xs font-semibold text-amber-200/90 whitespace-nowrap"
              >
                {item}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* ============================================================
          ANIMATED METRICS COUNTER BENTO STRIP
         ============================================================ */}
      <section className="relative z-10 py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <AnimatedSection variants={perspective3D}>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-5 text-center">
              <SpotlightCard
                spotlightColor="rgba(249, 115, 22, 0.18)"
                className="p-6 rounded-3xl bg-zinc-900/65 border border-zinc-800/80 hover:border-orange-500/50 transition-all shadow-xl"
              >
                <div className="inline-flex p-3 rounded-xl bg-orange-500/10 text-orange-400 mb-3">
                  <FiUser size={22} />
                </div>
                <p className="text-3xl sm:text-4xl font-extrabold text-orange-400 font-display">
                  <AnimatedCounter target={500} suffix="+" />
                </p>
                <p className="text-xs sm:text-sm font-semibold text-zinc-400 mt-1">Verified Technicians</p>
              </SpotlightCard>

              <SpotlightCard
                spotlightColor="rgba(20, 184, 166, 0.18)"
                className="p-6 rounded-3xl bg-zinc-900/65 border border-zinc-800/80 hover:border-teal-500/50 transition-all shadow-xl"
              >
                <div className="inline-flex p-3 rounded-xl bg-teal-500/10 text-teal-400 mb-3">
                  <FiShield size={22} />
                </div>
                <p className="text-3xl sm:text-4xl font-extrabold text-teal-400 font-display">
                  <AnimatedCounter target={100} suffix="%" />
                </p>
                <p className="text-xs sm:text-sm font-semibold text-zinc-400 mt-1">Transparent Upfront Rates</p>
              </SpotlightCard>

              <SpotlightCard
                spotlightColor="rgba(251, 191, 36, 0.16)"
                className="p-6 rounded-3xl bg-zinc-900/65 border border-zinc-800/80 hover:border-amber-500/50 transition-all shadow-xl"
              >
                <div className="inline-flex p-3 rounded-xl bg-amber-500/10 text-amber-400 mb-3">
                  <FiStar size={22} />
                </div>
                <p className="text-3xl sm:text-4xl font-extrabold text-amber-400 font-display">
                  <AnimatedCounter target={4.9} decimals={1} suffix=" ★" />
                </p>
                <p className="text-xs sm:text-sm font-semibold text-zinc-400 mt-1">Average Service Rating</p>
              </SpotlightCard>

              <SpotlightCard
                spotlightColor="rgba(16, 185, 129, 0.18)"
                className="p-6 rounded-3xl bg-zinc-900/65 border border-zinc-800/80 hover:border-emerald-500/50 transition-all shadow-xl"
              >
                <div className="inline-flex p-3 rounded-xl bg-emerald-500/10 text-emerald-400 mb-3">
                  <FiFileText size={22} />
                </div>
                <p className="text-3xl sm:text-4xl font-extrabold text-emerald-400 font-display">
                  &lt;<AnimatedCounter target={3} suffix="s PDF" />
                </p>
                <p className="text-xs sm:text-sm font-semibold text-zinc-400 mt-1">Instant Tax Receipts</p>
              </SpotlightCard>
            </div>
          </AnimatedSection>
        </div>
      </section>

      {/* ============================================================
          HOW IT WORKS — SPRING LAYOUT-ID TAB SWITCHER
         ============================================================ */}
      <section className="relative z-10 py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <AnimatedSection variants={fadeInUp} className="text-center mb-14">
          <span className="text-xs font-extrabold uppercase tracking-widest text-orange-400 flex items-center justify-center gap-1.5 mb-2">
            <FiZap /> Built for Everyone
          </span>
          <h2 className="text-3xl sm:text-5xl font-black text-white font-display">
            How HandyConnect Empowers You
          </h2>

          {/* Animated Spring Pill Switcher */}
          <div className="inline-flex bg-zinc-900/90 border border-zinc-800 p-1.5 rounded-full mt-7 backdrop-blur-md shadow-xl">
            {[
              { id: 'customer', label: 'For Customers', activeBg: 'from-orange-600 to-amber-500' },
              { id: 'provider', label: 'For Service Providers', activeBg: 'from-teal-600 to-emerald-500' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`relative px-6 py-2.5 rounded-full text-xs font-bold transition-colors cursor-pointer z-10 ${
                  activeTab === tab.id ? 'text-white' : 'text-zinc-400 hover:text-white'
                }`}
              >
                {activeTab === tab.id && (
                  <motion.span
                    layoutId="personaSwitch"
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                    className={`absolute inset-0 rounded-full bg-gradient-to-r ${tab.activeBg} shadow-lg -z-10`}
                  />
                )}
                {tab.label}
              </button>
            ))}
          </div>
        </AnimatedSection>

        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -14 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="grid md:grid-cols-3 gap-7"
          >
            {activeSteps.map((item, idx) => {
              const Icon = item.icon;
              return (
                <motion.div
                  key={item.title}
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45, delay: idx * 0.1 }}
                >
                  <SpotlightCard
                    spotlightColor={item.spotlight}
                    className="app-card p-8 h-full rounded-3xl border border-zinc-800/80 hover:border-zinc-600/80 transition-all"
                  >
                    <div className="flex items-center justify-between mb-6">
                      <div
                        className={`w-14 h-14 rounded-2xl border flex items-center justify-center shadow-lg transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3 ${accentClasses[item.accent]}`}
                      >
                        <Icon size={24} />
                      </div>
                      <span className="text-4xl font-black text-zinc-800/90 font-display select-none">
                        {item.step}
                      </span>
                    </div>
                    <h3 className="text-xl font-bold text-white mb-3 font-display">{item.title}</h3>
                    <p className="text-sm text-zinc-400 leading-relaxed">{item.desc}</p>
                  </SpotlightCard>
                </motion.div>
              );
            })}
          </motion.div>
        </AnimatePresence>
      </section>

      {/* ============================================================
          LIVE WORKFLOW BENTO GRID
         ============================================================ */}
      <section className="relative z-10 py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <AnimatedSection variants={fadeInUp} className="text-center mb-12">
          <span className="text-xs font-extrabold uppercase tracking-widest text-teal-400 mb-2 block">
            Crafted for Speed & Trust
          </span>
          <h2 className="text-3xl sm:text-4xl font-black text-white font-display">
            Every Booking, Engineered Smoothly
          </h2>
        </AnimatedSection>

        <div className="grid md:grid-cols-3 gap-6">
          {/* Card 1: Pulsing Area Radar */}
          <AnimatedSection variants={fadeInUp}>
            <SpotlightCard
              spotlightColor="rgba(249, 115, 22, 0.16)"
              className="app-card p-7 rounded-3xl h-full flex flex-col justify-between"
            >
              <div>
                <div className="relative h-36 rounded-2xl bg-zinc-950/90 border border-zinc-800 mb-6 flex items-center justify-center overflow-hidden">
                  {[1, 2, 3].map((ring) => (
                    <motion.div
                      key={ring}
                      animate={{ scale: [0.4, 1.8], opacity: [0.7, 0] }}
                      transition={{ duration: 2.8, repeat: Infinity, delay: ring * 0.85, ease: 'easeOut' }}
                      className="absolute w-24 h-24 rounded-full border border-orange-400/50"
                    />
                  ))}
                  <div className="relative z-10 w-10 h-10 rounded-full bg-orange-500/20 border border-orange-400 flex items-center justify-center text-orange-300 shadow-[0_0_20px_rgba(249,115,22,0.5)]">
                    <FiMapPin size={18} />
                  </div>
                </div>
                <h3 className="text-lg font-bold text-white mb-2 font-display">Hyper-Local Dispatch</h3>
                <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">
                  Smart area matching connects you with available verified specialists closest to your neighborhood.
                </p>
              </div>
            </SpotlightCard>
          </AnimatedSection>

          {/* Card 2: Animated Itemized Invoice */}
          <AnimatedSection variants={fadeInUp}>
            <SpotlightCard
              spotlightColor="rgba(20, 184, 166, 0.16)"
              className="app-card p-7 rounded-3xl h-full flex flex-col justify-between"
            >
              <div>
                <div className="h-36 rounded-2xl bg-zinc-950/90 border border-zinc-800 mb-6 p-4 flex flex-col justify-center gap-2.5 overflow-hidden">
                  {[
                    { label: 'Inspection & Labor', amount: '₹450', delay: 0 },
                    { label: 'Replacement Parts', amount: '₹220', delay: 0.2 },
                    { label: 'Total (Tax Incl.)', amount: '₹670', delay: 0.4, highlight: true },
                  ].map((row) => (
                    <motion.div
                      key={row.label}
                      initial={{ opacity: 0, x: -12 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.5, delay: row.delay }}
                      className={`flex items-center justify-between text-xs px-3 py-1.5 rounded-lg ${
                        row.highlight
                          ? 'bg-teal-500/15 border border-teal-500/30 text-teal-300 font-bold'
                          : 'bg-zinc-900/90 text-zinc-300'
                      }`}
                    >
                      <span>{row.label}</span>
                      <span>{row.amount}</span>
                    </motion.div>
                  ))}
                </div>
                <h3 className="text-lg font-bold text-white mb-2 font-display">Zero-Surprise Billing</h3>
                <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">
                  Every labor charge and part cost is itemized before you pay, with one-click PDF invoice downloads.
                </p>
              </div>
            </SpotlightCard>
          </AnimatedSection>

          {/* Card 3: Live Chat Bubbles */}
          <AnimatedSection variants={fadeInUp}>
            <SpotlightCard
              spotlightColor="rgba(251, 191, 36, 0.16)"
              className="app-card p-7 rounded-3xl h-full flex flex-col justify-between"
            >
              <div>
                <div className="h-36 rounded-2xl bg-zinc-950/90 border border-zinc-800 mb-6 p-4 flex flex-col justify-center gap-2.5 overflow-hidden">
                  <motion.div
                    animate={{ y: [0, -2, 0] }}
                    transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                    className="self-start max-w-[82%] px-3 py-1.5 rounded-2xl rounded-bl-sm bg-zinc-800 text-[11px] text-zinc-200"
                  >
                    On my way with the copper valve!
                  </motion.div>
                  <motion.div
                    animate={{ y: [0, 2, 0] }}
                    transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut', delay: 0.6 }}
                    className="self-end max-w-[75%] px-3 py-1.5 rounded-2xl rounded-br-sm bg-orange-600/85 text-[11px] text-white font-medium flex items-center gap-1.5"
                  >
                    <FiMessageSquare size={11} /> Great, gate code is 402!
                  </motion.div>
                </div>
                <h3 className="text-lg font-bold text-white mb-2 font-display">Direct In-App Chat</h3>
                <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">
                  Coordinate arrival times, share issue photos, and confirm parts directly with your technician.
                </p>
              </div>
            </SpotlightCard>
          </AnimatedSection>
        </div>
      </section>

      {/* ============================================================
          CATEGORY EXPLORER WITH 3D CARD LIFT
         ============================================================ */}
      <section className="relative z-10 bg-zinc-950/65 border-y border-zinc-800/80 py-24 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <AnimatedSection variants={scaleUpGlow} className="text-center mb-14">
            <span className="text-xs font-extrabold uppercase tracking-widest text-orange-400 mb-2 block">
              Browse by Trade
            </span>
            <h2 className="text-3xl sm:text-5xl font-black text-white mb-3 font-display">
              Explore Top Service Categories
            </h2>
            <p className="text-zinc-400 max-w-xl mx-auto">
              Select a category to view top-rated, background-verified professionals nearby
            </p>
          </AnimatedSection>

          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-40px' }}
            className="grid grid-cols-2 md:grid-cols-4 gap-6"
          >
            {categories.map((cat) => (
              <motion.div
                key={cat._id}
                variants={fadeInUp}
                whileHover={{ y: -8, scale: 1.02 }}
                transition={{ type: 'spring', stiffness: 280, damping: 20 }}
              >
                <Link
                  to={`/search?category=${cat._id}`}
                  className="group relative block h-64 rounded-3xl overflow-hidden border border-zinc-800 hover:border-orange-400/60 transition-colors duration-300 shadow-xl hover:shadow-2xl hover:shadow-orange-500/20"
                >
                  <img
                    src={categoryImages[cat.slug] || defaultImage}
                    alt={cat.name}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110 opacity-75 group-hover:opacity-95"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0B0D12] via-[#0B0D12]/45 to-transparent" />
                  <div className="absolute top-3.5 right-3.5 w-8 h-8 rounded-full bg-zinc-950/75 border border-white/15 backdrop-blur-md flex items-center justify-center text-orange-300 opacity-0 group-hover:opacity-100 transition-all duration-300 -translate-y-1 group-hover:translate-y-0">
                    <FiArrowRight size={14} />
                  </div>
                  <div className="absolute bottom-0 left-0 right-0 p-5 text-white">
                    <h3 className="text-lg sm:text-xl font-bold mb-1 font-display group-hover:text-orange-300 transition-colors">
                      {cat.name}
                    </h3>
                    <p className="text-xs text-zinc-300 opacity-90 line-clamp-2">
                      {cat.description || 'Verified specialists available'}
                    </p>
                  </div>
                </Link>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ============================================================
          DUAL CTA CALLOUT CARDS WITH CURSOR SPOTLIGHT
         ============================================================ */}
      <section className="relative z-10 py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid md:grid-cols-2 gap-8">
          {/* Customer CTA */}
          <AnimatedSection variants={slideInLeft}>
            <SpotlightCard
              spotlightColor="rgba(249, 115, 22, 0.22)"
              className="app-card p-10 bg-gradient-to-br from-zinc-900 via-orange-950/35 to-zinc-900 border border-orange-500/30 rounded-3xl flex flex-col justify-between h-full group hover:border-orange-400/60 transition-all"
            >
              <div>
                <span className="px-3 py-1 rounded-full bg-orange-500/20 text-orange-300 border border-orange-500/30 text-xs font-bold tracking-wider uppercase">
                  For Customers
                </span>
                <h3 className="text-3xl font-extrabold text-white mt-4 mb-3 font-display">
                  Need something repaired or installed?
                </h3>
                <p className="text-zinc-400 text-sm leading-relaxed mb-6">
                  Find top-rated local plumbers, electricians, carpenters, and cleaners with transparent rates and instant PDF receipts.
                </p>
                <ul className="space-y-2.5 text-xs font-semibold text-zinc-300 mb-8">
                  <li className="flex items-center gap-2"><FiCheck className="text-orange-400" /> Verified local background-checked pros</li>
                  <li className="flex items-center gap-2"><FiCheck className="text-orange-400" /> Upfront pricing & itemized PDF bills</li>
                  <li className="flex items-center gap-2"><FiCheck className="text-orange-400" /> Real-time status tracking & chat</li>
                </ul>
              </div>
              <MagneticWrap strength={0.14} className="w-full">
                <Link
                  to="/register"
                  className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-gradient-to-r from-orange-600 to-amber-500 hover:from-orange-500 hover:to-amber-400 text-white font-bold text-sm transition-all shadow-lg shadow-orange-600/30 cursor-pointer"
                >
                  Create Customer Account <FiArrowRight size={16} />
                </Link>
              </MagneticWrap>
            </SpotlightCard>
          </AnimatedSection>

          {/* Provider CTA */}
          <AnimatedSection variants={slideInRight}>
            <SpotlightCard
              spotlightColor="rgba(20, 184, 166, 0.22)"
              className="app-card p-10 bg-gradient-to-br from-zinc-900 via-teal-950/35 to-zinc-900 border border-teal-500/30 rounded-3xl flex flex-col justify-between h-full group hover:border-teal-400/60 transition-all"
            >
              <div>
                <span className="px-3 py-1 rounded-full bg-teal-500/20 text-teal-300 border border-teal-500/30 text-xs font-bold tracking-wider uppercase">
                  For Service Providers
                </span>
                <h3 className="text-3xl font-extrabold text-white mt-4 mb-3 font-display">
                  Are you a skilled tradesperson or pro?
                </h3>
                <p className="text-zinc-400 text-sm leading-relaxed mb-6">
                  Join HandyConnect to get verified, receive local service requests, set custom hourly pricing, and track daily earnings.
                </p>
                <ul className="space-y-2.5 text-xs font-semibold text-zinc-300 mb-8">
                  <li className="flex items-center gap-2"><FiCheck className="text-teal-400" /> 100% direct customer job requests</li>
                  <li className="flex items-center gap-2"><FiCheck className="text-teal-400" /> Simple 30-second registration</li>
                  <li className="flex items-center gap-2"><FiCheck className="text-teal-400" /> Zero commission on direct bookings</li>
                </ul>
              </div>
              <MagneticWrap strength={0.14} className="w-full">
                <Link
                  to="/register/provider"
                  className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-gradient-to-r from-teal-600 to-emerald-500 hover:from-teal-500 hover:to-emerald-400 text-white font-bold text-sm transition-all shadow-lg shadow-teal-600/30 cursor-pointer"
                >
                  <FiTrendingUp size={16} /> Join as Service Provider <FiArrowRight size={16} />
                </Link>
              </MagneticWrap>
            </SpotlightCard>
          </AnimatedSection>
        </div>
      </section>

      {/* ============================================================
          FLOATING BACK TO TOP BUTTON
         ============================================================ */}
      <AnimatePresence>
        {showScrollTop && (
          <motion.button
            onClick={scrollToTop}
            initial={{ opacity: 0, scale: 0.7, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.7, y: 20 }}
            whileHover={{ scale: 1.12 }}
            whileTap={{ scale: 0.94 }}
            className="fixed bottom-6 right-6 z-50 p-3.5 rounded-full bg-zinc-900/90 border border-orange-400/40 text-orange-300 hover:text-white hover:bg-orange-600 backdrop-blur-md shadow-2xl shadow-orange-500/30 transition-colors cursor-pointer"
            title="Back to top"
          >
            <FiArrowUp size={20} />
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}
