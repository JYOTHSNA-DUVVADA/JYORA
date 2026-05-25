import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, ChevronDown, X, Package } from 'lucide-react';
import { orderAPI } from '../../services/api';
import toast from 'react-hot-toast';

const STATUS_OPTIONS = ['pending','processing','shipped','delivered','cancelled','refunded'];
const STATUS_COLORS = {
  pending: 'text-yellow-400 bg-yellow-400/10 border-yellow-400/20',
  processing: 'text-blue-400 bg-blue-400/10 border-blue-400/20',
  shipped: 'text-purple-400 bg-purple-400/10 border-purple-400/20',
  delivered: 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20',
  cancelled: 'text-red-400 bg-red-400/10 border-red-400/20',
  refunded: 'text-slate-400 bg-slate-400/10 border-slate-400/20',
};

const AdminOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [statusFilter, setStatusFilter] = useState('');
  const [expandedId, setExpandedId] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const res = await orderAPI.getAll({ page, limit: 15, status: statusFilter || undefined });
      setOrders(res.data.orders || []);
      setTotalPages(res.data.totalPages || 1);
      setTotal(res.data.total || 0);
    } catch { toast.error('Failed to load orders'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchOrders(); }, [page, statusFilter]);

  const handleStatusUpdate = async (orderId, orderStatus, trackingNumber) => {
    setUpdatingId(orderId);
    try {
      await orderAPI.updateStatus(orderId, { orderStatus, trackingNumber });
      toast.success('Order status updated');
      fetchOrders();
      setExpandedId(null);
    } catch { toast.error('Update failed'); }
    finally { setUpdatingId(null); }
  };

  const OrderRow = ({ order }) => {
    const [newStatus, setNewStatus] = useState(order.orderStatus);
    const [tracking, setTracking] = useState(order.trackingNumber || '');
    const expanded = expandedId === order._id;

    return (
      <>
        <tr
          className="hover:bg-obsidian-800/30 transition-colors cursor-pointer"
          onClick={() => setExpandedId(expanded ? null : order._id)}
        >
          <td className="px-4 py-3">
            <p className="font-mono text-xs text-gold-400">#{order._id.slice(-8).toUpperCase()}</p>
            <p className="text-xs text-slate-500">{new Date(order.createdAt).toLocaleDateString('en-IN')}</p>
          </td>
          <td className="px-4 py-3">
            <p className="text-sm font-medium text-slate-200">{order.user?.name || 'Guest'}</p>
            <p className="text-xs text-slate-500">{order.user?.email}</p>
          </td>
          <td className="px-4 py-3 text-slate-300 text-sm">{order.orderItems?.length} item(s)</td>
          <td className="px-4 py-3 font-semibold text-slate-100">₹{order.totalPrice?.toLocaleString()}</td>
          <td className="px-4 py-3">
            <span className={`badge text-xs capitalize border ${STATUS_COLORS[order.orderStatus]}`}>{order.orderStatus}</span>
          </td>
          <td className="px-4 py-3">
            <span className={`badge text-xs ${order.paymentStatus === 'paid' ? 'badge-green' : 'badge-red'}`}>{order.paymentStatus}</span>
          </td>
          <td className="px-4 py-3 text-slate-500">
            <ChevronDown className={`w-4 h-4 transition-transform ${expanded ? 'rotate-180' : ''}`} />
          </td>
        </tr>
        <AnimatePresence>
          {expanded && (
            <tr>
              <td colSpan={7} className="px-0 py-0">
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="overflow-hidden"
                >
                  <div className="px-4 py-4 bg-obsidian-800/40 border-t border-obsidian-700/40 grid grid-cols-1 md:grid-cols-3 gap-6">
                    {/* Items */}
                    <div>
                      <h4 className="text-xs font-semibold text-slate-400 uppercase mb-3">Order Items</h4>
                      <div className="space-y-2">
                        {order.orderItems?.map((item, i) => (
                          <div key={i} className="flex items-center gap-2 text-sm">
                            <img src={item.image} alt={item.name} className="w-8 h-8 rounded object-cover bg-obsidian-700" />
                            <div className="min-w-0 flex-1">
                              <p className="text-slate-300 truncate">{item.name}</p>
                              <p className="text-xs text-slate-500">Qty: {item.quantity} × ₹{item.price?.toLocaleString()}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Shipping */}
                    <div>
                      <h4 className="text-xs font-semibold text-slate-400 uppercase mb-3">Shipping Address</h4>
                      <div className="text-sm text-slate-400 space-y-0.5">
                        <p className="text-slate-200 font-medium">{order.shippingAddress?.name}</p>
                        <p>{order.shippingAddress?.street}</p>
                        <p>{order.shippingAddress?.city}, {order.shippingAddress?.state}</p>
                        <p>{order.shippingAddress?.pincode}</p>
                        <p>📞 {order.shippingAddress?.phone}</p>
                      </div>
                    </div>

                    {/* Update Status */}
                    <div>
                      <h4 className="text-xs font-semibold text-slate-400 uppercase mb-3">Update Status</h4>
                      <div className="space-y-3">
                        <select
                          value={newStatus}
                          onChange={e => setNewStatus(e.target.value)}
                          className="input text-sm"
                          onClick={e => e.stopPropagation()}
                        >
                          {STATUS_OPTIONS.map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
                        </select>
                        <input
                          value={tracking}
                          onChange={e => setTracking(e.target.value)}
                          placeholder="Tracking number (optional)"
                          className="input text-sm"
                          onClick={e => e.stopPropagation()}
                        />
                        <button
                          onClick={e => { e.stopPropagation(); handleStatusUpdate(order._id, newStatus, tracking); }}
                          disabled={updatingId === order._id}
                          className="btn-primary w-full text-sm py-2"
                        >
                          {updatingId === order._id ? 'Updating...' : 'Update'}
                        </button>
                      </div>
                    </div>
                  </div>
                </motion.div>
              </td>
            </tr>
          )}
        </AnimatePresence>
      </>
    );
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl text-slate-100">Orders</h1>
          <p className="text-sm text-slate-500">{total} total orders</p>
        </div>
      </div>

      <div className="card p-4 flex flex-wrap gap-3 items-center">
        <div className="flex gap-2 flex-wrap">
          <button onClick={() => { setStatusFilter(''); setPage(1); }} className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${!statusFilter ? 'bg-gold-500/20 text-gold-400 border border-gold-500/30' : 'text-slate-400 hover:bg-obsidian-700'}`}>All</button>
          {STATUS_OPTIONS.map(s => (
            <button key={s} onClick={() => { setStatusFilter(s); setPage(1); }} className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition-colors border ${statusFilter === s ? STATUS_COLORS[s] : 'text-slate-400 border-transparent hover:bg-obsidian-700'}`}>{s}</button>
          ))}
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-obsidian-700/60 text-left">
                {['Order ID', 'Customer', 'Items', 'Total', 'Status', 'Payment', ''].map(h => (
                  <th key={h} className="px-4 py-3 text-xs font-medium text-slate-500 uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-obsidian-700/40">
              {loading ? (
                [...Array(8)].map((_, i) => (
                  <tr key={i}><td colSpan={7} className="px-4 py-3"><div className="shimmer-base h-8 rounded" /></td></tr>
                ))
              ) : orders.length === 0 ? (
                <tr><td colSpan={7} className="px-4 py-16 text-center">
                  <Package className="w-10 h-10 text-slate-700 mx-auto mb-3" />
                  <p className="text-slate-500">No orders found</p>
                </td></tr>
              ) : orders.map(order => <OrderRow key={order._id} order={order} />)}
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
    </div>
  );
};

export default AdminOrders;
