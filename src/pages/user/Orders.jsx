import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Package, ChevronRight, Clock, CheckCircle, XCircle, Truck } from 'lucide-react';
import { orderAPI } from '../../services/api';
import { SkeletonRow } from '../../components/common/Skeleton';

const STATUS_CONFIG = {
  pending: { color: 'text-yellow-400', bg: 'bg-yellow-400/10 border-yellow-400/30', icon: Clock },
  processing: { color: 'text-blue-400', bg: 'bg-blue-400/10 border-blue-400/30', icon: Package },
  shipped: { color: 'text-purple-400', bg: 'bg-purple-400/10 border-purple-400/30', icon: Truck },
  delivered: { color: 'text-emerald-400', bg: 'bg-emerald-400/10 border-emerald-400/30', icon: CheckCircle },
  cancelled: { color: 'text-red-400', bg: 'bg-red-400/10 border-red-400/30', icon: XCircle },
};

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    setLoading(true);
    orderAPI.getMyOrders({ page, limit: 10 })
      .then(r => {
        setOrders(r.data.orders || []);
        setTotalPages(r.data.totalPages || 1);
      })
      .finally(() => setLoading(false));
  }, [page]);

  return (
    <div className="min-h-screen pt-20">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
        <h1 className="font-display text-4xl font-light text-slate-100 mb-8">My Orders</h1>

        {loading ? (
          <div className="card divide-y divide-obsidian-700/40">
            {[...Array(5)].map((_, i) => <SkeletonRow key={i} />)}
          </div>
        ) : orders.length === 0 ? (
          <div className="text-center py-20">
            <Package className="w-16 h-16 text-slate-600 mx-auto mb-4" />
            <h3 className="font-semibold text-slate-300 text-xl mb-2">No orders yet</h3>
            <p className="text-slate-500 mb-6">Start shopping to see your orders here</p>
            <Link to="/products" className="btn-primary">Browse Products</Link>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map(order => {
              const status = STATUS_CONFIG[order.orderStatus] || STATUS_CONFIG.pending;
              const Icon = status.icon;
              return (
                <motion.div
                  key={order._id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="card p-5 hover:border-gold-500/20 transition-colors"
                >
                  <div className="flex items-start justify-between flex-wrap gap-4">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <p className="text-xs text-slate-500 font-mono">#{order._id.slice(-8).toUpperCase()}</p>
                        <span className={`badge text-[10px] border ${status.bg} ${status.color}`}>
                          <Icon className="w-2.5 h-2.5 mr-1" />
                          {order.orderStatus.charAt(0).toUpperCase() + order.orderStatus.slice(1)}
                        </span>
                      </div>
                      <p className="text-sm text-slate-400">{new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-gold-400">₹{order.totalPrice?.toLocaleString()}</p>
                      <p className="text-xs text-slate-500">{order.orderItems?.length} items</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 mt-3 mb-4 overflow-x-auto pb-1">
                    {order.orderItems?.slice(0, 3).map((item, i) => (
                      <img key={i} src={item.image || 'https://via.placeholder.com/50'} alt={item.name} className="w-12 h-12 object-cover rounded-lg flex-shrink-0 border border-obsidian-700/60" />
                    ))}
                    {(order.orderItems?.length || 0) > 3 && (
                      <div className="w-12 h-12 bg-obsidian-700 rounded-lg flex items-center justify-center flex-shrink-0 text-xs text-slate-400">+{order.orderItems.length - 3}</div>
                    )}
                  </div>
                  <Link to={`/orders/${order._id}`} className="flex items-center gap-1 text-sm text-gold-400 hover:text-gold-300 transition-colors">
                    View Details <ChevronRight className="w-4 h-4" />
                  </Link>
                </motion.div>
              );
            })}

            {totalPages > 1 && (
              <div className="flex justify-center gap-2 mt-6">
                <button onClick={() => setPage(p => p - 1)} disabled={page === 1} className="btn-secondary px-4 py-2 text-sm disabled:opacity-40">Previous</button>
                <span className="px-4 py-2 text-sm text-slate-400">Page {page} of {totalPages}</span>
                <button onClick={() => setPage(p => p + 1)} disabled={page === totalPages} className="btn-secondary px-4 py-2 text-sm disabled:opacity-40">Next</button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Orders;
