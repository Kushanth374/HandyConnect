import { useState, useEffect } from 'react';
import { providerAPI, adminAPI } from '../../services/api';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { FiPlus, FiTrash2, FiTag, FiDollarSign, FiX } from 'react-icons/fi';
import { toast } from 'react-toastify';

export default function ServiceCharges() {
  const [charges, setCharges] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    serviceName: '',
    categoryId: '',
    description: '',
    basePrice: '',
    unit: 'visit',
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [cRes, catRes] = await Promise.all([
        providerAPI.getServiceCharges(),
        adminAPI.getCategories(),
      ]);
      setCharges(cRes.data.data || []);
      setCategories(catRes.data.data || []);
      if (catRes.data.data?.length > 0) {
        setForm((prev) => ({ ...prev, categoryId: catRes.data.data[0]._id }));
      }
    } catch (err) {
      toast.error('Failed to load service charges');
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await providerAPI.addServiceCharge({
        ...form,
        basePrice: Number(form.basePrice),
      });
      toast.success('Service charge item added!');
      setModalOpen(false);
      setForm({
        serviceName: '',
        categoryId: categories[0]?._id || '',
        description: '',
        basePrice: '',
        unit: 'visit',
      });
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add item');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this service price item?')) return;
    try {
      await providerAPI.deleteServiceCharge(id);
      toast.success('Service charge deleted');
      setCharges((prev) => prev.filter((c) => c._id !== id));
    } catch (err) {
      toast.error('Failed to delete item');
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <FiTag className="text-orange-400" /> Service Pricing Catalog
          </h1>
          <p className="text-sm text-slate-400">Set transparent itemized rates for customer reference</p>
        </div>

        <button
          onClick={() => setModalOpen(true)}
          className="px-5 py-2.5 bg-orange-600 hover:bg-orange-500 text-white rounded-xl text-sm font-semibold shadow-lg shadow-orange-600/20 flex items-center gap-2 transition-all cursor-pointer self-start sm:self-auto"
        >
          <FiPlus size={18} /> Add Price Item
        </button>
      </div>

      {charges.length === 0 ? (
        <div className="bg-slate-800/30 border border-slate-700/50 rounded-2xl p-12 text-center max-w-lg mx-auto">
          <FiDollarSign size={48} className="mx-auto text-slate-600 mb-3" />
          <h3 className="text-lg font-bold text-white mb-1">No Custom Price Items Yet</h3>
          <p className="text-sm text-slate-400 mb-6">Create standard pricing (e.g. Tap Replacement ₹350, AC Filter Clean ₹500) to attract more customers.</p>
          <button
            onClick={() => setModalOpen(true)}
            className="px-5 py-2.5 bg-orange-600 hover:bg-orange-500 text-white rounded-xl text-sm font-medium transition-colors cursor-pointer"
          >
            Create First Item
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {charges.map((item) => (
            <div
              key={item._id}
              className="bg-slate-800/40 backdrop-blur-sm border border-slate-700/60 rounded-2xl p-5 relative group hover:border-slate-600 transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-2">
                  <span className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-blue-500/10 text-orange-400 border border-orange-500/20">
                    {item.categoryId?.name || 'General'}
                  </span>
                  <button
                    onClick={() => handleDelete(item._id)}
                    className="p-1.5 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500 hover:text-white transition-colors cursor-pointer"
                    title="Delete item"
                  >
                    <FiTrash2 size={14} />
                  </button>
                </div>
                <h4 className="font-bold text-white text-base mb-1">{item.serviceName}</h4>
                <p className="text-xs text-slate-400 mb-4 line-clamp-2">{item.description || 'Standard service offering.'}</p>
              </div>

              <div className="pt-3 border-t border-slate-700/50 flex items-baseline justify-between">
                <span className="text-xs text-slate-500 capitalize">{item.unit?.replace('_', ' ')}</span>
                <span className="text-lg font-extrabold text-emerald-400">₹{item.basePrice?.toLocaleString()}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Modal */}
      {modalOpen && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-md flex items-center justify-center z-50 p-4 animate-fade-in">
          <div className="bg-slate-900 border border-slate-700/80 rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
            <div className="p-5 border-b border-slate-800 flex items-center justify-between bg-slate-800/40">
              <h3 className="font-bold text-white text-base">Add Service Price Item</h3>
              <button
                onClick={() => setModalOpen(false)}
                className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white flex items-center justify-center transition-colors"
              >
                <FiX size={18} />
              </button>
            </div>

            <form onSubmit={handleCreate} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Service Title</label>
                <input
                  type="text"
                  value={form.serviceName}
                  onChange={(e) => setForm({ ...form, serviceName: e.target.value })}
                  placeholder="e.g. Pipe Leak Repair"
                  className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-sm text-white focus:outline-none focus:border-orange-500"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Category</label>
                  <select
                    value={form.categoryId}
                    onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
                    className="w-full px-3 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-sm text-white focus:outline-none"
                    required
                  >
                    {categories.map((c) => (
                      <option key={c._id} value={c._id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Pricing Unit</label>
                  <select
                    value={form.unit}
                    onChange={(e) => setForm({ ...form, unit: e.target.value })}
                    className="w-full px-3 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-sm text-white focus:outline-none"
                  >
                    <option value="visit">Per Visit</option>
                    <option value="hour">Per Hour</option>
                    <option value="fixed">Fixed Rate</option>
                    <option value="sqft">Per Sqft</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Price (INR)</label>
                <input
                  type="number"
                  min="0"
                  value={form.basePrice}
                  onChange={(e) => setForm({ ...form, basePrice: e.target.value })}
                  placeholder="e.g. 500"
                  className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-sm text-white focus:outline-none focus:border-orange-500 font-bold text-emerald-400"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Description</label>
                <textarea
                  rows={2}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Includes inspection and initial standard parts..."
                  className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-sm text-white focus:outline-none focus:border-orange-500 resize-none"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="flex-1 py-2.5 border border-slate-700 rounded-xl text-sm font-medium text-slate-400 hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 py-2.5 bg-orange-600 hover:bg-orange-500 text-white rounded-xl text-sm font-semibold transition-colors shadow-md shadow-orange-600/20"
                >
                  {submitting ? 'Adding...' : 'Add Item'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
