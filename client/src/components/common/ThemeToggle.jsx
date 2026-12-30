import React from 'react';
import { motion } from 'framer-motion';
import { FiSun, FiMoon } from 'react-icons/fi';
import { useTheme } from '../../context/ThemeContext';

export default function ThemeToggle({ className = '' }) {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';

  return (
    <motion.button
      whileHover={{ scale: 1.08 }}
      whileTap={{ scale: 0.92 }}
      onClick={toggleTheme}
      className={`relative inline-flex items-center justify-center p-2.5 rounded-full transition-all duration-300 border backdrop-blur-md ${
        isDark
          ? 'bg-zinc-800/80 border-zinc-700/80 text-amber-400 hover:bg-zinc-700/90 shadow-md shadow-amber-400/10'
          : 'bg-orange-50 border-orange-200 text-orange-600 hover:bg-orange-100 shadow-md shadow-orange-500/10'
      } ${className}`}
      title={`Switch to ${isDark ? 'Light' : 'Dark'} Mode`}
      aria-label="Toggle Theme"
    >
      <motion.div
        key={theme}
        initial={{ rotate: -90, opacity: 0, scale: 0.5 }}
        animate={{ rotate: 0, opacity: 1, scale: 1 }}
        exit={{ rotate: 90, opacity: 0, scale: 0.5 }}
        transition={{ duration: 0.25, ease: 'easeOut' }}
      >
        {isDark ? <FiSun className="text-xl" /> : <FiMoon className="text-xl" />}
      </motion.div>
    </motion.button>
  );
}
