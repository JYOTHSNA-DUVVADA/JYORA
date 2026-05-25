import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, MapPin, Trash2, Edit2, Check } from 'lucide-react';
import useAuthStore from '../../store/authStore';
import { userAPI } from '../../services/api';

const emptyAddr = { name: '', street: '', city: '', state: '', pincode: '', country: 'India', phone: '', isDefault: false };

const userAPI_local = {
  addAddress: (data) => import('../../services/api').then(m => m.default.post('/users/address', data)),
  deleteAddress: (id) => import('../../services/api').then(m => m.default.delete(`/users/address/${id}`)),
};

const Addresses = () => {
  const { user, fetchUser } = useAuthStore();
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyAddr);
  const [loading, setLoading] = useState(false);

  const addresses = user?.addresses || [];

  const handleAdd = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await userAPI_local.addAddress(form);
      await fetchUser();
      setForm(emptyAddr);
      setShowForm(false);
    } catch (err) {
      import('react-hot-toast').then(t => t.default.error('Failed to add address'));
    } finally { setLoading(false); }
  };

  const handleDelete = async (id) => {
    try {
      await userAPI_local.deleteAddress(id);
      await fetchUser();
      import('react-hot-toast').then(t => t.default.success('Address deleted'));
    } catch { import('react-hot-toast').then(t => t.default.error('Failed to delete')); }
  };

  return (
    <div className="min-h-screen pt-20 max-w-3xl mx-auto px-4 sm:px-6 py-8">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <MapPin className="w-6 h-6 text-gold-400" />
          <h1 className="font-display text-3xl text-slate-100">Saved Addresses</h1>
        </div>
        <button onClick={() => setShowForm(!showForm)} className="btn-primary text-sm py-2 gap-1.5">
          <Plus className="w-4 h-4" /> Add Address
        </button>
      </div>

      <AnimatePresence>
        {showForm && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden mb-6">
            <form onSubmit={handleAdd} className="card p-6 space-y-4">
              <h3 className="font-semibold text-slate-200 mb-2">New Address</h3>
              <div className="grid grid-cols-2 gap-4">
                {[['name','Full Name'],['phone','Phone Number'],['street','Street Address'],['city','City'],['state','State'],['pincode','Pincode']].map(([field, label]) => (
                  <div key={field} className={field === 'street' ? 'col-span-2' : ''}>
                    <label className="label">{label}</label>
                    <input value={form[field]} onChange={e => setForm(f => ({ ...f, [field]: e.target.value }))} placeholder={label} className="input" required />
                  </div>
                ))}
              </div>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={form.isDefault} onChange={e => setForm(f => ({ ...f, isDefault: e.target.checked }))} className="w-4 h-4 accent-yellow-500" />
                <span className="text-sm text-slate-400">Set as default address</span>
              </label>
              <div className="flex gap-3">
                <button type="submit" disabled={loading} className="btn-primary text-sm">
                  {loading ? 'Saving...' : 'Save Address'}
                </button>
                <button type="button" onClick={() => setShowForm(false)} className="btn-secondary text-sm">Cancel</button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {addresses.length === 0 ? (
        <div className="text-center py-20">
          <MapPin className="w-16 h-16 text-slate-700 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-slate-300 mb-2">No addresses saved</h3>
          <p className="text-slate-500">Add your delivery addresses for faster checkout</p>
        </div>
      ) : (
        <div className="space-y-4">
          {addresses.map((addr) => (
            <motion.div key={addr._id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className={`card p-5 ${addr.isDefault ? 'border-gold-500/30 bg-gold-500/5' : ''}`}>
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <p className="font-semibold text-slate-200">{addr.name}</p>
                    {addr.isDefault && <span className="badge-gold text-xs flex items-center gap-1"><Check className="w-3 h-3" /> Default</span>}
                  </div>
                  <p className="text-sm text-slate-400">{addr.street}, {addr.city}</p>
                  <p className="text-sm text-slate-400">{addr.state} - {addr.pincode}, {addr.country}</p>
                  <p className="text-sm text-slate-500 mt-1">📞 {addr.phone}</p>
                </div>
                <button onClick={() => handleDelete(addr._id)} className="p-2 text-slate-600 hover:text-red-400 transition-colors">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Addresses;
