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
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Provider Verifications</h1>

      <div className="flex gap-2 mb-6">
        {['pending', 'approved', 'rejected'].map(s => (
          <button key={s} onClick={() => setFilter(s)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${filter === s ? 'bg-teal-600 text-white' : 'bg-white border border-gray-300 text-gray-600 hover:bg-gray-50'
              }`}>
            {s.charAt(0).toUpperCase() + s.slice(1)}
          </button>
        ))}
      </div>

      {loading ? <LoadingSpinner /> : providers.length === 0 ? (
        <p className="text-center py-16 text-gray-400">No {filter} requests.</p>
      ) : (
        <div className="space-y-3">
          {providers.map(p => (
            <div key={p._id} className="bg-white rounded-xl border border-gray-200 p-5 flex flex-col sm:flex-row justify-between gap-4">
              <div>
                <h3 className="font-semibold text-gray-900">{p.name}</h3>
                <p className="text-sm text-gray-500">{p.businessName || 'No business name'} • {p.city}</p>
                <p className="text-sm text-gray-400 mt-1">
                  Categories: {p.serviceCategories?.map(c => c.name).join(', ') || 'None'}
                </p>
                <p className="text-xs text-gray-400 mt-1">Applied: {new Date(p.createdAt).toLocaleDateString()}</p>
              </div>

              <div className="flex items-center gap-2">
                <button onClick={() => setDetailModal(p)} className="p-2 text-gray-400 hover:text-gray-600 border border-gray-200 rounded-lg" title="View Details">
                  <FiEye size={16} />
                </button>
                {filter === 'pending' && (
                  <>
                    <button onClick={() => handleAction(p._id, 'approved')}
                      className="p-2 text-white bg-green-600 rounded-lg hover:bg-green-700" title="Approve">
                      <FiCheck size={16} />
                    </button>
                    <button onClick={() => { setRejectModal(p._id); setDetailModal(null); }}
                      className="p-2 text-white bg-red-600 rounded-lg hover:bg-red-700" title="Reject">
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
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-lg max-h-[80vh] overflow-y-auto">
            <h3 className="text-lg font-bold text-gray-900 mb-4">Provider Details</h3>
            <div className="space-y-2 text-sm">
              <p><span className="text-gray-500">Name:</span> {detailModal.name}</p>
              <p><span className="text-gray-500">Email:</span> {detailModal.email}</p>
              <p><span className="text-gray-500">Phone:</span> {detailModal.phone}</p>
              <p><span className="text-gray-500">Business:</span> {detailModal.businessName || 'N/A'}</p>
              <p><span className="text-gray-500">City:</span> {detailModal.city}, {detailModal.area}</p>
              <p><span className="text-gray-500">Experience:</span> {detailModal.experience} years</p>
              <p><span className="text-gray-500">Hourly Rate:</span> ₹{detailModal.hourlyRate}</p>
              <p><span className="text-gray-500">Skills:</span> {detailModal.skills?.join(', ') || 'None'}</p>
              <p><span className="text-gray-500">Description:</span> {detailModal.description || 'N/A'}</p>
            </div>

            {detailModal.verificationDocuments?.length > 0 && (
              <div className="mt-4">
                <h4 className="font-medium text-gray-700 text-sm mb-2">Documents</h4>
                <div className="space-y-2">
                  {detailModal.verificationDocuments.map((doc, i) => (
                    <a key={i} href={doc.url} target="_blank" rel="noopener noreferrer"
                      className="flex items-center gap-2 text-sm text-teal-600 hover:underline">
                      <FiFile size={14} /> {doc.name}
                    </a>
                  ))}
                </div>
              </div>
            )}

            <button onClick={() => setDetailModal(null)} className="mt-6 w-full py-2.5 border border-gray-300 rounded-lg text-sm font-medium hover:bg-gray-50">Close</button>
          </div>
        </div>
      )}

      {/* Reject Modal */}
      {rejectModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-sm">
            <h3 className="text-lg font-bold text-gray-900 mb-4">Reject Provider</h3>
            <textarea rows={3} value={rejectionReason} onChange={(e) => setRejectionReason(e.target.value)}
              placeholder="Reason for rejection..."
              className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-teal-500 resize-none mb-4" />
            <div className="flex gap-3">
              <button onClick={() => { setRejectModal(null); setRejectionReason(''); }} className="flex-1 py-2.5 border border-gray-300 rounded-lg text-sm font-medium hover:bg-gray-50">Cancel</button>
              <button onClick={() => handleAction(rejectModal, 'rejected', rejectionReason)} className="flex-1 py-2.5 bg-red-600 text-white rounded-lg text-sm font-medium hover:bg-red-700">Reject</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}