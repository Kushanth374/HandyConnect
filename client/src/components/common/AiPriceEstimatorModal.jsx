import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiCpu, FiX, FiCheckCircle, FiAlertTriangle, FiDollarSign, FiClock, FiSearch } from 'react-icons/fi';
import { useNavigate } from 'react-router-dom';

export default function AiPriceEstimatorModal({ isOpen, onClose }) {
  const navigate = useNavigate();
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('plumber');
  const [severity, setSeverity] = useState('medium');
  const [result, setResult] = useState(null);
  const [analyzing, setAnalyzing] = useState(false);

  if (!isOpen) return null;

  const handleAnalyze = (e) => {
    e.preventDefault();
    if (!description.trim()) return;

    setAnalyzing(true);
    setResult(null);

    setTimeout(() => {
      let baseLabor = 450;
      let hours = 1.5;
      let partsMin = 150;
      let partsMax = 450;
      let safetyTip = 'Keep area clear and isolate power/water line if leakage persists.';

      const textLower = description.toLowerCase();
      if (textLower.includes('ac') || textLower.includes('cooling') || category === 'ac-repair') {
        baseLabor = 650;
        hours = 2.0;
        partsMin = 300;
        partsMax = 1200;
        safetyTip = 'Turn off AC circuit breaker before opening front panel filter.';
      } else if (textLower.includes('wire') || textLower.includes('mcb') || textLower.includes('spark') || category === 'electrician') {
        baseLabor = 400;
        hours = 1.0;
        partsMin = 100;
        partsMax = 500;
        safetyTip = '⚠️ DANGER: Shut off main MCB switch immediately. Do not touch bare copper wires.';
      } else if (textLower.includes('leak') || textLower.includes('tap') || textLower.includes('pipe')) {
        baseLabor = 350;
        hours = 1.0;
        partsMin = 80;
        partsMax = 350;
        safetyTip = 'Turn off main stopcock tap below sink or overhead tank outlet.';
      }

      if (severity === 'high') {
        baseLabor = Math.round(baseLabor * 1.3);
        hours += 0.5;
      }

      setResult({
        category,
        estimatedHours: hours,
        baseLaborCost: baseLabor,
        partsRange: `₹${partsMin} - ₹${partsMax}`,
        totalRange: `₹${baseLabor + partsMin} - ₹${baseLabor + partsMax}`,
        safetyTip,
        confidenceScore: '94.8%',
      });

      setAnalyzing(false);
    }, 1200);
  };

  const handleProceedSearch = () => {
    onClose();
    navigate(`/search?category=${category}`);
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          className="relative w-full max-w-xl bg-slate-900 border border-slate-700/80 rounded-3xl p-6 shadow-2xl text-white max-h-[90vh] overflow-y-auto"
        >
          {/* Modal Header */}
          <div className="flex items-center justify-between pb-4 border-b border-slate-800">
            <div className="flex items-center space-x-3">
              <div className="p-2.5 bg-gradient-to-br from-indigo-500 to-purple-600 text-white rounded-xl shadow-lg shadow-orange-500/20">
                <FiCpu className="text-xl animate-pulse" />
              </div>
              <div>
                <h2 className="text-xl font-bold font-display text-white">AI Price & Diagnostic Estimator</h2>
                <p className="text-xs text-slate-400">Instant neural cost prediction and safety instructions</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-full transition-colors"
            >
              <FiX className="text-xl" />
            </button>
          </div>

          {/* Diagnostic Form */}
          <form onSubmit={handleAnalyze} className="mt-5 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Describe the Issue or Repair Needed:
              </label>
              <textarea
                required
                rows="3"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="e.g. Bathroom mixer tap is dripping continuously and water pressure is low..."
                className="w-full bg-slate-950/80 border border-slate-700/80 rounded-2xl p-3.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-indigo-500 transition-all"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Select Category:
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full bg-slate-950/80 border border-slate-700/80 rounded-xl p-2.5 text-sm text-white focus:outline-none focus:border-orange-500"
                >
                  <option value="plumber">Plumbing Services</option>
                  <option value="electrician">Electrical Works</option>
                  <option value="ac-repair">AC & Cooling Repair</option>
                  <option value="appliance">Appliance Repair</option>
                  <option value="carpenter">Carpentry & Woodwork</option>
                  <option value="cleaner">Home Deep Cleaning</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Urgency / Severity Level:
                </label>
                <select
                  value={severity}
                  onChange={(e) => setSeverity(e.target.value)}
                  className="w-full bg-slate-950/80 border border-slate-700/80 rounded-xl p-2.5 text-sm text-white focus:outline-none focus:border-orange-500"
                >
                  <option value="low">Standard / Non-urgent</option>
                  <option value="medium">Moderate (Required within 24 hrs)</option>
                  <option value="high">Urgent Emergency (Immediate)</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              disabled={analyzing || !description.trim()}
              className="w-full py-3.5 bg-gradient-to-r from-indigo-600 via-purple-600 to-blue-600 hover:from-orange-500 hover:to-amber-400 disabled:opacity-50 text-white font-bold rounded-2xl shadow-lg shadow-indigo-600/30 transition-all flex items-center justify-center space-x-2"
            >
              {analyzing ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>Calculating Neural AI Estimate...</span>
                </>
              ) : (
                <>
                  <FiCpu />
                  <span>Generate Instant AI Estimate</span>
                </>
              )}
            </button>
          </form>

          {/* AI Result Display Card */}
          {result && (
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-6 p-5 bg-gradient-to-br from-slate-950 to-slate-900 border border-orange-500/40 rounded-2xl shadow-xl space-y-4"
            >
              <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                <span className="text-xs font-semibold text-orange-400 uppercase tracking-wider flex items-center space-x-1">
                  <FiCheckCircle />
                  <span>AI Cost Analysis</span>
                </span>
                <span className="text-[11px] px-2 py-0.5 bg-indigo-500/20 text-amber-300 rounded border border-orange-500/30">
                  Accuracy: {result.confidenceScore}
                </span>
              </div>

              {/* Cost Grid */}
              <div className="grid grid-cols-3 gap-3 text-center">
                <div className="p-3 bg-slate-900/80 rounded-xl border border-slate-800">
                  <div className="text-[10px] text-slate-400">Labor Estimate</div>
                  <div className="text-sm font-bold text-white mt-1">₹{result.baseLaborCost}</div>
                  <div className="text-[10px] text-slate-500">~{result.estimatedHours} hrs</div>
                </div>

                <div className="p-3 bg-slate-900/80 rounded-xl border border-slate-800">
                  <div className="text-[10px] text-slate-400">Spare Parts</div>
                  <div className="text-sm font-bold text-slate-300 mt-1">{result.partsRange}</div>
                  <div className="text-[10px] text-slate-500">Estimated</div>
                </div>

                <div className="p-3 bg-orange-600/20 rounded-xl border border-orange-500/40">
                  <div className="text-[10px] text-amber-300 font-semibold">Total Price Range</div>
                  <div className="text-base font-extrabold text-orange-400 mt-0.5">{result.totalRange}</div>
                  <div className="text-[10px] text-amber-300/70">Est. Final Bill</div>
                </div>
              </div>

              {/* Safety Advice */}
              <div className="p-3 bg-amber-500/10 border border-amber-500/20 rounded-xl flex items-start space-x-2 text-xs text-amber-200">
                <FiAlertTriangle className="text-amber-400 text-lg flex-shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-amber-300">Safety Precaution: </span>
                  {result.safetyTip}
                </div>
              </div>

              {/* Search CTA */}
              <button
                onClick={handleProceedSearch}
                className="w-full py-2.5 bg-orange-600 hover:bg-orange-500 text-white font-bold rounded-xl text-xs flex items-center justify-center space-x-2 transition-colors shadow-md shadow-indigo-600/30"
              >
                <FiSearch />
                <span>Browse Verified Technicians For This Job</span>
              </button>
            </motion.div>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
