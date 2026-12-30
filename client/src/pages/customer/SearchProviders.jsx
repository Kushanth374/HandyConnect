import { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { customerAPI, adminAPI, aiAPI } from '../../services/api';
import StarRating from '../../components/common/StarRating';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import UserAvatar from '../../components/common/UserAvatar';
import ProviderMapView from '../../components/customer/ProviderMapView';
import { FiMapPin, FiFilter, FiX, FiList, FiMap, FiCheckCircle, FiBriefcase, FiArrowRight } from 'react-icons/fi';
import { formatINR, formatINRPerHour } from '../../utils/currency';

export default function SearchProviders() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [providers, setProviders] = useState([]);
  const [categories, setCategories] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);
  const [viewMode, setViewMode] = useState('list');
  const [manualCategory, setManualCategory] = useState(Boolean(searchParams.get('category')));

  const [filters, setFilters] = useState({
    category: searchParams.get('category') || '',
    city: searchParams.get('city') || '',
    minRating: '',
    minPrice: '',
    maxPrice: '',
    sortBy: '',
    q: searchParams.get('search') || searchParams.get('q') || '',
  });

  useEffect(() => {
    adminAPI.getCategories().then((res) => setCategories(res.data.data)).catch(() => {});
  }, []);

  // Auto-detect category from search query (e.g., "water leak" -> Plumber)
  useEffect(() => {
    const query = filters.q?.trim();
    if (!query || query.length < 3 || manualCategory) return;

    const timer = setTimeout(() => {
      aiAPI.categorizeRequest(query)
        .then((res) => {
          const suggested = res.data?.data?.suggestedCategory;
          if (suggested?.id) {
            setFilters((prev) => (prev.category === suggested.id ? prev : { ...prev, category: suggested.id }));
          }
        })
        .catch(() => {});
    }, 350);

    return () => clearTimeout(timer);
  }, [filters.q, manualCategory]);

  useEffect(() => {
    fetchProviders();
  }, [filters, searchParams]);

  const fetchProviders = async () => {
    setLoading(true);
    try {
      const params = {};
      Object.entries(filters).forEach(([key, val]) => {
        if (val) params[key === 'q' ? 'search' : key] = val;
      });
      params.page = searchParams.get('page') || 1;
      const res = await customerAPI.searchProviders(params);
      setProviders(res.data.data);
      setPagination(res.data.pagination);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const updateFilter = (key, value) => {
    if (key === 'category') {
      setManualCategory(Boolean(value));
    }
    setFilters((prev) => ({ ...prev, [key]: value }));
    setSearchParams({});
  };

  const clearFilters = () => {
    setManualCategory(false);
    setFilters({ category: '', city: '', minRating: '', minPrice: '', maxPrice: '', sortBy: '', q: '' });
    setSearchParams({});
  };

  const hasActiveFilters = Object.values(filters).some(Boolean);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in space-y-6 text-white">
      <div className="app-card p-6 border border-slate-800/80 shadow-xl bg-slate-900/60 backdrop-blur-md space-y-4">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2">
              Find Service Providers
              <span className="text-[11px] font-extrabold px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                Live Network
              </span>
            </h1>
            <p className="text-slate-400 text-sm mt-1">
              {pagination ? `${pagination.total} verified provider${pagination.total !== 1 ? 's' : ''} available in your city` : 'Search results'}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="bg-slate-950 p-1 rounded-full border border-slate-800 flex items-center gap-1">
              <button
                onClick={() => setViewMode('list')}
                className={`px-4 py-1.5 rounded-full text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                  viewMode === 'list' ? 'bg-gradient-to-r from-orange-600 to-amber-500 text-white shadow-lg shadow-orange-500/25' : 'text-slate-400 hover:text-white'
                }`}
              >
                <FiList size={14} /> List
              </button>
              <button
                onClick={() => setViewMode('map')}
                className={`px-4 py-1.5 rounded-full text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                  viewMode === 'map' ? 'bg-gradient-to-r from-orange-600 to-amber-500 text-white shadow-lg shadow-orange-500/25' : 'text-slate-400 hover:text-white'
                }`}
              >
                <FiMap size={14} /> Map
              </button>
            </div>

            <button
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center gap-2 px-4 py-2 border border-slate-700/80 bg-slate-900/80 hover:bg-slate-800 rounded-full text-xs font-bold text-slate-200 hover:border-slate-500 transition-colors cursor-pointer"
            >
              <FiFilter size={16} /> Filters
              {hasActiveFilters && <span className="bg-blue-500/20 text-orange-400 px-2 py-0.5 rounded-full text-[10px] font-extrabold border border-orange-500/30">Active</span>}
            </button>
          </div>
        </div>

        {/* 1-Click Quick Filter Chips */}
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-800/60">
          <span className="text-xs text-slate-400 font-bold uppercase tracking-wider mr-1">Quick Filters:</span>
          <button
            onClick={() => updateFilter('minRating', filters.minRating === '4' ? '' : '4')}
            className={`px-3 py-1 rounded-full text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
              filters.minRating === '4'
                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 shadow-sm'
                : 'bg-slate-950 text-slate-400 border border-slate-800 hover:border-slate-700 hover:text-slate-200'
            }`}
          >
            ⭐ 4.0+ High Rated
          </button>

          <button
            onClick={() => updateFilter('maxPrice', filters.maxPrice === '500' ? '' : '500')}
            className={`px-3 py-1 rounded-full text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
              filters.maxPrice === '500'
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 shadow-sm'
                : 'bg-slate-950 text-slate-400 border border-slate-800 hover:border-slate-700 hover:text-slate-200'
            }`}
          >
            💰 Budget (Under ₹500/hr)
          </button>

          <button
            onClick={() => updateFilter('sortBy', filters.sortBy === 'rating' ? '' : 'rating')}
            className={`px-3 py-1 rounded-full text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
              filters.sortBy === 'rating'
                ? 'bg-blue-500/20 text-orange-300 border border-orange-500/40 shadow-sm'
                : 'bg-slate-950 text-slate-400 border border-slate-800 hover:border-slate-700 hover:text-slate-200'
            }`}
          >
            🔥 Top Recommended
          </button>

          {hasActiveFilters && (
            <button
              onClick={clearFilters}
              className="text-xs text-rose-400 hover:text-rose-300 font-bold underline ml-auto cursor-pointer"
            >
              Reset Filters
            </button>
          )}
        </div>
      </div>

      {showFilters && (
        <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="app-card p-6 overflow-hidden border border-slate-800/80 bg-slate-900/40">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-bold text-white text-base">Filter Search</h3>
            {hasActiveFilters && (
              <button onClick={clearFilters} className="text-xs text-rose-400 hover:text-rose-300 flex items-center gap-1 font-bold">
                <FiX size={14} /> Clear All
              </button>
            )}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              { label: 'Category', type: 'select', key: 'category', options: [{ value: '', label: 'All Categories' }, ...categories.map((c) => ({ value: c._id, label: `${c.icon} ${c.name}` }))] },
              { label: 'City', type: 'text', key: 'city', placeholder: 'e.g. Mangalore' },
              { label: 'Min Rating', type: 'select', key: 'minRating', options: [{ value: '', label: 'Any Rating' }, { value: '4', label: '4+ Stars' }, { value: '3', label: '3+ Stars' }] },
              { label: 'Min Price (₹/hr)', type: 'number', key: 'minPrice', placeholder: '100' },
              { label: 'Max Price (₹/hr)', type: 'number', key: 'maxPrice', placeholder: '1000' },
              { label: 'Sort By', type: 'select', key: 'sortBy', options: [{ value: '', label: 'Default' }, { value: 'rating', label: 'Highest Rated' }, { value: 'price_low', label: 'Price: Low to High' }, { value: 'price_high', label: 'Price: High to Low' }] },
            ].map((field) => (
              <div key={field.key}>
                <label className="block text-xs font-semibold text-slate-300 uppercase mb-1.5">{field.label}</label>
                {field.type === 'select' ? (
                  <select value={filters[field.key]} onChange={(e) => updateFilter(field.key, e.target.value)} className="app-input px-4 py-2.5 text-sm bg-slate-950 text-white">
                    {field.options.map((opt) => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
                  </select>
                ) : (
                  <input type={field.type} value={filters[field.key]} onChange={(e) => updateFilter(field.key, e.target.value)} placeholder={field.placeholder} className="app-input px-4 py-2.5 text-sm" />
                )}
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {viewMode === 'map' && <ProviderMapView providers={providers} />}

      {loading ? (
        <LoadingSpinner />
      ) : providers.length === 0 ? (
        <div className="app-card p-12 text-center border border-slate-800">
          <p className="text-slate-400 text-base">No providers found matching your criteria.</p>
          {hasActiveFilters && <button onClick={clearFilters} className="mt-3 app-link text-xs font-bold">Clear filters</button>}
        </div>
      ) : (
        <>
          <div className="space-y-4">
            {providers.map((provider, index) => (
              <Link key={provider._id} to={`/provider/${provider._id}`} className="group block">
                <motion.div
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: index * 0.04 }}
                  whileHover={{ y: -2 }}
                  className="app-card p-5 border border-slate-800/80 bg-slate-900/50 hover:bg-slate-900/90 hover:border-orange-500/50 hover:shadow-xl hover:shadow-orange-500/5 transition-all duration-300 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5"
                >
                  {/* Left Section: Avatar + Information */}
                  <div className="flex items-center gap-4 min-w-0 flex-1">
                    <UserAvatar
                      user={provider}
                      size="lg"
                      showStatus={true}
                      isAvailable={provider.isAvailable}
                    />

                    <div className="min-w-0 flex-1 space-y-1.5">
                      {/* Name & Business */}
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-bold text-white text-lg group-hover:text-orange-400 transition-colors tracking-tight flex items-center gap-1.5">
                          {provider.name}
                          {provider.verificationStatus === 'approved' && (
                            <FiCheckCircle className="text-orange-400 shrink-0" size={17} title="Verified Service Provider" />
                          )}
                        </h3>
                        {provider.businessName && (
                          <span className="text-xs text-slate-400 font-medium truncate max-w-xs">
                            • {provider.businessName}
                          </span>
                        )}
                      </div>

                      {/* Location & Meta info */}
                      <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400">
                        <span className="flex items-center gap-1 text-slate-300 font-medium">
                          <FiMapPin size={14} className="text-orange-400" />
                          {provider.city}{provider.area ? `, ${provider.area}` : ''}
                        </span>
                        {provider.experience > 0 && (
                          <span className="flex items-center gap-1 text-slate-400">
                            <FiBriefcase size={13} className="text-slate-500" />
                            {provider.experience} yrs exp
                          </span>
                        )}
                        {provider.averageRating > 0 && (
                          <div className="flex items-center gap-1.5 bg-amber-500/10 border border-amber-500/20 px-2 py-0.5 rounded-md text-amber-400 font-bold text-[11px]">
                            <StarRating rating={provider.averageRating} size={13} showValue={false} />
                            <span>{provider.averageRating.toFixed(1)}</span>
                            {provider.totalReviews > 0 && <span className="text-slate-400 font-normal">({provider.totalReviews})</span>}
                          </div>
                        )}
                      </div>

                      {/* Service Category Pills */}
                      {provider.serviceCategories?.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 pt-0.5">
                          {provider.serviceCategories.map((cat) => (
                            <span key={cat._id} className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-blue-500/10 text-orange-400 border border-orange-500/20 flex items-center gap-1">
                              <span>{cat.icon}</span> {cat.name}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Right Section: Price & CTA */}
                  <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-2.5 shrink-0 w-full sm:w-auto border-t sm:border-t-0 border-slate-800/80 pt-3 sm:pt-0">
                    <div className="text-left sm:text-right">
                      <span className="text-xl font-black text-emerald-400 tracking-tight">{formatINR(provider.hourlyRate)}</span>
                      <span className="text-xs text-slate-400 font-normal">/hr</span>
                    </div>
                    <span className="inline-flex items-center gap-1.5 px-4 py-2 bg-orange-600/20 text-orange-300 border border-orange-500/30 rounded-full text-xs font-bold group-hover:bg-orange-600 group-hover:text-white group-hover:shadow-lg group-hover:shadow-orange-600/30 transition-all duration-200">
                      View Profile <FiArrowRight size={13} className="group-hover:translate-x-0.5 transition-transform" />
                    </span>
                  </div>
                </motion.div>
              </Link>
            ))}
          </div>

          {pagination && pagination.pages > 1 && (
            <div className="flex justify-center gap-2 mt-8">
              {Array.from({ length: pagination.pages }, (_, i) => i + 1).map((page) => (
                <button
                  key={page}
                  onClick={() => setSearchParams({ page })}
                  className={`w-10 h-10 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                    page === Number(pagination.page) ? 'bg-orange-600 text-white shadow-lg shadow-orange-600/30' : 'bg-slate-900 border border-slate-800 text-slate-400 hover:bg-slate-800 hover:text-white'
                  }`}
                >
                  {page}
                </button>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}

