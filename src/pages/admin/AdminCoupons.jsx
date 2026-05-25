import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Trash2, Ticket, X, Check, Copy } from 'lucide-react';
import { adminAPI } from '../../services/api';
import toast from 'react-hot-toast';

const emptyForm = {
  code: '', description: '', discountType: 'percentage', discountValue: '',
  minOrderAmount: '', maxDiscountAmount: '', usageLimit: '', expiresAt: '', isActive: true
};

const AdminCoupons = () => {
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const fetchCoupons = async () => {
    setLoading(true);
    try {
      const res = await adminAPI.getCoupons();
      setCoupons(res.data.coupons || []);
    } catch { toast.error('Failed to load coupons'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchCoupons(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form,
        discountValue: Number(form.discountValue),
        minOrderAmount: Number(form.minOrderAmount) || 0,
        maxDiscountAmount: form.maxDiscountAmount ? Number(form.maxDiscountAmount) : undefined,
        usageLimit: form.usageLimit ? Number(form.usageLimit) : null,
      };
      await adminAPI.createCoupon(payload);
      toast.success('Coupon created');
      fetchCoupons();
      setShowForm(false);
      setForm(emptyForm);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create coupon');
    } finally { setSaving(false); }
  };

  const handleToggle = async (coupon) => {
    try {
      await adminAPI.updateCoupon(coupon._id, { isActive: !coupon.isActive });
      setCoupons(prev => prev.map(c => c._id === coupon._id ? { ...c, isActive: !c.isActive } : c));
      toast.success(`Coupon ${coupon.isActive ? 'deactivated' : 'activated'}`);
    } catch { toast.error('Update failed'); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this coupon?')) return;
    try {
      await adminAPI.deleteCoupon(id);
      setCoupons(prev => prev.filter(c => c._id !== id));
      toast.success('Coupon deleted');
    } catch { toast.error('Delete failed'); }
  };

  const copyCode = (code) => {
    navigator.clipboard.writeText(code);
    toast.success('Code copied!');
  };

  const isExpired = (date) => new Date(date) < new Date();

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl text-slate-100">Coupons</h1>
          <p className="text-sm text-slate-500">{coupons.length} coupons total</p>
        </div>
        <button onClick={() => setShowForm(!showForm)} className="btn-primary text-sm gap-2">
          <Plus className="w-4 h-4" /> Create Coupon
        </button>
      </div>

      <AnimatePresence>
        {showForm && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
            <form onSubmit={handleSubmit} className="card p-5">
              <div className="flex items-center justify-between mb-5">
                <h3 className="font-semibold text-slate-200">New Coupon</h3>
                <button type="button" onClick={() => setShowForm(false)}><X className="w-4 h-4 text-slate-500" /></button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div>
                  <label className="label">Coupon Code *</label>
                  <input value={form.code} onChange={e => setForm(f => ({ ...f, code: e.target.value.toUpperCase() }))} placeholder="e.g. SAVE20" className="input font-mono" required />
                </div>
                <div>
                  <label className="label">Discount Type *</label>
                  <select value={form.discountType} onChange={e => setForm(f => ({ ...f, discountType: e.target.value }))} className="input">
                    <option value="percentage">Percentage (%)</option>
                    <option value="fixed">Fixed Amount (₹)</option>
                  </select>
                </div>
                <div>
                  <label className="label">Discount Value *</label>
                  <input type="number" value={form.discountValue} onChange={e => setForm(f => ({ ...f, discountValue: e.target.value }))} placeholder={form.discountType === 'percentage' ? '20' : '100'} className="input" required min="0" />
                </div>
                <div>
                  <label className="label">Min Order (₹)</label>
                  <input type="number" value={form.minOrderAmount} onChange={e => setForm(f => ({ ...f, minOrderAmount: e.target.value }))} placeholder="0" className="input" min="0" />
                </div>
                {form.discountType === 'percentage' && (
                  <div>
                    <label className="label">Max Discount (₹)</label>
                    <input type="number" value={form.maxDiscountAmount} onChange={e => setForm(f => ({ ...f, maxDiscountAmount: e.target.value }))} placeholder="Unlimited" className="input" min="0" />
                  </div>
                )}
                <div>
                  <label className="label">Usage Limit</label>
                  <input type="number" value={form.usageLimit} onChange={e => setForm(f => ({ ...f, usageLimit: e.target.value }))} placeholder="Unlimited" className="input" min="1" />
                </div>
                <div>
                  <label className="label">Expires At *</label>
                  <input type="datetime-local" value={form.expiresAt} onChange={e => setForm(f => ({ ...f, expiresAt: e.target.value }))} className="input" required />
                </div>
                <div className="flex items-end pb-1">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <div onClick={() => setForm(f => ({ ...f, isActive: !f.isActive }))} className={`w-10 h-5 rounded-full transition-colors relative cursor-pointer ${form.isActive ? 'bg-gold-500' : 'bg-obsidian-700'}`}>
                      <div className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform ${form.isActive ? 'translate-x-5' : 'translate-x-0.5'}`} />
                    </div>
                    <span className="text-sm text-slate-400">Active</span>
                  </label>
                </div>
              </div>
              <div className="mt-4">
                <label className="label">Description</label>
                <input value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} placeholder="Internal note about this coupon" className="input" />
              </div>
              <div className="flex gap-3 mt-5">
                <button type="submit" disabled={saving} className="btn-primary text-sm gap-2">
                  {saving ? <span className="w-4 h-4 border-2 border-obsidian-900/30 border-t-obsidian-900 rounded-full animate-spin" /> : <Check className="w-4 h-4" />}
                  Create Coupon
                </button>
                <button type="button" onClick={() => setShowForm(false)} className="btn-secondary text-sm">Cancel</button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {loading ? (
          [...Array(6)].map((_, i) => <div key={i} className="shimmer-base h-44 rounded-xl" />)
        ) : coupons.length === 0 ? (
          <div className="col-span-3 py-16 text-center">
            <Ticket className="w-10 h-10 text-slate-700 mx-auto mb-3" />
            <p className="text-slate-500">No coupons yet</p>
          </div>
        ) : coupons.map((coupon, i) => {
          const expired = isExpired(coupon.expiresAt);
          return (
            <motion.div
              key={coupon._id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className={`card p-5 ${expired ? 'opacity-60' : ''} ${coupon.isActive && !expired ? 'border-gold-500/20' : ''}`}
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-2">
                  <button onClick={() => copyCode(coupon.code)} title="Copy code" className="font-mono font-bold text-gold-400 hover:text-gold-300 transition-colors flex items-center gap-1.5">
                    {coupon.code} <Copy className="w-3 h-3" />
                  </button>
                </div>
                <div className="flex items-center gap-2">
                  {expired ? (
                    <span className="badge text-xs bg-red-500/10 text-red-400 border border-red-500/20">Expired</span>
                  ) : coupon.isActive ? (
                    <span className="badge-green text-xs">Active</span>
                  ) : (
                    <span className="badge-red text-xs">Inactive</span>
                  )}
                </div>
              </div>

              {coupon.description && <p className="text-xs text-slate-500 mb-3">{coupon.description}</p>}

              <div className="space-y-1.5 mb-4">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Discount</span>
                  <span className="font-semibold text-slate-200">
                    {coupon.discountType === 'percentage' ? `${coupon.discountValue}%` : `₹${coupon.discountValue}`}
                    {coupon.maxDiscountAmount ? ` (max ₹${coupon.maxDiscountAmount})` : ''}
                  </span>
                </div>
                {coupon.minOrderAmount > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-500">Min Order</span>
                    <span className="text-slate-300">₹{coupon.minOrderAmount}</span>
                  </div>
                )}
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Used</span>
                  <span className="text-slate-300">{coupon.usedCount}{coupon.usageLimit ? `/${coupon.usageLimit}` : ''}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Expires</span>
                  <span className={`text-xs ${expired ? 'text-red-400' : 'text-slate-300'}`}>
                    {new Date(coupon.expiresAt).toLocaleDateString('en-IN')}
                  </span>
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => handleToggle(coupon)}
                  disabled={expired}
                  className={`flex-1 py-1.5 text-xs font-medium rounded-lg border transition-colors disabled:opacity-40 ${coupon.isActive ? 'border-yellow-500/30 text-yellow-400 hover:bg-yellow-500/10' : 'border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/10'}`}
                >
                  {coupon.isActive ? 'Deactivate' : 'Activate'}
                </button>
                <button onClick={() => handleDelete(coupon._id)} className="p-1.5 text-slate-600 hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-colors">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};

export default AdminCoupons;
