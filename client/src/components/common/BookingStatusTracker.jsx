import React from 'react';
import { motion } from 'framer-motion';
import { FiClock, FiCheckCircle, FiNavigation, FiTool, FiDollarSign, FiCheck } from 'react-icons/fi';

const STAGES = [
  { key: 'pending', label: 'Booking Placed', desc: 'Awaiting provider confirmation', icon: FiClock },
  { key: 'confirmed', label: 'Job Accepted', desc: 'Provider confirmed appointment', icon: FiCheckCircle },
  { key: 'en_route', label: 'En Route', desc: 'Technician is heading to location', icon: FiNavigation },
  { key: 'in_progress', label: 'Work In Progress', desc: 'Repair / service under execution', icon: FiTool },
  { key: 'completed', label: 'Completed & Paid', desc: 'Work finished & verified', icon: FiDollarSign },
];

export default function BookingStatusTracker({
  status = 'pending',
  isProvider = false,
  onUpdateStatus,
  updatedAt,
}) {
  const getStageIndex = (currentStatus) => {
    switch (currentStatus) {
      case 'pending': return 0;
      case 'accepted':
      case 'confirmed': return 1;
      case 'en_route': return 2;
      case 'in_progress': return 3;
      case 'completed': return 4;
      case 'cancelled': return -1;
      default: return 0;
    }
  };

  const currentIndex = getStageIndex(status);
  const isCancelled = status === 'cancelled';

  return (
    <div className="w-full bg-slate-900/90 border border-slate-800 rounded-3xl p-6 shadow-xl backdrop-blur-md">
      {/* Tracker Header */}
      <div className="flex items-center justify-between pb-4 border-b border-slate-800 mb-6">
        <div>
          <h3 className="text-lg font-bold font-display text-white flex items-center space-x-2">
            <span>Live Service Tracker</span>
            {!isCancelled && (
              <span className="flex h-2.5 w-2.5 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500" />
              </span>
            )}
          </h3>
          <p className="text-xs text-slate-400">Track real-time progress of your requested service</p>
        </div>

        <div className="text-right">
          <span className={`inline-block px-3 py-1 text-xs font-bold rounded-full uppercase tracking-wider ${
            isCancelled
              ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
              : currentIndex === 4
              ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
              : 'bg-indigo-500/20 text-orange-400 border border-orange-500/30'
          }`}>
            {status.replace('_', ' ')}
          </span>
        </div>
      </div>

      {/* Cancelled State Notice */}
      {isCancelled ? (
        <div className="p-4 bg-rose-500/10 border border-rose-500/20 rounded-2xl text-center text-rose-300 text-sm">
          This booking has been cancelled.
        </div>
      ) : (
        /* Progress Timeline Bar */
        <div className="relative">
          {/* Progress Connecting Line */}
          <div className="absolute top-5 left-6 right-6 h-1 bg-slate-800 z-0">
            <motion.div
              className="h-full bg-gradient-to-r from-indigo-500 via-blue-500 to-emerald-400"
              initial={{ width: '0%' }}
              animate={{ width: `${(currentIndex / 4) * 100}%` }}
              transition={{ duration: 0.5, ease: 'easeOut' }}
            />
          </div>

          {/* Timeline Nodes */}
          <div className="relative z-10 flex items-center justify-between">
            {STAGES.map((stage, idx) => {
              const Icon = stage.icon;
              const isDone = idx <= currentIndex;
              const isCurrent = idx === currentIndex;

              return (
                <div key={stage.key} className="flex flex-col items-center group">
                  <motion.div
                    whileHover={{ scale: 1.1 }}
                    className={`w-10 h-10 rounded-full flex items-center justify-center transition-all border-2 ${
                      isCurrent
                        ? 'bg-orange-600 border-indigo-400 text-white shadow-lg shadow-orange-500/50 ring-4 ring-indigo-500/20'
                        : isDone
                        ? 'bg-slate-800 border-emerald-400 text-emerald-400'
                        : 'bg-slate-900 border-slate-800 text-slate-600'
                    }`}
                  >
                    {isDone && idx < currentIndex ? (
                      <FiCheck className="text-lg text-emerald-400" />
                    ) : (
                      <Icon className="text-lg" />
                    )}
                  </motion.div>

                  <div className="mt-3 text-center">
                    <div className={`text-xs font-bold ${isCurrent ? 'text-amber-300' : isDone ? 'text-slate-200' : 'text-slate-500'}`}>
                      {stage.label}
                    </div>
                    <div className="text-[10px] text-slate-500 hidden sm:block max-w-[100px] mt-0.5 leading-tight">
                      {stage.desc}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Provider Interactive Control Buttons */}
      {isProvider && !isCancelled && currentIndex < 4 && onUpdateStatus && (
        <div className="mt-6 pt-4 border-t border-slate-800/80 flex items-center justify-end space-x-3">
          <span className="text-xs text-slate-400 font-semibold mr-auto">Update Status:</span>

          {currentIndex === 0 && (
            <button
              onClick={() => onUpdateStatus('confirmed')}
              className="py-2 px-4 bg-orange-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl transition-all shadow-md shadow-indigo-600/30"
            >
              Accept Booking
            </button>
          )}

          {currentIndex === 1 && (
            <button
              onClick={() => onUpdateStatus('en_route')}
              className="py-2 px-4 bg-orange-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl transition-all shadow-md shadow-orange-600/30 flex items-center space-x-1"
            >
              <FiNavigation className="text-sm" />
              <span>Mark En Route</span>
            </button>
          )}

          {currentIndex === 2 && (
            <button
              onClick={() => onUpdateStatus('in_progress')}
              className="py-2 px-4 bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold rounded-xl transition-all shadow-md shadow-purple-600/30 flex items-center space-x-1"
            >
              <FiTool className="text-sm" />
              <span>Start Work</span>
            </button>
          )}

          {currentIndex === 3 && (
            <button
              onClick={() => onUpdateStatus('completed')}
              className="py-2 px-4 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl transition-all shadow-md shadow-emerald-600/30 flex items-center space-x-1"
            >
              <FiDollarSign className="text-sm" />
              <span>Mark Completed & Request Payment</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
}
