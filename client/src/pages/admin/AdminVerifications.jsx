import { useEffect, useState } from 'react';
import { adminAPI } from '../../services/api';
import { toast } from 'react-toastify';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { FiCheck, FiX, FiEye, FiFile } from 'react-icons/fi';

export default function AdminVerifications() {
  const [providers, setProviders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('pending');
  const [detailModal, setDetailModal] = useState(null);
  const [rejectModal, setRejectModal] = useState(null);
  const [rejectionReason, setRejectionReason] = useState('');

  useEffect(() => { fetchProviders(); }, [filter]);

  const fetchProviders = async () => {
    setLoading(true);
    try {
      const res = await adminAPI.getVerifications({ status: filter });
      setProviders(res.data.data);
    } catch { toast.error('Failed to load'); }
    finally { setLoading(false); }
  };

  const handleAction = async (id, status, reason) => {
    try {
      await adminAPI.updateVerification(id, { status, rejectionReason: reason || '' });
      toast.success(`Provider ${status}`);
      setDetailModal(null);
      setRejectModal(null);
      setRejectionReason('');
      fetchProviders();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 text-white animate-fade-in space-y-6">
      <h1 className="text-2xl font-bold text-white mb-4">Provider Verifications</h1>

      <div className="flex gap-2 mb-6">
        {['pending', 'approved', 'rejected'].map(s => (
          <button key={s} onClick={() => setFilter(s)}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${filter === s ? 'bg-orange-600 text-white shadow-md' : 'bg-slate-900 border border-slate-800 text-slate-400 hover:bg-slate-800 hover:text-white'
              }`}>
            {s.charAt(0).toUpperCase() + s.slice(1)}
          </button>
        ))}
      </div>

      {loading ? <LoadingSpinner /> : providers.length === 0 ? (
        <p className="text-center py-16 text-slate-500 bg-slate-900/40 border border-slate-800 rounded-2xl">No {filter} requests.</p>
      ) : (
        <div className="space-y-3">
          {providers.map(p => (
            <div key={p._id} className="app-card p-5 flex flex-col sm:flex-row justify-between gap-4 border border-slate-800">
              <div>
                <h3 className="font-bold text-white text-base">{p.name}</h3>
                <p className="text-xs text-slate-400 mt-0.5">{p.businessName || 'No business name'} • {p.city}</p>
                <p className="text-xs text-slate-400 mt-1">
                  Categories: <span className="text-slate-200 font-semibold">{p.serviceCategories?.map(c => c.name).join(', ') || 'None'}</span>
                </p>
                <p className="text-[10px] text-slate-500 mt-1">Applied: {new Date(p.createdAt).toLocaleDateString()}</p>
              </div>

              <div className="flex items-center gap-2">
                <button onClick={() => setDetailModal(p)} className="p-2 text-slate-400 hover:text-white border border-slate-700 bg-slate-900 rounded-xl" title="View Details">
                  <FiEye size={16} />
                </button>
                {filter === 'pending' && (
                  <>
                    <button onClick={() => handleAction(p._id, 'approved')}
                      className="p-2 text-white bg-emerald-600 rounded-xl hover:bg-emerald-500 shadow-md shadow-emerald-600/20 cursor-pointer" title="Approve">
                      <FiCheck size={16} />
                    </button>
                    <button onClick={() => { setRejectModal(p._id); setDetailModal(null); }}
                      className="p-2 text-white bg-rose-600 rounded-xl hover:bg-rose-500 shadow-md cursor-pointer" title="Reject">
                      <FiX size={16} />
                    </button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Detail Modal */}
      {detailModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center z-50 p-4">
          <div className="bg-slate-900 border border-slate-700/80 rounded-2xl p-6 w-full max-w-lg max-h-[80vh] overflow-y-auto text-white space-y-3">
            <h3 className="text-lg font-bold text-white mb-2">Provider Details</h3>
            <div className="space-y-1.5 text-xs text-slate-300">
              <p><span className="text-slate-500 font-semibold uppercase">Name:</span> {detailModal.name}</p>
              <p><span className="text-slate-500 font-semibold uppercase">Email:</span> {detailModal.email}</p>
              <p><span className="text-slate-500 font-semibold uppercase">Phone:</span> {detailModal.phone}</p>
              <p><span className="text-slate-500 font-semibold uppercase">Business:</span> {detailModal.businessName || 'N/A'}</p>
              <p><span className="text-slate-500 font-semibold uppercase">City:</span> {detailModal.city}</p>
              <p><span className="text-slate-500 font-semibold uppercase">Hourly Rate:</span> ₹{detailModal.hourlyRate}</p>
            </div>

            {detailModal.verificationDocuments?.length > 0 && (
              <div className="mt-4 pt-3 border-t border-slate-800">
                <h4 className="font-semibold text-white text-xs mb-2 uppercase">Uploaded Verification Documents</h4>
                <div className="space-y-2">
                  {detailModal.verificationDocuments.map((doc, i) => (
                    <a key={i} href={doc.url} target="_blank" rel="noopener noreferrer"
                      className="flex items-center gap-2 text-xs text-orange-400 hover:underline">
                      <FiFile size={14} /> {doc.name}
                    </a>
                  ))}
                </div>
              </div>
            )}

            <button onClick={() => setDetailModal(null)} className="mt-6 w-full py-2.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white rounded-xl text-xs font-semibold">Close</button>
          </div>
        </div>
      )}

      {/* Reject Modal */}
      {rejectModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center z-50 p-4">
          <div className="bg-slate-900 border border-slate-700/80 rounded-2xl p-6 w-full max-w-sm space-y-3 text-white">
            <h3 className="text-lg font-bold text-white">Reject Provider</h3>
            <textarea rows={3} value={rejectionReason} onChange={(e) => setRejectionReason(e.target.value)}
              placeholder="Reason for rejection..."
              className="w-full p-3 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white outline-none focus:border-rose-500 resize-none" />
            <div className="flex gap-3 pt-2">
              <button onClick={() => { setRejectModal(null); setRejectionReason(''); }} className="flex-1 py-2.5 border border-slate-700 rounded-xl text-xs font-semibold text-slate-400 hover:bg-slate-800">Cancel</button>
              <button onClick={() => handleAction(rejectModal, 'rejected', rejectionReason)} className="flex-1 py-2.5 bg-rose-600 hover:bg-rose-500 text-white rounded-xl text-xs font-bold shadow-md">Reject</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}