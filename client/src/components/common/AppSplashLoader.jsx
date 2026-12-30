import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiTool } from 'react-icons/fi';

export default function AppSplashLoader({ onComplete }) {
  const alreadyShown = sessionStorage.getItem('hc_splash_shown') === '1';
  const [loadingText, setLoadingText] = useState('Initializing HandyConnect...');
  const [progress, setProgress] = useState(alreadyShown ? 100 : 0);
  const [isVisible, setIsVisible] = useState(!alreadyShown);

  useEffect(() => {
    if (!isVisible) {
      if (onComplete) onComplete();
      return;
    }

    sessionStorage.setItem('hc_splash_shown', '1');

    const textSequence = [
      { at: 35, text: 'Loading local pros & pricing...' },
      { at: 75, text: 'Ready!' },
    ];

    // Snappy ~500ms load (2% every 10ms)
    const interval = setInterval(() => {
      setProgress((prev) => {
        const next = Math.min(prev + 2, 100);
        const match = textSequence.find((t) => next >= t.at && prev < t.at);
        if (match) setLoadingText(match.text);

        if (next >= 100) {
          clearInterval(interval);
          setTimeout(() => {
            setIsVisible(false);
            if (onComplete) onComplete();
          }, 150);
        }
        return next;
      });
    }, 10);

    return () => clearInterval(interval);
  }, [isVisible, onComplete]);

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.03 }}
          transition={{ duration: 0.25, ease: 'easeOut' }}
          className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-[#0B0D12] text-white overflow-hidden select-none"
        >
          {/* Glowing Ambient Backdrop */}
          <div className="absolute w-96 h-96 bg-orange-500/20 rounded-full blur-[120px] pointer-events-none animate-pulse" />
          <div className="absolute w-80 h-80 bg-teal-500/15 rounded-full blur-[100px] pointer-events-none" />

          {/* Logo & Ring Container */}
          <div className="relative mb-6 flex items-center justify-center">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 2.5, repeat: Infinity, ease: 'linear' }}
              className="w-28 h-28 rounded-full border-2 border-transparent border-t-orange-500 border-r-amber-400 p-1"
            >
              <div className="w-full h-full rounded-full border-2 border-transparent border-b-teal-400 border-l-orange-400" />
            </motion.div>

            <div className="absolute w-16 h-16 bg-gradient-to-br from-orange-600 to-amber-500 rounded-2xl flex items-center justify-center shadow-2xl shadow-orange-500/40">
              <FiTool className="text-3xl text-white transform -rotate-12" />
            </div>
          </div>

          <div className="text-center">
            <h1 className="text-2xl font-extrabold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-white via-zinc-100 to-amber-200">
              Handy<span className="text-orange-400">Connect</span>
            </h1>
            <p className="text-[11px] uppercase tracking-widest text-amber-300/75 font-semibold mt-1">
              On-Demand Local Services & Trades Marketplace
            </p>
          </div>

          <div className="w-64 mt-6">
            <div className="h-1.5 w-full bg-zinc-800 rounded-full overflow-hidden p-0.5 border border-zinc-700/50">
              <motion.div
                className="h-full bg-gradient-to-r from-orange-500 via-amber-400 to-teal-400 rounded-full"
                style={{ width: `${progress}%` }}
              />
            </div>

            <div className="flex items-center justify-between mt-2.5 text-xs text-zinc-400">
              <span className="truncate pr-2">{loadingText}</span>
              <span className="font-mono text-orange-300 font-bold">{progress}%</span>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
