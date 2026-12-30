import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { motion, AnimatePresence, useScroll, useSpring } from 'framer-motion';
import Navbar from './Navbar';
import Footer from './Footer';
import BackgroundCanvas from '../common/BackgroundCanvas';
import { FiArrowUp } from 'react-icons/fi';

export default function Layout({ children }) {
  const location = useLocation();
  const [showScrollTop, setShowScrollTop] = useState(false);

  // Top Laser Scroll Progress Bar
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 100, damping: 30, restDelta: 0.001 });

  // Reset scroll to top on route change
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  // Track scroll position for Floating Back-To-Top button
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 350) {
        setShowScrollTop(true);
      } else {
        setShowScrollTop(false);
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="relative min-h-screen flex flex-col bg-transparent text-inherit selection:bg-orange-500 selection:text-white">
      {/* 1. GLOBAL TOP LASER SCROLL PROGRESS BAR */}
      <motion.div
        style={{ scaleX }}
        className="fixed top-0 left-0 right-0 h-1 bg-gradient-to-r from-orange-500 via-amber-400 to-teal-400 origin-left z-[100] shadow-[0_0_15px_#f97316]"
      />

      {/* 2. GLOBAL INTERACTIVE BACKGROUND CANVAS */}
      <BackgroundCanvas />

      {/* 3. AMBIENT GLOW ORBS OVERLAY */}
      <div className="fixed top-10 left-1/4 w-[28rem] h-[28rem] bg-orange-500/12 rounded-full blur-[140px] pointer-events-none animate-pulse z-0" />
      <div className="fixed top-1/3 right-10 w-[28rem] h-[28rem] bg-teal-500/10 rounded-full blur-[160px] pointer-events-none z-0" />
      <div className="fixed bottom-1/4 left-10 w-80 h-80 bg-amber-500/08 rounded-full blur-[130px] pointer-events-none z-0" />

      {/* 4. NAVBAR */}
      <Navbar />

      {/* 5. MAIN CONTENT WITH PAGE ROUTE TRANSITIONS */}
      <main className="flex-1 relative z-10">
        <AnimatePresence mode="wait">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.35, ease: 'easeOut' }}
          >
            {children}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* 6. FOOTER */}
      <Footer />

      {/* 7. GLOBAL FLOATING BACK TO TOP BUTTON */}
      <AnimatePresence>
        {showScrollTop && (
          <motion.button
            onClick={scrollToTop}
            initial={{ opacity: 0, scale: 0.7, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.7, y: 20 }}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
            className="fixed bottom-6 right-6 z-50 p-3.5 rounded-full bg-zinc-900/90 border border-orange-500/40 text-orange-300 hover:text-white hover:bg-orange-600 backdrop-blur-md shadow-2xl shadow-orange-500/30 transition-all cursor-pointer"
            title="Back to top"
          >
            <FiArrowUp size={20} />
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}