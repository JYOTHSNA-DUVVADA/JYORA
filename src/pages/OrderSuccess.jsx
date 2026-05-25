import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CheckCircle, Package, ArrowRight, Crown } from 'lucide-react';
import { orderAPI } from '../services/api';

const OrderSuccess = () => {
  const { id } = useParams();
  const [order, setOrder] = useState(null);

  useEffect(() => {
    orderAPI.getOne(id).then(r => setOrder(r.data.order)).catch(() => {});
  }, [id]);

  return (
    <div className="min-h-screen pt-20 flex items-center justify-center px-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-lg w-full text-center"
      >
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
          className="w-24 h-24 bg-emerald-500/15 border border-emerald-500/30 rounded-full flex items-center justify-center mx-auto mb-6"
        >
          <CheckCircle className="w-12 h-12 text-emerald-400" />
        </motion.div>

        <h1 className="font-display text-4xl font-light text-slate-100 mb-3">Order Confirmed!</h1>
        <p className="text-slate-400 mb-2">Thank you for shopping with JYORA</p>
        {order && (
          <p className="text-sm text-slate-500 mb-8">
            Order ID: <span className="text-gold-400 font-mono">{order._id}</span>
          </p>
        )}

        {order && (
          <div className="card p-5 text-left mb-8">
            <h3 className="font-semibold text-slate-200 mb-3">Order Summary</h3>
            <div className="space-y-2 text-sm">
              {order.orderItems?.map((item, i) => (
                <div key={i} className="flex justify-between text-slate-400">
                  <span className="truncate max-w-[200px]">{item.name} × {item.quantity}</span>
                  <span>₹{(item.price * item.quantity).toLocaleString()}</span>
                </div>
              ))}
              <div className="border-t border-obsidian-700/60 pt-2 flex justify-between font-semibold text-slate-200">
                <span>Total</span>
                <span>₹{order.totalPrice?.toLocaleString()}</span>
              </div>
            </div>
          </div>
        )}

        <div className="flex flex-col sm:flex-row gap-3">
          <Link to="/orders" className="btn-primary flex-1 gap-2">
            <Package className="w-4 h-4" /> Track Order
          </Link>
          <Link to="/products" className="btn-secondary flex-1 gap-2">
            Continue Shopping <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </motion.div>
    </div>
  );
};

export default OrderSuccess;
