import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { orderAPI } from '../../services/api';
import { ArrowLeft, Package } from 'lucide-react';

const OrderDetail = () => {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    orderAPI.getOne(id).then(r => setOrder(r.data.order)).finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="min-h-screen pt-24 flex items-center justify-center"><div className="w-10 h-10 border-2 border-obsidian-700 border-t-gold-400 rounded-full animate-spin" /></div>;
  if (!order) return <div className="min-h-screen pt-24 text-center"><p className="text-slate-400">Order not found</p></div>;

  const steps = ['pending', 'processing', 'shipped', 'delivered'];
  const currentStep = steps.indexOf(order.orderStatus);

  return (
    <div className="min-h-screen pt-20">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
        <Link to="/orders" className="flex items-center gap-2 text-slate-400 hover:text-gold-400 transition-colors mb-6 text-sm">
          <ArrowLeft className="w-4 h-4" /> Back to Orders
        </Link>

        <div className="flex items-start justify-between mb-8 flex-wrap gap-4">
          <div>
            <h1 className="font-display text-3xl font-light text-slate-100">Order Details</h1>
            <p className="text-slate-500 text-sm mt-1">ID: <span className="font-mono text-gold-400">#{order._id.slice(-12).toUpperCase()}</span></p>
          </div>
          <p className="text-sm text-slate-500">{new Date(order.createdAt).toLocaleDateString('en-IN', { dateStyle: 'long' })}</p>
        </div>

        {/* Tracking */}
        {order.orderStatus !== 'cancelled' && (
          <div className="card p-6 mb-6">
            <h3 className="font-semibold text-slate-200 mb-5">Order Tracking</h3>
            <div className="flex items-center">
              {steps.map((step, i) => (
                <div key={step} className="flex items-center flex-1">
                  <div className="flex flex-col items-center">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold border-2 ${i <= currentStep ? 'bg-gold-500 border-gold-500 text-obsidian-900' : 'border-obsidian-600 text-slate-600'}`}>
                      {i < currentStep ? '✓' : i + 1}
                    </div>
                    <span className="text-[10px] text-slate-500 mt-1 capitalize">{step}</span>
                  </div>
                  {i < steps.length - 1 && <div className={`flex-1 h-0.5 mx-2 ${i < currentStep ? 'bg-gold-400' : 'bg-obsidian-700'}`} />}
                </div>
              ))}
            </div>
            {order.trackingNumber && <p className="text-sm text-slate-400 mt-4">Tracking: <span className="text-gold-400 font-mono">{order.trackingNumber}</span></p>}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <div className="card p-5">
            <h3 className="font-semibold text-slate-200 mb-3">Shipping Address</h3>
            <p className="font-semibold text-slate-300">{order.shippingAddress?.name}</p>
            <p className="text-slate-400 text-sm">{order.shippingAddress?.street}</p>
            <p className="text-slate-400 text-sm">{order.shippingAddress?.city}, {order.shippingAddress?.state} - {order.shippingAddress?.pincode}</p>
            <p className="text-slate-500 text-sm">{order.shippingAddress?.phone}</p>
          </div>

          <div className="card p-5">
            <h3 className="font-semibold text-slate-200 mb-3">Payment Info</h3>
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between"><span className="text-slate-500">Method</span><span className="text-slate-300 capitalize">{order.paymentMethod}</span></div>
              <div className="flex justify-between"><span className="text-slate-500">Status</span>
                <span className={order.paymentStatus === 'paid' ? 'text-emerald-400' : 'text-yellow-400'}>
                  {order.paymentStatus?.charAt(0).toUpperCase() + order.paymentStatus?.slice(1)}
                </span>
              </div>
              <div className="flex justify-between text-base font-semibold border-t border-obsidian-700/60 pt-2 mt-2">
                <span className="text-slate-300">Total</span>
                <span className="text-gold-400">₹{order.totalPrice?.toLocaleString()}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="card p-5">
          <h3 className="font-semibold text-slate-200 mb-4">Order Items</h3>
          <div className="space-y-4">
            {order.orderItems?.map((item, i) => (
              <div key={i} className="flex items-center gap-4">
                <img src={item.image || 'https://via.placeholder.com/60'} alt={item.name} className="w-16 h-16 object-cover rounded-xl border border-obsidian-700/60" />
                <div className="flex-1">
                  <p className="font-medium text-slate-200">{item.name}</p>
                  <p className="text-sm text-slate-500">Qty: {item.quantity}</p>
                </div>
                <span className="font-semibold text-gold-400">₹{(item.price * item.quantity).toLocaleString()}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderDetail;
