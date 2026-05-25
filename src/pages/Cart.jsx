import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ShoppingBag, Trash2, Plus, Minus, ArrowRight, Tag, RefreshCw } from 'lucide-react';
import useCartStore from '../store/cartStore';
import useAuthStore from '../store/authStore';
import { useState } from 'react';
import { couponAPI } from '../services/api';
import toast from 'react-hot-toast';

const Cart = () => {
  const { items, totalAmount, updateQuantity, removeItem, clearCart, itemCount } = useCartStore();
  const { isAuthenticated } = useAuthStore();
  const [couponCode, setCouponCode] = useState('');
  const [couponData, setCouponData] = useState(null);
  const [applyingCoupon, setApplyingCoupon] = useState(false);

  const shipping = totalAmount > 999 ? 0 : 99;
  const tax = Math.round(totalAmount * 0.18);
  const discount = couponData?.discountAmount || 0;
  const grandTotal = totalAmount + shipping + tax - discount;

  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) return;
    setApplyingCoupon(true);
    try {
      const res = await couponAPI.apply({ code: couponCode, cartTotal: totalAmount });
      setCouponData(res.data);
      toast.success(`Coupon applied! Saved ₹${res.data.discountAmount}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid coupon');
    } finally {
      setApplyingCoupon(false);
    }
  };

  if (!isAuthenticated) return (
    <div className="min-h-screen pt-24 flex items-center justify-center">
      <div className="text-center">
        <ShoppingBag className="w-16 h-16 text-slate-600 mx-auto mb-4" />
        <h2 className="text-xl font-semibold text-slate-300 mb-3">Sign in to view your cart</h2>
        <Link to="/login" className="btn-primary">Sign In</Link>
      </div>
    </div>
  );

  if (items.length === 0) return (
    <div className="min-h-screen pt-24 flex items-center justify-center">
      <div className="text-center">
        <div className="w-24 h-24 bg-obsidian-800 rounded-full flex items-center justify-center mx-auto mb-6">
          <ShoppingBag className="w-10 h-10 text-slate-600" />
        </div>
        <h2 className="text-2xl font-semibold text-slate-300 mb-3">Your cart is empty</h2>
        <p className="text-slate-500 mb-8">Explore our premium collection and add items to your cart</p>
        <Link to="/products" className="btn-primary gap-2">
          Explore Products <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen pt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        <div className="flex items-center justify-between mb-8">
          <h1 className="font-display text-4xl font-light text-slate-100">Shopping Cart</h1>
          <span className="badge-gold">{itemCount} items</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Items */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex justify-end">
              <button onClick={clearCart} className="flex items-center gap-2 text-sm text-slate-500 hover:text-red-400 transition-colors">
                <Trash2 className="w-3.5 h-3.5" /> Clear Cart
              </button>
            </div>

            <AnimatePresence>
              {items.map((item) => {
                const product = item.product;
                if (!product) return null;
                return (
                  <motion.div
                    key={item._id}
                    layout
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: -100 }}
                    className="card p-5 flex gap-5"
                  >
                    <Link to={`/products/${product.slug || product._id}`}>
                      <img
                        src={product.images?.[0]?.url || 'https://via.placeholder.com/120'}
                        alt={product.name}
                        className="w-24 h-24 sm:w-28 sm:h-28 object-cover rounded-xl flex-shrink-0"
                      />
                    </Link>

                    <div className="flex-1 min-w-0">
                      <Link
                        to={`/products/${product.slug || product._id}`}
                        className="font-medium text-slate-200 hover:text-gold-400 transition-colors line-clamp-2 mb-1"
                      >
                        {product.name}
                      </Link>
                      <p className="text-sm text-slate-500 mb-3">Unit price: ₹{item.price.toLocaleString()}</p>

                      <div className="flex items-center justify-between flex-wrap gap-4">
                        <div className="flex items-center gap-2 bg-obsidian-700 rounded-xl p-1">
                          <button
                            onClick={() => item.quantity > 1 ? updateQuantity(item._id, item.quantity - 1) : removeItem(item._id)}
                            className="w-8 h-8 flex items-center justify-center text-slate-400 hover:text-slate-200 transition-colors"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="w-8 text-center font-semibold text-slate-100">{item.quantity}</span>
                          <button
                            onClick={() => updateQuantity(item._id, item.quantity + 1)}
                            disabled={item.quantity >= product.stock}
                            className="w-8 h-8 flex items-center justify-center text-slate-400 hover:text-slate-200 transition-colors disabled:opacity-40"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <div className="flex items-center gap-4">
                          <span className="font-semibold text-gold-400 text-lg">
                            ₹{(item.price * item.quantity).toLocaleString()}
                          </span>
                          <button
                            onClick={() => removeItem(item._id)}
                            className="p-2 text-slate-600 hover:text-red-400 transition-colors hover:bg-red-500/10 rounded-lg"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>

          {/* Summary */}
          <div className="space-y-4">
            {/* Coupon */}
            <div className="card p-5">
              <h3 className="font-semibold text-slate-200 mb-4 flex items-center gap-2">
                <Tag className="w-4 h-4 text-gold-400" /> Apply Coupon
              </h3>
              {couponData ? (
                <div className="flex items-center justify-between p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-lg">
                  <div>
                    <p className="text-sm font-semibold text-emerald-400">{couponData.coupon.code}</p>
                    <p className="text-xs text-slate-500">Saved ₹{couponData.discountAmount}</p>
                  </div>
                  <button onClick={() => { setCouponData(null); setCouponCode(''); }} className="text-slate-500 hover:text-red-400">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={couponCode}
                    onChange={e => setCouponCode(e.target.value.toUpperCase())}
                    placeholder="Enter coupon code"
                    className="input flex-1 text-sm py-2.5"
                  />
                  <button
                    onClick={handleApplyCoupon}
                    disabled={applyingCoupon}
                    className="btn-secondary px-4 py-2.5 text-sm"
                  >
                    {applyingCoupon ? <RefreshCw className="w-4 h-4 animate-spin" /> : 'Apply'}
                  </button>
                </div>
              )}
            </div>

            {/* Order Summary */}
            <div className="card p-5">
              <h3 className="font-semibold text-slate-200 mb-5">Order Summary</h3>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between text-slate-400">
                  <span>Subtotal ({itemCount} items)</span>
                  <span>₹{totalAmount.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>Shipping</span>
                  <span className={shipping === 0 ? 'text-emerald-400' : ''}>{shipping === 0 ? 'FREE' : `₹${shipping}`}</span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>GST (18%)</span>
                  <span>₹{tax.toLocaleString()}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-emerald-400">
                    <span>Coupon Discount</span>
                    <span>-₹{discount.toLocaleString()}</span>
                  </div>
                )}
                <div className="border-t border-obsidian-700/60 pt-3 flex justify-between font-semibold text-slate-100 text-base">
                  <span>Total</span>
                  <span>₹{grandTotal.toLocaleString()}</span>
                </div>
              </div>
              {shipping === 0 && (
                <p className="text-xs text-emerald-400 mt-3 text-center">🎉 You qualify for free shipping!</p>
              )}
              {shipping > 0 && (
                <p className="text-xs text-slate-500 mt-3 text-center">Add ₹{(999 - totalAmount).toLocaleString()} more for free shipping</p>
              )}
              <Link
                to="/checkout"
                state={{ coupon: couponData }}
                className="btn-primary w-full text-center mt-5 gap-2"
              >
                Proceed to Checkout <ArrowRight className="w-4 h-4" />
              </Link>
              <Link to="/products" className="block text-center text-sm text-slate-500 hover:text-gold-400 transition-colors mt-3">
                Continue Shopping
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cart;
