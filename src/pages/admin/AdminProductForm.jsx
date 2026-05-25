import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Upload, X, Plus, Trash2 } from 'lucide-react';
import { productAPI, categoryAPI, uploadAPI } from '../../services/api';
import toast from 'react-hot-toast';

const emptyForm = {
  name: '', description: '', shortDescription: '', price: '', originalPrice: '',
  category: '', brand: '', stock: '', tags: '', isFeatured: false,
  isTrending: false, isBestSeller: false, isActive: true,
  specifications: [{ key: '', value: '' }], images: []
};

const AdminProductForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = !!id;

  const [form, setForm] = useState(emptyForm);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [fetchingProduct, setFetchingProduct] = useState(isEdit);

  useEffect(() => {
    categoryAPI.getAll().then(r => setCategories(r.data.categories || [])).catch(() => {});
    if (isEdit) {
      setFetchingProduct(true);
      productAPI.getOne(id).then(r => {
        const p = r.data.product;
        setForm({
          name: p.name || '', description: p.description || '',
          shortDescription: p.shortDescription || '', price: p.price || '',
          originalPrice: p.originalPrice || '', category: p.category?._id || p.category || '',
          brand: p.brand || '', stock: p.stock || '', tags: p.tags?.join(', ') || '',
          isFeatured: p.isFeatured || false, isTrending: p.isTrending || false,
          isBestSeller: p.isBestSeller || false, isActive: p.isActive !== false,
          specifications: p.specifications?.length ? p.specifications : [{ key: '', value: '' }],
          images: p.images || []
        });
      }).catch(() => toast.error('Failed to load product'))
        .finally(() => setFetchingProduct(false));
    }
  }, [id]);

  const set = (key, value) => setForm(f => ({ ...f, [key]: value }));

  const handleImageUpload = async (e) => {
    const files = Array.from(e.target.files);
    if (!files.length) return;
    setUploading(true);
    try {
      const fd = new FormData();
      files.forEach(f => fd.append('images', f));
      const res = await uploadAPI.images(fd);
      setForm(f => ({ ...f, images: [...f.images, ...(res.data.images || [])] }));
      toast.success(`${files.length} image(s) uploaded`);
    } catch (err) {
      toast.error('Image upload failed');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const removeImage = (idx) => setForm(f => ({ ...f, images: f.images.filter((_, i) => i !== idx) }));

  const addSpec = () => setForm(f => ({ ...f, specifications: [...f.specifications, { key: '', value: '' }] }));
  const removeSpec = (i) => setForm(f => ({ ...f, specifications: f.specifications.filter((_, idx) => idx !== i) }));
  const updateSpec = (i, field, value) => setForm(f => ({
    ...f, specifications: f.specifications.map((s, idx) => idx === i ? { ...s, [field]: value } : s)
  }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = {
        ...form,
        price: Number(form.price),
        originalPrice: Number(form.originalPrice) || undefined,
        stock: Number(form.stock),
        tags: form.tags ? form.tags.split(',').map(t => t.trim()).filter(Boolean) : [],
        specifications: form.specifications.filter(s => s.key && s.value)
      };
      if (isEdit) {
        await productAPI.update(id, payload);
        toast.success('Product updated successfully');
      } else {
        await productAPI.create(payload);
        toast.success('Product created successfully');
      }
      navigate('/admin/products');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Operation failed');
    } finally {
      setLoading(false);
    }
  };

  if (fetchingProduct) return <div className="flex items-center justify-center h-64"><div className="w-8 h-8 border-2 border-obsidian-600 border-t-gold-400 rounded-full animate-spin" /></div>;

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex items-center gap-3 mb-6">
        <button onClick={() => navigate('/admin/products')} className="p-2 hover:bg-obsidian-800 rounded-lg text-slate-400 hover:text-slate-200 transition-colors">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="font-display text-2xl text-slate-100">{isEdit ? 'Edit Product' : 'New Product'}</h1>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left - Main */}
          <div className="lg:col-span-2 space-y-5">
            <div className="card p-5 space-y-4">
              <h3 className="font-semibold text-slate-200 text-sm uppercase tracking-wider">Basic Information</h3>
              <div>
                <label className="label">Product Name *</label>
                <input value={form.name} onChange={e => set('name', e.target.value)} className="input" required placeholder="Enter product name" />
              </div>
              <div>
                <label className="label">Short Description</label>
                <input value={form.shortDescription} onChange={e => set('shortDescription', e.target.value)} className="input" placeholder="Brief summary (shown in listings)" />
              </div>
              <div>
                <label className="label">Full Description *</label>
                <textarea value={form.description} onChange={e => set('description', e.target.value)} rows={5} className="input resize-none" required placeholder="Detailed product description" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label">Brand *</label>
                  <input value={form.brand} onChange={e => set('brand', e.target.value)} className="input" required placeholder="Brand name" />
                </div>
                <div>
                  <label className="label">Tags</label>
                  <input value={form.tags} onChange={e => set('tags', e.target.value)} className="input" placeholder="tag1, tag2, tag3" />
                </div>
              </div>
            </div>

            {/* Pricing */}
            <div className="card p-5 space-y-4">
              <h3 className="font-semibold text-slate-200 text-sm uppercase tracking-wider">Pricing & Inventory</h3>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="label">Selling Price (₹) *</label>
                  <input type="number" value={form.price} onChange={e => set('price', e.target.value)} className="input" required min="0" placeholder="0" />
                </div>
                <div>
                  <label className="label">Original Price (₹)</label>
                  <input type="number" value={form.originalPrice} onChange={e => set('originalPrice', e.target.value)} className="input" min="0" placeholder="0" />
                </div>
                <div>
                  <label className="label">Stock Qty *</label>
                  <input type="number" value={form.stock} onChange={e => set('stock', e.target.value)} className="input" required min="0" placeholder="0" />
                </div>
              </div>
            </div>

            {/* Specifications */}
            <div className="card p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-slate-200 text-sm uppercase tracking-wider">Specifications</h3>
                <button type="button" onClick={addSpec} className="text-xs text-gold-400 hover:text-gold-300 flex items-center gap-1">
                  <Plus className="w-3.5 h-3.5" /> Add Row
                </button>
              </div>
              {form.specifications.map((spec, i) => (
                <div key={i} className="flex gap-2">
                  <input value={spec.key} onChange={e => updateSpec(i, 'key', e.target.value)} placeholder="Key (e.g. Color)" className="input text-sm flex-1" />
                  <input value={spec.value} onChange={e => updateSpec(i, 'value', e.target.value)} placeholder="Value (e.g. Black)" className="input text-sm flex-1" />
                  <button type="button" onClick={() => removeSpec(i)} className="p-2 text-slate-600 hover:text-red-400 transition-colors flex-shrink-0">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>

            {/* Images */}
            <div className="card p-5 space-y-4">
              <h3 className="font-semibold text-slate-200 text-sm uppercase tracking-wider">Product Images</h3>
              <label className={`flex flex-col items-center justify-center gap-3 p-8 border-2 border-dashed rounded-xl cursor-pointer transition-all ${uploading ? 'border-gold-400/50 bg-gold-500/5' : 'border-obsidian-600 hover:border-gold-500/40 hover:bg-obsidian-800/50'}`}>
                {uploading ? (
                  <><div className="w-8 h-8 border-2 border-obsidian-600 border-t-gold-400 rounded-full animate-spin" /><p className="text-sm text-slate-400">Uploading...</p></>
                ) : (
                  <><Upload className="w-8 h-8 text-slate-500" /><p className="text-sm text-slate-400">Click to upload images</p><p className="text-xs text-slate-600">PNG, JPG up to 5MB each</p></>
                )}
                <input type="file" multiple accept="image/*" onChange={handleImageUpload} className="hidden" disabled={uploading} />
              </label>
              {form.images.length > 0 && (
                <div className="grid grid-cols-4 sm:grid-cols-6 gap-3">
                  {form.images.map((img, i) => (
                    <div key={i} className="relative group aspect-square">
                      <img src={img.url} alt="" className="w-full h-full object-cover rounded-lg bg-obsidian-800" />
                      <button type="button" onClick={() => removeImage(i)} className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-red-500 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                        <X className="w-3 h-3 text-white" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right - Sidebar */}
          <div className="space-y-5">
            <div className="card p-5 space-y-4">
              <h3 className="font-semibold text-slate-200 text-sm uppercase tracking-wider">Organisation</h3>
              <div>
                <label className="label">Category *</label>
                <select value={form.category} onChange={e => set('category', e.target.value)} className="input" required>
                  <option value="">Select category</option>
                  {categories.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
                </select>
              </div>
            </div>

            <div className="card p-5 space-y-3">
              <h3 className="font-semibold text-slate-200 text-sm uppercase tracking-wider">Visibility</h3>
              {[
                { key: 'isActive', label: 'Active (visible to customers)' },
                { key: 'isFeatured', label: 'Featured on homepage' },
                { key: 'isTrending', label: 'Trending section' },
                { key: 'isBestSeller', label: 'Best Seller badge' },
              ].map(({ key, label }) => (
                <label key={key} className="flex items-center justify-between cursor-pointer py-1">
                  <span className="text-sm text-slate-400">{label}</span>
                  <div onClick={() => set(key, !form[key])} className={`w-10 h-5 rounded-full transition-colors relative cursor-pointer flex-shrink-0 ${form[key] ? 'bg-gold-500' : 'bg-obsidian-700'}`}>
                    <div className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform ${form[key] ? 'translate-x-5' : 'translate-x-0.5'}`} />
                  </div>
                </label>
              ))}
            </div>

            <div className="card p-5 space-y-3">
              <button type="submit" disabled={loading} className="btn-primary w-full py-3 gap-2">
                {loading ? <span className="w-4 h-4 border-2 border-obsidian-900/30 border-t-obsidian-900 rounded-full animate-spin" /> : null}
                {loading ? 'Saving...' : (isEdit ? 'Update Product' : 'Create Product')}
              </button>
              <button type="button" onClick={() => navigate('/admin/products')} className="btn-secondary w-full py-3">
                Cancel
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};

export default AdminProductForm;
