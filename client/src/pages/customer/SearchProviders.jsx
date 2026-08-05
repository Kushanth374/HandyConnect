import { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { customerAPI, adminAPI } from '../../services/api';
import StarRating from '../../components/common/StarRating';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ProviderMap from '../../components/customer/ProviderMap';
import { FiMapPin, FiFilter, FiX, FiList, FiMap } from 'react-icons/fi';
import { formatINR, formatINRPerHour } from '../../utils/currency';

export default function SearchProviders() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [providers, setProviders] = useState([]);
  const [categories, setCategories] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);
  const [viewMode, setViewMode] = useState('list');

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
    setFilters((prev) => ({ ...prev, [key]: value }));
    setSearchParams({});
  };

  const clearFilters = () => {
    setFilters({ category: '', city: '', minRating: '', minPrice: '', maxPrice: '', sortBy: '', q: '' });
    setSearchParams({});
  };

  const hasActiveFilters = Object.values(filters).some(Boolean);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in space-y-6 app-shell">
      <div className="app-card p-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-2xl font-bold text-[#202124]">Find Service Providers</h1>
            <p className="text-[#5F6368] text-sm mt-1">
              {pagination ? `${pagination.total} provider${pagination.total !== 1 ? 's' : ''} found` : 'Search results'}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="bg-[#F8F9FA] p-1 rounded-full border border-slate-200 flex items-center gap-1">
              <button
                onClick={() => setViewMode('list')}
                className={`px-3 py-1.5 rounded-full text-xs font-medium flex items-center gap-1.5 transition-all cursor-pointer ${viewMode === 'list' ? 'bg-[#4285F4] text-white shadow-sm' : 'text-[#5F6368]'}`}
              >
                <FiList size={14} /> List
              </button>
              <button
                onClick={() => setViewMode('map')}
                className={`px-3 py-1.5 rounded-full text-xs font-medium flex items-center gap-1.5 transition-all cursor-pointer ${viewMode === 'map' ? 'bg-[#4285F4] text-white shadow-sm' : 'text-[#5F6368]'}`}
              >
                <FiMap size={14} /> Map
              </button>
            </div>

            <button onClick={() => setShowFilters(!showFilters)} className="flex items-center gap-2 px-4 py-2 border border-slate-200 bg-white rounded-full text-xs font-medium text-[#3C4043] hover:bg-slate-50 transition-colors cursor-pointer">
              <FiFilter size={16} /> Filters
              {hasActiveFilters && <span className="bg-[#E8F0FE] text-[#4285F4] px-2 py-0.5 rounded-full text-xs">Active</span>}
            </button>
          </div>
        </div>
      </div>

      {showFilters && (
        <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="app-card p-6 overflow-hidden">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-semibold text-[#202124]">Filters</h3>
            {hasActiveFilters && <button onClick={clearFilters} className="text-sm text-[#EA4335] hover:underline flex items-center gap-1"><FiX size={14} /> Clear All</button>}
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
                <label className="block text-sm font-medium text-[#3C4043] mb-2">{field.label}</label>
                {field.type === 'select' ? (
                  <select value={filters[field.key]} onChange={(e) => updateFilter(field.key, e.target.value)} className="app-input px-4 py-3">
                    {field.options.map((opt) => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
                  </select>
                ) : (
                  <input type={field.type} value={filters[field.key]} onChange={(e) => updateFilter(field.key, e.target.value)} placeholder={field.placeholder} className="app-input px-4 py-3" />
                )}
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {viewMode === 'map' && providers.length > 0 && <ProviderMap providers={providers} />}

      {loading ? (
        <LoadingSpinner />
      ) : providers.length === 0 ? (
        <div className="app-card p-12 text-center">
          <p className="text-[#5F6368] text-lg">No providers found.</p>
          {hasActiveFilters && <button onClick={clearFilters} className="mt-3 app-link text-sm font-medium">Clear filters</button>}
        </div>
      ) : (
        <>
          <div className="grid gap-4">
            {providers.map((provider, index) => (
              <Link key={provider._id} to={`/provider/${provider._id}`} className="group">
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: index * 0.05 }}
                  whileHover={{ y: -4 }}
                  className="app-card p-5 transition-all duration-200 flex flex-col sm:flex-row gap-4 cursor-pointer h-full hover:shadow-md"
                >
                  <div className="w-16 h-16 bg-[#4285F4] rounded-2xl flex items-center justify-center shrink-0 text-2xl font-bold text-white shadow-sm">
                    {provider.name?.charAt(0)?.toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <h3 className="font-semibold text-[#202124] text-lg">{provider.name}</h3>
                      {provider.businessName && <span className="text-sm text-[#5F6368]">• {provider.businessName}</span>}
                    </div>
                    <div className="flex flex-wrap items-center gap-3 text-sm text-[#5F6368] mb-3">
                      <span className="flex items-center gap-1"><FiMapPin size={14} />{provider.city}, {provider.area}</span>
                      <span>{provider.experience} yrs exp</span>
                      <span>{formatINRPerHour(provider.hourlyRate)}</span>
                      {provider.totalReviews > 0 && <StarRating rating={provider.averageRating} size={14} />}
                    </div>
                    {provider.serviceCategories?.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {provider.serviceCategories.map((cat, catIndex) => (
                          <span key={cat._id} className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                            ['bg-[#E8F0FE] text-[#4285F4]', 'bg-[#E6F4EA] text-[#34A853]', 'bg-[#FCE8E6] text-[#EA4335]', 'bg-[#FEF7E0] text-[#C58B00]'][catIndex % 4]
                          }`}>
                            {cat.icon} {cat.name}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-2 shrink-0">
                    <span className="text-lg font-bold text-[#4285F4]">{formatINR(provider.hourlyRate)}<span className="text-xs text-[#5F6368] font-normal">/hr</span></span>
                    <span className="px-4 py-1.5 bg-[#F8F9FA] text-[#3C4043] border border-slate-200 rounded-full text-sm font-medium group-hover:bg-[#4285F4] group-hover:text-white group-hover:border-[#4285F4] transition-colors">
                      View Profile
                    </span>
                  </div>
                </motion.div>
              </Link>
            ))}
          </div>
          {pagination && pagination.pages > 1 && (
            <div className="flex justify-center gap-2 mt-8">
              {Array.from({ length: pagination.pages }, (_, i) => i + 1).map((page) => (
                <button key={page} onClick={() => setSearchParams({ page })} className={`w-10 h-10 rounded-full text-sm font-medium transition-colors ${page === Number(pagination.page) ? 'bg-[#4285F4] text-white' : 'bg-white border border-slate-200 text-[#5F6368] hover:bg-slate-50'}`}>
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
