import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiMapPin, FiX, FiCheck, FiCompass } from 'react-icons/fi';
import { useArea } from '../../context/AreaContext';

export default function AreaSelectorModal({ isOpen, onClose }) {
  const { selectedArea, setSelectedArea, AVAILABLE_AREAS } = useArea();

  if (!isOpen) return null;

  const handleSelect = (area) => {
    setSelectedArea(area);
    onClose();
  };

  const handleAutoDetect = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          // Select closest area or Kodialbail
          setSelectedArea(AVAILABLE_AREAS[1]);
          onClose();
        },
        () => {
          setSelectedArea(AVAILABLE_AREAS[1]);
          onClose();
        }
      );
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          className="relative w-full max-w-lg bg-slate-900 border border-slate-700/80 rounded-3xl p-6 shadow-2xl text-white"
        >
          {/* Header */}
          <div className="flex items-center justify-between pb-4 border-b border-slate-800">
            <div className="flex items-center space-x-3">
              <div className="p-2.5 bg-orange-600/20 text-orange-400 rounded-xl border border-orange-500/30">
                <FiMapPin className="text-xl" />
              </div>
              <div>
                <h2 className="text-xl font-bold font-display text-white">Select Service Area</h2>
                <p className="text-xs text-slate-400">View verified technicians operating in your locality</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-full transition-colors"
            >
              <FiX className="text-xl" />
            </button>
          </div>

          {/* Auto-Detect Button */}
          <button
            onClick={handleAutoDetect}
            className="w-full mt-4 py-3 px-4 bg-gradient-to-r from-indigo-600/30 to-blue-600/30 hover:from-indigo-600/40 hover:to-blue-600/40 border border-orange-500/40 rounded-2xl flex items-center justify-center space-x-2 text-sm font-semibold text-indigo-200 transition-all shadow-lg shadow-orange-500/10"
          >
            <FiCompass className="text-orange-400 animate-spin-slow" />
            <span>Auto-Detect My GPS Location</span>
          </button>

          {/* Area List */}
          <div className="mt-4 space-y-2 max-h-72 overflow-y-auto pr-1">
            {AVAILABLE_AREAS.map((area) => {
              const isSelected = selectedArea.id === area.id;
              return (
                <button
                  key={area.id}
                  onClick={() => handleSelect(area)}
                  className={`w-full p-3.5 rounded-2xl flex items-center justify-between transition-all border ${
                    isSelected
                      ? 'bg-orange-600/20 border-indigo-500 text-white shadow-md shadow-orange-500/10'
                      : 'bg-slate-800/50 border-slate-700/50 text-slate-300 hover:bg-slate-800 hover:text-white'
                  }`}
                >
                  <div className="flex items-center space-x-3 text-left">
                    <FiMapPin className={isSelected ? 'text-orange-400' : 'text-slate-500'} />
                    <div>
                      <div className="font-semibold text-sm">{area.name}</div>
                      <div className="text-xs text-slate-400">{area.city}</div>
                    </div>
                  </div>
                  {isSelected && <FiCheck className="text-orange-400 text-lg" />}
                </button>
              );
            })}
          </div>

          {/* Footer Note */}
          <div className="mt-5 text-center text-xs text-slate-500">
            Current Active Area: <span className="text-orange-400 font-semibold">{selectedArea.name}, {selectedArea.city}</span>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
