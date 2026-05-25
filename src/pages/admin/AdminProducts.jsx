import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Plus, Search, Edit2, Trash2, Package, AlertTriangle } from 'lucide-react';
import { productAPI } from '../../services/api';
import toast from 'react-hot-toast';

const AdminProducts = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [deleteId, setDeleteId] = useState(null);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const res = await productAPI.getAll({ page, limit: 15, keyword: search || undefined });
      setProducts(res.data.products || []);
      setTotalPages(res.data.totalPages || 1);
      setTotal(res.data.total || 0);
    } catch (e) { toast.error('Failed to fetch products'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchProducts(); }, [page, search]);

  const handleDelete = async (id) => {
    try {
      await productAPI.delete(id);
      toast.success('Product deleted');
      setDeleteId(null);
      fetchProducts();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed');
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl text-slate-100">Products</h1>
          <p className="text-sm text-slate-500">{total} products total</p>
        </div>
        <Link to="/admin/products/new" className="btn-primary text-sm gap-2">
          <Plus className="w-4 h-4" /> Add Product
        </Link>
      </div>

      <div className="card p-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <input
            type="text"
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(1); }}
            placeholder="Search products..."
            className="input pl-9 text-sm"
          />
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-obsidian-700/60 text-left">
                <th className="px-4 py-3 text-xs font-medium text-slate-500 uppercase tracking-wider">Product</th>
                <th className="px-4 py-3 text-xs font-medium text-slate-500 uppercase tracking-wider">Category</th>
                <th className="px-4 py-3 text-xs font-medium text-slate-500 uppercase tracking-wider">Price</th>
                <th className="px-4 py-3 text-xs font-medium text-slate-500 uppercase tracking-wider">Stock</th>
                <th className="px-4 py-3 text-xs font-medium text-slate-500 uppercase tracking-wider">Rating</th>
                <th className="px-4 py-3 text-xs font-medium text-slate-500 uppercase tracking-wider">Status</th>
                <th className="px-4 py-3 text-xs font-medium text-slate-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-obsidian-700/40">
              {loading ? (
                [...Array(8)].map((_, i) => (
                  <tr key={i}><td colSpan={7} className="px-4 py-3"><div className="shimmer-base h-8 rounded" /></td></tr>
                ))
              ) : products.length === 0 ? (
                <tr><td colSpan={7} className="px-4 py-12 text-center text-slate-500">No products found</td></tr>
              ) : products.map((p, i) => (
                <motion.tr
                  key={p._id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: i * 0.03 }}
                  className="hover:bg-obsidian-800/30 transition-colors"
                >
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <img src={p.images?.[0]?.url || ''} alt={p.name} className="w-10 h-10 rounded-lg object-cover bg-obsidian-800 flex-shrink-0" />
                      <div className="min-w-0">
                        <p className="font-medium text-slate-200 truncate max-w-[180px]">{p.name}</p>
                        <p className="text-xs text-slate-500">{p.brand}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-slate-400">{p.category?.name || '—'}</td>
                  <td className="px-4 py-3">
                    <span className="font-medium text-slate-200">₹{p.price?.toLocaleString()}</span>
                    {p.originalPrice > p.price && <span className="ml-1 text-xs text-slate-600 line-through">₹{p.originalPrice?.toLocaleString()}</span>}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`font-medium ${p.stock === 0 ? 'text-red-400' : p.stock <= 10 ? 'text-yellow-400' : 'text-emerald-400'}`}>{p.stock}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-slate-300">⭐ {p.ratings?.toFixed(1)}</span>
                    <span className="text-xs text-slate-500 ml-1">({p.numReviews})</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`badge text-xs ${p.isActive ? 'badge-green' : 'badge-red'}`}>{p.isActive ? 'Active' : 'Inactive'}</span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <Link to={`/admin/products/edit/${p._id}`} className="p-1.5 text-slate-400 hover:text-blue-400 hover:bg-blue-400/10 rounded transition-colors">
                        <Edit2 className="w-3.5 h-3.5" />
                      </Link>
                      <button onClick={() => setDeleteId(p._id)} className="p-1.5 text-slate-400 hover:text-red-400 hover:bg-red-400/10 rounded transition-colors">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>

        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-2 p-4 border-t border-obsidian-700/60">
            <button disabled={page === 1} onClick={() => setPage(p => p - 1)} className="btn-secondary text-sm py-1.5 px-3 disabled:opacity-40">Prev</button>
            <span className="text-sm text-slate-400">Page {page} of {totalPages}</span>
            <button disabled={page === totalPages} onClick={() => setPage(p => p + 1)} className="btn-secondary text-sm py-1.5 px-3 disabled:opacity-40">Next</button>
          </div>
        )}
      </div>

      {/* Delete Confirm Modal */}
      {deleteId && (
        <div className="fixed inset-0 bg-obsidian-950/80 flex items-center justify-center z-50 p-4">
          <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="card p-6 max-w-sm w-full text-center">
            <AlertTriangle className="w-12 h-12 text-red-400 mx-auto mb-4" />
            <h3 className="font-semibold text-slate-100 mb-2">Delete Product?</h3>
            <p className="text-sm text-slate-400 mb-6">This action cannot be undone. The product and its images will be permanently deleted.</p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteId(null)} className="btn-secondary flex-1">Cancel</button>
              <button onClick={() => handleDelete(deleteId)} className="flex-1 py-2.5 bg-red-500 hover:bg-red-400 text-white font-semibold rounded-lg transition-colors">Delete</button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default AdminProducts;
