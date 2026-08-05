import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { customerAPI, aiAPI, adminAPI } from '../../services/api';
import { toast } from 'react-toastify';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import {
  FiCheck, FiChevronLeft, FiMapPin, FiCalendar, FiClock,
  FiZap, FiCamera, FiAlertCircle, FiTool, FiSliders
} from 'react-icons/fi';
import { TbCurrencyRupee } from 'react-icons/tb';
import { formatINR, formatINRPerHour } from '../../utils/currency';

const STEPS = ['Service & AI', 'Schedule', 'Location', 'Review'];

const inputClass =
  'w-full px-4 py-3 bg-slate-900/80 border border-slate-700 rounded-xl text-white outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 placeholder-slate-500 text-sm transition-all';

export default function BookService() {
  const { providerId } = useParams();
  const navigate = useNavigate();

  const [provider, setProvider] = useState(null);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [step, setStep] = useState(0);

  // AI States
  const [aiSuggestion, setAiSuggestion] = useState(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiDiagnosis, setAiDiagnosis] = useState(null);
  const [aiDiagnosing, setAiDiagnosing] = useState(false);
  const [isEmergency, setIsEmergency] = useState(false);
  const [priceEstimate, setPriceEstimate] = useState(null);

  const [form, setForm] = useState({
    categoryId: '',
    serviceTitle: '',
    description: '',
    preferredDate: '',
    preferredTime: '',
    address: '',
    city: 'Mangalore',
    pincode: '',
    estimatedCost: '',
  });

  useEffect(() => {
    Promise.all([customerAPI.getProviderProfile(providerId), adminAPI.getCategories()])
      .then(([profRes, catRes]) => {
        setProvider(profRes.data.data.provider);
        setCategories(catRes.data.data);
      })
      .catch(() => navigate('/search'))
      .finally(() => setLoading(false));
  }, [providerId]);

  // AI categorization on description change
  useEffect(() => {
    if (form.description.length > 15) {
      setAiLoading(true);
      const timer = setTimeout(() => {
        aiAPI.categorizeRequest(form.description)
          .then(res => {
            if (res.data.data.suggestedCategory) {
              setAiSuggestion(res.data.data);
              if (!form.categoryId) {
                setForm(prev => ({ ...prev, categoryId: res.data.data.suggestedCategory.id }));
              }
            }
          })
          .catch(() => {})
          .finally(() => setAiLoading(false));
      }, 800);
      return () => clearTimeout(timer);
    }
  }, [form.description]);

  // AI price estimator when category or emergency changes
  const runPriceEstimator = async () => {
    try {
      const selectedCat = categories.find(c => c._id === form.categoryId);
      const res = await aiAPI.estimatePrice({
        description: form.description,
        categorySlug: selectedCat?.slug || 'plumber',
        isEmergency,
      });
      setPriceEstimate(res.data.data);
      if (!form.estimatedCost) {
        setForm(prev => ({ ...prev, estimatedCost: res.data.data.recommendedPrice }));
      }
    } catch {}
  };

  // AI Photo Diagnosis Simulation
  const handlePhotoDiagnosis = async () => {
    setAiDiagnosing(true);
    try {
      const res = await aiAPI.diagnoseImage();
      const diag = res.data.data;
      setAiDiagnosis(diag);

      // Auto-fill form fields
      setForm(prev => ({
        ...prev,
        serviceTitle: diag.issueTitle,
        description: diag.description,
        categoryId: diag.suggestedCategory?.id || prev.categoryId,
        estimatedCost: diag.minEst,
      }));
      toast.success('📷 AI Vision analyzed photo & filled details!');
    } catch {
      toast.error('AI diagnosis failed');
    } finally {
      setAiDiagnosing(false);
    }
  };

  const f = (key, val) => setForm(prev => ({ ...prev, [key]: val }));

  const canNext = () => {
    if (step === 0) return form.categoryId && form.serviceTitle && form.description;
    if (step === 1) return form.preferredDate && form.preferredTime;
    if (step === 2) return form.address && form.city;
    return true;
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      await customerAPI.createBooking({
        ...form,
        providerId,
        aiSuggestedCategory: aiSuggestion?.suggestedCategory?.name || aiDiagnosis?.suggestedCategory?.name || '',
      });
      toast.success('🎉 Booking request sent!', { position: 'top-center' });
      navigate('/my-bookings');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Booking failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return (
    <div className="flex items-center justify-center min-h-[60vh]"><LoadingSpinner /></div>
  );

  const todayStr = new Date().toISOString().split('T')[0];

  return (
    <div className="min-h-screen py-8 px-4 text-white">
      <div className="max-w-2xl mx-auto">
        {/* Back */}
        <button
          onClick={() => step === 0 ? navigate(-1) : setStep(s => s - 1)}
          className="flex items-center gap-1.5 text-sm text-slate-400 hover:text-white transition-colors group mb-6"
        >
          <FiChevronLeft size={16} className="group-hover:-translate-x-0.5 transition-transform" />
          {step === 0 ? 'Back to Provider Profile' : 'Previous Step'}
        </button>

        {/* Provider Header Card */}
        {provider && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center gap-3 bg-slate-800/40 border border-slate-700/50 rounded-2xl px-5 py-3.5 mb-6"
          >
            <div className="w-11 h-11 bg-gradient-to-br from-blue-500 to-violet-500 rounded-xl flex items-center justify-center font-bold text-white text-lg shrink-0 shadow-lg shadow-blue-500/20">
              {provider.name?.charAt(0)}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-white font-bold text-base truncate">{provider.name}</p>
              <p className="text-slate-400 text-xs flex items-center gap-2">
                <span className="flex items-center gap-1"><FiMapPin size={11} />{provider.city}</span>
                <span>·</span>
                <span className="text-blue-400 font-semibold">{formatINRPerHour(provider.hourlyRate)}</span>
              </p>
            </div>
          </motion.div>
        )}

        {/* Step Indicator */}
        <div className="flex items-center mb-8">
          {STEPS.map((label, i) => (
            <div key={i} className="flex items-center flex-1 last:flex-none">
              <div className="flex flex-col items-center">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold border-2 transition-all ${
                  i < step ? 'bg-blue-600 border-blue-600 text-white'
                  : i === step ? 'border-blue-500 text-blue-400 bg-blue-500/10'
                  : 'border-slate-700 text-slate-600 bg-slate-900'
                }`}>
                  {i < step ? <FiCheck size={14} /> : i + 1}
                </div>
                <span className={`text-[10px] mt-1 font-semibold ${i === step ? 'text-blue-400' : i < step ? 'text-slate-400' : 'text-slate-600'}`}>{label}</span>
              </div>
              {i < STEPS.length - 1 && (
                <div className={`flex-1 h-0.5 mx-2 mb-4 transition-all ${i < step ? 'bg-blue-600' : 'bg-slate-700'}`} />
              )}
            </div>
          ))}
        </div>

        {/* Form Container */}
        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.25 }}
            className="bg-slate-800/30 backdrop-blur-md border border-slate-700/60 rounded-3xl p-6 sm:p-8 space-y-5 shadow-2xl"
          >
            {/* STEP 0 — Service & AI Diagnosis */}
            {step === 0 && (
              <>
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-bold text-white flex items-center gap-2">
                    <FiZap className="text-blue-400" /> Service Details & AI Diagnosis
                  </h2>

                  {/* AI Photo Diagnosis Scanner Button */}
                  <motion.button
                    whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                    type="button"
                    onClick={handlePhotoDiagnosis}
                    disabled={aiDiagnosing}
                    className="flex items-center gap-2 px-3.5 py-1.5 bg-gradient-to-r from-violet-600 to-indigo-600 text-white text-xs font-bold rounded-xl glow-btn transition-all shrink-0"
                  >
                    <FiCamera size={14} />
                    {aiDiagnosing ? 'Scanning Photo…' : '📷 AI Photo Scanner'}
                  </motion.button>
                </div>

                {/* AI Vision Diagnosis Result Card */}
                {aiDiagnosis && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="bg-gradient-to-r from-violet-950/60 to-slate-900/80 border border-violet-500/40 rounded-2xl p-4 space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-violet-300 flex items-center gap-1.5">
                        <FiCamera size={13} /> AI Vision Diagnosis ({aiDiagnosis.confidence}% Match)
                      </span>
                      <span className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-full uppercase ${
                        aiDiagnosis.severity === 'Emergency' ? 'bg-red-500/20 text-red-400 border border-red-500/30' :
                        aiDiagnosis.severity === 'High' ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30' :
                        'bg-blue-500/20 text-blue-400 border border-blue-500/30'
                      }`}>
                        {aiDiagnosis.severity} Severity
                      </span>
                    </div>
                    <p className="text-sm font-bold text-white">{aiDiagnosis.issueTitle}</p>
                    <p className="text-xs text-slate-300 leading-relaxed">{aiDiagnosis.description}</p>
                    {aiDiagnosis.requiredTools?.length > 0 && (
                      <div className="flex flex-wrap gap-1 pt-1">
                        <span className="text-[11px] text-slate-400 flex items-center gap-1"><FiTool size={11} /> Required tools:</span>
                        {aiDiagnosis.requiredTools.map((t, i) => (
                          <span key={i} className="text-[10px] bg-slate-800 text-slate-300 px-2 py-0.5 rounded-md border border-slate-700">{t}</span>
                        ))}
                      </div>
                    )}
                  </motion.div>
                )}

                {/* Description */}
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wide mb-1.5">Describe your issue</label>
                  <textarea
                    rows={4}
                    value={form.description}
                    onChange={e => f('description', e.target.value)}
                    placeholder="E.g. Leaking pipe under bathroom sink or noisy AC unit..."
                    className={`${inputClass} resize-none`}
                  />
                  {aiLoading && (
                    <p className="text-xs text-blue-400 mt-1 flex items-center gap-1">
                      <FiZap size={12} className="animate-pulse" /> AI is categorizing your issue…
                    </p>
                  )}
                  {aiSuggestion && !aiLoading && (
                    <p className="text-xs text-emerald-400 mt-1 flex items-center gap-1">
                      <FiCheck size={12} /> AI detected category: <span className="font-semibold">{aiSuggestion.suggestedCategory?.name}</span> ({aiSuggestion.confidence}%)
                    </p>
                  )}
                </div>

                {/* Category Select */}
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wide mb-1.5">Service Category</label>
                  <select
                    value={form.categoryId}
                    onChange={e => f('categoryId', e.target.value)}
                    className={inputClass}
                  >
                    <option value="">Select category</option>
                    {categories.map(c => (
                      <option key={c._id} value={c._id}>{c.icon} {c.name}</option>
                    ))}
                  </select>
                </div>

                {/* Title */}
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wide mb-1.5">Service Title</label>
                  <input
                    type="text"
                    value={form.serviceTitle}
                    onChange={e => f('serviceTitle', e.target.value)}
                    placeholder="e.g. Fix leaking kitchen tap"
                    className={inputClass}
                  />
                </div>

                {/* Emergency & AI Price Estimator Widget */}
                <div className="bg-slate-900/60 border border-slate-700/50 rounded-2xl p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-slate-300 flex items-center gap-2">
                      <FiAlertCircle className={isEmergency ? 'text-red-400' : 'text-slate-500'} /> Emergency / Same-Day Dispatch
                    </label>
                    <input
                      type="checkbox"
                      checked={isEmergency}
                      onChange={e => setIsEmergency(e.target.checked)}
                      className="w-4 h-4 rounded bg-slate-800 border-slate-700 text-blue-500 focus:ring-blue-500 cursor-pointer"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={runPriceEstimator}
                    className="text-xs text-blue-400 hover:text-blue-300 font-semibold flex items-center gap-1.5"
                  >
                    <TbCurrencyRupee size={13} /> Calculate AI Smart Price Estimate
                  </button>

                  {priceEstimate && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="pt-2 border-t border-slate-800 text-xs space-y-1">
                      <p className="text-slate-400">Recommended Range: <span className="text-emerald-400 font-bold text-sm">{formatINR(priceEstimate.minPrice)} – {formatINR(priceEstimate.maxPrice)}</span></p>
                      {priceEstimate.factors?.map((fac, i) => (
                        <p key={i} className="text-slate-500">• {fac}</p>
                      ))}
                    </motion.div>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wide mb-1.5">Your Budget Estimate (₹ INR)</label>
                  <input
                    type="number"
                    value={form.estimatedCost}
                    onChange={e => f('estimatedCost', e.target.value)}
                    placeholder="e.g. 500"
                    className={inputClass}
                  />
                </div>
              </>
            )}

            {/* STEP 1 — Schedule */}
            {step === 1 && (
              <>
                <h2 className="text-lg font-bold text-white flex items-center gap-2 mb-1">
                  <FiCalendar className="text-blue-400" /> Preferred Schedule
                </h2>
                <p className="text-slate-400 text-xs -mt-2 mb-4">
                  Provider Working Hours: {provider?.workingHours?.start || '09:00'} – {provider?.workingHours?.end || '18:00'}
                </p>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase mb-1.5">Preferred Date</label>
                  <input
                    type="date"
                    min={todayStr}
                    value={form.preferredDate}
                    onChange={e => f('preferredDate', e.target.value)}
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase mb-1.5">Preferred Time Slot</label>
                  <input
                    type="time"
                    value={form.preferredTime}
                    onChange={e => f('preferredTime', e.target.value)}
                    className={inputClass}
                  />
                </div>
              </>
            )}

            {/* STEP 2 — Location */}
            {step === 2 && (
              <>
                <h2 className="text-lg font-bold text-white flex items-center gap-2 mb-1">
                  <FiMapPin className="text-blue-400" /> Service Location
                </h2>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase mb-1.5">House / Flat / Street Address</label>
                  <input
                    type="text"
                    value={form.address}
                    onChange={e => f('address', e.target.value)}
                    placeholder="House No 12, MG Road"
                    className={inputClass}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 uppercase mb-1.5">City</label>
                    <input
                      type="text"
                      value={form.city}
                      onChange={e => f('city', e.target.value)}
                      placeholder="Mangalore"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 uppercase mb-1.5">Pincode</label>
                    <input
                      type="text"
                      value={form.pincode}
                      onChange={e => f('pincode', e.target.value)}
                      placeholder="575001"
                      className={inputClass}
                    />
                  </div>
                </div>
              </>
            )}

            {/* STEP 3 — Review & Confirm */}
            {step === 3 && (
              <>
                <h2 className="text-lg font-bold text-white flex items-center gap-2 mb-3">
                  <FiCheck className="text-blue-400" /> Review & Confirm Booking
                </h2>

                <div className="space-y-3 bg-slate-900/60 border border-slate-700/50 rounded-2xl p-5 text-sm">
                  <div className="flex justify-between py-1 border-b border-slate-800">
                    <span className="text-slate-400">Provider</span>
                    <span className="text-white font-bold">{provider?.name}</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-800">
                    <span className="text-slate-400">Service</span>
                    <span className="text-white font-medium">{form.serviceTitle}</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-800">
                    <span className="text-slate-400">Date & Time</span>
                    <span className="text-white font-medium">{form.preferredDate} at {form.preferredTime}</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-800">
                    <span className="text-slate-400">Address</span>
                    <span className="text-white font-medium">{form.address}, {form.city}</span>
                  </div>
                  <div className="flex justify-between py-1">
                    <span className="text-slate-400">Budget Estimate</span>
                    <span className="text-emerald-400 font-extrabold text-base">{formatINR(form.estimatedCost || provider?.hourlyRate)}</span>
                  </div>
                </div>
              </>
            )}
          </motion.div>
        </AnimatePresence>

        {/* Action Buttons */}
        <div className="flex gap-3 mt-6">
          {step < STEPS.length - 1 ? (
            <button
              onClick={() => setStep(s => s + 1)}
              disabled={!canNext()}
              className="flex-1 bg-gradient-to-r from-blue-600 to-violet-500 text-white py-3.5 rounded-xl font-bold glow-btn disabled:opacity-40 transition-all"
            >
              Continue
            </button>
          ) : (
            <button
              onClick={handleSubmit}
              disabled={submitting}
              className="flex-1 bg-gradient-to-r from-blue-600 to-violet-500 text-white py-3.5 rounded-xl font-bold glow-btn disabled:opacity-50 transition-all flex items-center justify-center gap-2"
            >
              {submitting ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : 'Confirm & Request Service'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}