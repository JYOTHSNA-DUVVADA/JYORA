import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { adminAPI } from '../../services/api';
import {
  Users, Package, ShoppingCart, DollarSign,
  TrendingUp, ArrowUpRight, ArrowDownRight, Clock
} from 'lucide-react';

const StatCard = ({ title, value, icon: Icon, change, color = 'gold', index }) => {
  const colors = {
    gold: 'from-gold-500/20 to-gold-700/5 border-gold-500/20 text-gold-400',
    blue: 'from-blue-500/20 to-blue-700/5 border-blue-500/20 text-blue-400',
    emerald: 'from-emerald-500/20 to-emerald-700/5 border-emerald-500/20 text-emerald-400',
    purple: 'from-purple-500/20 to-purple-700/5 border-purple-500/20 text-purple-400',
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.08 }}
      className={`card p-5 bg-gradient-to-br ${colors[color]}`}
    >
      <div className="flex items-start justify-between mb-4">
        <div>
          <p className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-1">{title}</p>
          <p className="text-2xl font-bold text-slate-100">{value}</p>
        </div>
        <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${colors[color]} flex items-center justify-center flex-shrink-0`}>
          <Icon className="w-5 h-5" />
        </div>
      </div>
      {change !== undefined && (
        <div className={`flex items-center gap-1 text-xs ${change >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
          {change >= 0 ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
          <span>{Math.abs(change)}% from last month</span>
        </div>
      )}
    </motion.div>
  );
};

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const AdminDashboard = () => {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminAPI.getAnalytics()
      .then(r => setAnalytics(r.data.analytics))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => <div key={i} className="shimmer-base h-28 rounded-xl" />)}
      </div>
      <div className="shimmer-base h-64 rounded-xl" />
    </div>
  );

  const maxRevenue = Math.max(...(analytics?.monthlyRevenue?.map(m => m.revenue) || [1]));

  const statusColors = {
    pending: 'text-yellow-400 bg-yellow-400/10',
    processing: 'text-blue-400 bg-blue-400/10',
    shipped: 'text-purple-400 bg-purple-400/10',
    delivered: 'text-emerald-400 bg-emerald-400/10',
    cancelled: 'text-red-400 bg-red-400/10',
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl text-slate-100 mb-1">Dashboard</h1>
        <p className="text-sm text-slate-500">Welcome back! Here's what's happening.</p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Revenue" value={`₹${(analytics?.totalRevenue || 0).toLocaleString()}`} icon={DollarSign} color="gold" index={0} />
        <StatCard title="Total Orders" value={analytics?.totalOrders || 0} icon={ShoppingCart} color="blue" index={1} />
        <StatCard title="Total Users" value={analytics?.totalUsers || 0} icon={Users} color="emerald" index={2} />
        <StatCard title="Products" value={analytics?.totalProducts || 0} icon={Package} color="purple" index={3} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Revenue Chart */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="lg:col-span-2 card p-5">
          <h3 className="font-semibold text-slate-200 mb-6 flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-gold-400" /> Monthly Revenue
          </h3>
          <div className="flex items-end gap-3 h-40">
            {analytics?.monthlyRevenue?.map((m, i) => {
              const height = maxRevenue > 0 ? (m.revenue / maxRevenue) * 100 : 0;
              return (
                <div key={i} className="flex-1 flex flex-col items-center gap-2">
                  <div className="w-full relative group">
                    <div
                      className="w-full bg-gold-500/80 hover:bg-gold-400 rounded-t-md transition-all duration-300 cursor-pointer"
                      style={{ height: `${Math.max(height, 4)}%`, minHeight: '4px' }}
                    />
                    <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-obsidian-700 text-gold-400 text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10">
                      ₹{m.revenue?.toLocaleString()}
                    </div>
                  </div>
                  <span className="text-[10px] text-slate-600">{MONTH_NAMES[(m._id?.month || 1) - 1]}</span>
                </div>
              );
            })}
          </div>
        </motion.div>

        {/* Orders by Status */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }} className="card p-5">
          <h3 className="font-semibold text-slate-200 mb-4">Orders by Status</h3>
          <div className="space-y-3">
            {analytics?.ordersByStatus?.map(item => (
              <div key={item._id} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className={`px-2 py-0.5 rounded-md text-xs font-medium capitalize ${statusColors[item._id] || 'text-slate-400 bg-slate-400/10'}`}>{item._id}</span>
                </div>
                <span className="text-sm font-semibold text-slate-200">{item.count}</span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Orders */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }} className="card p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-slate-200 flex items-center gap-2"><Clock className="w-4 h-4 text-gold-400" /> Recent Orders</h3>
          </div>
          <div className="space-y-3">
            {analytics?.recentOrders?.map(order => (
              <div key={order._id} className="flex items-center justify-between p-3 bg-obsidian-800/50 rounded-lg">
                <div>
                  <p className="text-sm font-medium text-slate-200">{order.user?.name || 'Guest'}</p>
                  <p className="text-xs text-slate-500">#{order._id.slice(-6).toUpperCase()}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-semibold text-slate-100">₹{order.totalPrice?.toLocaleString()}</p>
                  <span className={`text-xs px-2 py-0.5 rounded capitalize ${statusColors[order.orderStatus] || ''}`}>{order.orderStatus}</span>
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Top Products */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.7 }} className="card p-5">
          <h3 className="font-semibold text-slate-200 mb-4 flex items-center gap-2"><TrendingUp className="w-4 h-4 text-gold-400" /> Top Products</h3>
          <div className="space-y-3">
            {analytics?.topProducts?.map((p, i) => (
              <div key={p._id} className="flex items-center gap-3 p-3 bg-obsidian-800/50 rounded-lg">
                <span className="w-6 h-6 rounded-full bg-gold-500/20 text-gold-400 text-xs font-bold flex items-center justify-center flex-shrink-0">{i + 1}</span>
                <img src={p.images?.[0]?.url} alt={p.name} className="w-10 h-10 rounded-lg object-cover flex-shrink-0 bg-obsidian-700" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-200 truncate">{p.name}</p>
                  <p className="text-xs text-slate-500">{p.sold} sold</p>
                </div>
                <p className="text-sm font-semibold text-slate-100 flex-shrink-0">₹{p.price?.toLocaleString()}</p>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default AdminDashboard;
