import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { SlidersHorizontal, X, ChevronDown } from 'lucide-react';
import { productAPI, categoryAPI } from '../services/api';
import ProductCard from '../components/product/ProductCard';
import { SkeletonGrid } from '../components/common/Skeleton';

const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest First' },
  { value: 'popular', label: 'Most Popular' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
  { value: 'rating', label: 'Highest Rated' },
];

const ProductListing = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [filters, setFilters] = useState({
    keyword: searchParams.get('keyword') || '',
    category: searchParams.get('category') || '',
    minPrice: searchParams.get('minPrice') || '',
    maxPrice: searchParams.get('maxPrice') || '',
    ratings: searchParams.get('ratings') || '',
    sort: searchParams.get('sort') || 'newest',
    page: Number(searchParams.get('page')) || 1,
    inStock: searchParams.get('inStock') || '',
  });

  useEffect(() => {
    categoryAPI.getAll().then(r => setCategories(r.data.categories || [])).catch(() => {});
  }, []);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const params = { limit: 12 };
      Object.entries(filters).forEach(([k, v]) => { if (v) params[k] = v; });
      const res = await productAPI.getAll(params);
      setProducts(res.data.products || []);
      setTotal(res.data.total || 0);
      setTotalPages(res.data.totalPages || 1);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  }, [filters]);

  useEffect(() => {
    fetchProducts();
    const params = {};
    Object.entries(filters).forEach(([k, v]) => { if (v) params[k] = String(v); });
    setSearchParams(params);
  }, [filters]);

  const updateFilter = (key, value) => setFilters(prev => ({ ...prev, [key]: value, page: key !== 'page' ? 1 : value }));
  const clearFilters = () => setFilters({ keyword: '', category: '', minPrice: '', maxPrice: '', ratings: '', sort: 'newest', page: 1, inStock: '' });
  const hasActiveFilters = !!(filters.category || filters.minPrice || filters.maxPrice || filters.ratings || filters.inStock);

  const FilterSidebar = () => (
    <div className="space-y-6">
      <div>
        <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-widest mb-3">Category</h3>
        <div className="space-y-1">
          <button onClick={() => updateFilter('category', '')} className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${!filters.category ? 'bg-gold-500/15 text-gold-400' : 'text-slate-400 hover:bg-obsidian-700 hover:text-slate-200'}`}>All Categories</button>
          {categories.map(cat => (
            <button key={cat._id} onClick={() => updateFilter('category', cat._id)} className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${filters.category === cat._id ? 'bg-gold-500/15 text-gold-400' : 'text-slate-400 hover:bg-obsidian-700 hover:text-slate-200'}`}>{cat.name}</button>
          ))}
        </div>
      </div>
      <div>
        <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-widest mb-3">Price Range</h3>
        <div className="flex items-center gap-2">
          <input type="number" placeholder="Min ₹" value={filters.minPrice} onChange={e => updateFilter('minPrice', e.target.value)} className="input text-sm py-2" />
          <span className="text-slate-600">–</span>
          <input type="number" placeholder="Max ₹" value={filters.maxPrice} onChange={e => updateFilter('maxPrice', e.target.value)} className="input text-sm py-2" />
        </div>
      </div>
      <div>
        <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-widest mb-3">Min Rating</h3>
        <div className="space-y-1">
          {[4,3,2,1].map(r => (
            <button key={r} onClick={() => updateFilter('ratings', filters.ratings == r ? '' : r)} className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors ${filters.ratings == r ? 'bg-gold-500/15 text-gold-400' : 'text-slate-400 hover:bg-obsidian-700'}`}>
              <span>{[...Array(5)].map((_,i) => <span key={i} className={i < r ? 'text-gold-400' : 'text-slate-700'}>★</span>)}</span>
              <span>& above</span>
            </button>
          ))}
        </div>
      </div>
      <div>
        <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-widest mb-3">Availability</h3>
        <button onClick={() => updateFilter('inStock', filters.inStock === 'true' ? '' : 'true')} className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors ${filters.inStock === 'true' ? 'bg-gold-500/15 text-gold-400' : 'text-slate-400 hover:bg-obsidian-700'}`}>
          <div className={`w-4 h-4 rounded border-2 flex items-center justify-center flex-shrink-0 ${filters.inStock === 'true' ? 'border-gold-400 bg-gold-400' : 'border-slate-600'}`}>{filters.inStock === 'true' && <span className="text-obsidian-900 text-[10px] font-bold">✓</span>}</div>
          In Stock Only
        </button>
      </div>
      {hasActiveFilters && <button onClick={clearFilters} className="w-full py-2 text-sm text-red-400 border border-red-500/20 rounded-lg hover:bg-red-500/10 transition-colors">Clear All Filters</button>}
    </div>
  );

  return (
    <div className="min-h-screen pt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="font-display text-3xl text-slate-100 mb-1">{filters.keyword ? `Results for "${filters.keyword}"` : 'All Products'}</h1>
            {!loading && <p className="text-sm text-slate-500">{total} products found</p>}
          </div>
          <div className="flex items-center gap-3">
            <button onClick={() => setFiltersOpen(true)} className="lg:hidden btn-secondary text-sm py-2 gap-2">
              <SlidersHorizontal className="w-4 h-4" /> Filters {hasActiveFilters && <span className="w-2 h-2 bg-gold-400 rounded-full" />}
            </button>
            <div className="relative">
              <select value={filters.sort} onChange={e => updateFilter('sort', e.target.value)} className="input text-sm py-2 pr-8 appearance-none cursor-pointer">
                {SORT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 pointer-events-none" />
            </div>
          </div>
        </div>

        <div className="flex gap-8">
          <aside className="hidden lg:block w-56 flex-shrink-0">
            <div className="sticky top-24 card p-5">
              <div className="flex items-center justify-between mb-5">
                <h2 className="font-semibold text-slate-200 flex items-center gap-2"><SlidersHorizontal className="w-4 h-4 text-gold-400" /> Filters</h2>
                {hasActiveFilters && <button onClick={clearFilters} className="text-xs text-red-400">Clear</button>}
              </div>
              <FilterSidebar />
            </div>
          </aside>

          <AnimatePresence>
            {filtersOpen && (
              <>
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setFiltersOpen(false)} className="fixed inset-0 bg-obsidian-950/80 z-40 lg:hidden" />
                <motion.div initial={{ x: '-100%' }} animate={{ x: 0 }} exit={{ x: '-100%' }} transition={{ type: 'spring', stiffness: 300, damping: 35 }} className="fixed left-0 top-0 bottom-0 w-72 bg-obsidian-900 border-r border-obsidian-700/60 z-50 overflow-y-auto p-5">
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="font-semibold text-slate-200">Filters</h2>
                    <button onClick={() => setFiltersOpen(false)}><X className="w-5 h-5 text-slate-400" /></button>
                  </div>
                  <FilterSidebar />
                </motion.div>
              </>
            )}
          </AnimatePresence>

          <div className="flex-1 min-w-0">
            {loading ? <SkeletonGrid count={12} /> : products.length === 0 ? (
              <div className="text-center py-20">
                <div className="text-5xl mb-4">🔍</div>
                <h3 className="text-xl font-semibold text-slate-300 mb-2">No products found</h3>
                <p className="text-slate-500 mb-6">Try adjusting your filters or search query</p>
                <button onClick={clearFilters} className="btn-primary">Clear Filters</button>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-3 gap-4 sm:gap-5">
                  {products.map((p, i) => <ProductCard key={p._id} product={p} index={i} />)}
                </div>
                {totalPages > 1 && (
                  <div className="flex items-center justify-center gap-2 mt-12">
                    <button disabled={filters.page === 1} onClick={() => updateFilter('page', filters.page - 1)} className="btn-secondary px-4 py-2 text-sm disabled:opacity-40">Previous</button>
                    {Array.from({ length: Math.min(totalPages, 7) }, (_, i) => i + 1).map(p => (
                      <button key={p} onClick={() => updateFilter('page', p)} className={`w-9 h-9 rounded-lg text-sm font-medium transition-all ${filters.page === p ? 'bg-gold-500 text-obsidian-900' : 'bg-obsidian-800 text-slate-400 hover:bg-obsidian-700 border border-obsidian-700/60'}`}>{p}</button>
                    ))}
                    <button disabled={filters.page === totalPages} onClick={() => updateFilter('page', filters.page + 1)} className="btn-secondary px-4 py-2 text-sm disabled:opacity-40">Next</button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductListing;
