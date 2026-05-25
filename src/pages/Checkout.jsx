import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { MapPin, CreditCard, CheckCircle, Plus, Edit2 } from 'lucide-react';
import useCartStore from '../store/cartStore';
import useAuthStore from '../store/authStore';
import { orderAPI, paymentAPI } from '../services/api';
import toast from 'react-hot-toast';

const STEPS = ['Address', 'Review Order', 'Payment'];

const Checkout = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const couponFromCart = location.state?.coupon;

  const { items, totalAmount, clearCart } = useCartStore();
  const { user } = useAuthStore();

  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [selectedAddress, setSelectedAddress] = useState(
    user?.addresses?.find(a => a.isDefault) || user?.addresses?.[0] || null
  );
  const [newAddress, setNewAddress] = useState({
    name: user?.name || '', street: '', city: '', state: '', pincode: '', phone: user?.phone || '', country: 'India'
  });
  const [useNewAddress, setUseNewAddress] = useState(!user?.addresses?.length);

  const shipping = totalAmount > 999 ? 0 : 99;
  const tax = Math.round(totalAmount * 0.18);
  const discount = couponFromCart?.discountAmount || 0;
  const total = totalAmount + shipping + tax - discount;

  const addressToUse = useNewAddress ? newAddress : selectedAddress;

  const createOrder = async () => {
    const orderItems = items.map(item => ({
      product: item.product._id,
      name: item.product.name,
      image: item.product.images?.[0]?.url || '',
      price: item.price,
      quantity: item.quantity
    }));

    const res = await orderAPI.create({
      orderItems,
      shippingAddress: addressToUse,
      paymentMethod: 'razorpay',
      couponCode: couponFromCart?.coupon?.code
    });
    return res.data.order;
  };

  const handleRazorpay = async () => {
    setLoading(true);
    try {
      // 1. Create order in DB
      const order = await createOrder();

      // 2. Create Razorpay order
      const rpRes = await paymentAPI.createRazorpayOrder({
        amount: order.totalPrice,
        orderId: order._id
      });

      const { razorpayOrderId, keyId } = rpRes.data;

      // 3. Open Razorpay
      const options = {
        key: keyId,
        amount: Math.round(order.totalPrice * 100),
        currency: 'INR',
        name: 'JYORA Store',
        description: 'Order Payment',
        order_id: razorpayOrderId,
        handler: async (response) => {
          try {
            // 4. Verify & update order
            await paymentAPI.verifyPayment(response);
            await orderAPI.pay(order._id, response);
            navigate(`/order-success/${order._id}`);
          } catch (err) {
            toast.error('Payment verification failed. Please contact support.');
          }
        },
        prefill: {
          name: user?.name,
          email: user?.email,
          contact: addressToUse?.phone
        },
        theme: { color: '#d4a017' },
        modal: {
          ondismiss: () => {
            setLoading(false);
            toast.error('Payment cancelled');
          }
        }
      };

      if (typeof window.Razorpay === 'undefined') {
        toast.error('Razorpay not loaded. Please refresh and try again.');
        setLoading(false);
        return;
      }

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to initiate payment');
      setLoading(false);
    }
  };

  const isAddressValid = () => {
    const addr = addressToUse;
    return addr?.name && addr?.street && addr?.city && addr?.state && addr?.pincode && addr?.phone;
  };

  return (
    <div className="min-h-screen pt-20 pb-16">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
        <h1 className="font-display text-4xl font-light text-slate-100 mb-8">Checkout</h1>

        {/* Steps */}
        <div className="flex items-center gap-0 mb-10">
          {STEPS.map((s, i) => (
            <div key={s} className="flex items-center flex-1">
              <div className={`flex items-center gap-2 ${i <= step ? 'text-gold-400' : 'text-slate-600'}`}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold border-2 transition-colors ${i < step ? 'bg-gold-500 border-gold-500 text-obsidian-900' : i === step ? 'border-gold-400 text-gold-400' : 'border-obsidian-600 text-slate-600'}`}>
                  {i < step ? <CheckCircle className="w-4 h-4" /> : i + 1}
                </div>
                <span className="text-sm font-medium hidden sm:block">{s}</span>
              </div>
              {i < STEPS.length - 1 && (
                <div className={`flex-1 h-px mx-4 ${i < step ? 'bg-gold-400' : 'bg-obsidian-700'}`} />
              )}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            {/* Step 0: Address */}
            {step === 0 && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="card p-6">
                <h2 className="font-semibold text-slate-200 mb-5 flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-gold-400" /> Delivery Address
                </h2>

                {user?.addresses?.length > 0 && (
                  <div className="space-y-3 mb-6">
                    {user.addresses.map((addr, i) => (
                      <label key={i} className={`flex gap-3 p-4 rounded-xl border-2 cursor-pointer transition-all ${!useNewAddress && selectedAddress === addr ? 'border-gold-400 bg-gold-500/5' : 'border-obsidian-700/60 hover:border-gold-500/30'}`}>
                        <input
                          type="radio"
                          checked={!useNewAddress && selectedAddress === addr}
                          onChange={() => { setSelectedAddress(addr); setUseNewAddress(false); }}
                          className="mt-1 accent-gold-400"
                        />
                        <div>
                          <p className="font-semibold text-slate-200 text-sm">{addr.name}</p>
                          <p className="text-slate-400 text-sm">{addr.street}, {addr.city}, {addr.state} - {addr.pincode}</p>
                          <p className="text-slate-500 text-xs mt-0.5">{addr.phone}</p>
                          {addr.isDefault && <span className="badge-gold text-[10px] mt-1">Default</span>}
                        </div>
                      </label>
                    ))}
                    <button
                      onClick={() => setUseNewAddress(!useNewAddress)}
                      className="flex items-center gap-2 text-sm text-gold-400 hover:text-gold-300 mt-2"
                    >
                      <Plus className="w-4 h-4" />
                      {useNewAddress ? 'Use saved address' : 'Add new address'}
                    </button>
                  </div>
                )}

                {(useNewAddress || !user?.addresses?.length) && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {[
                      { key: 'name', label: 'Full Name', placeholder: 'John Doe', span: 2 },
                      { key: 'phone', label: 'Phone Number', placeholder: '+91 9876543210' },
                      { key: 'pincode', label: 'Pincode', placeholder: '400001' },
                      { key: 'street', label: 'Street Address', placeholder: 'House No, Street, Area', span: 2 },
                      { key: 'city', label: 'City', placeholder: 'Mumbai' },
                      { key: 'state', label: 'State', placeholder: 'Maharashtra' },
                    ].map(({ key, label, placeholder, span }) => (
                      <div key={key} className={span === 2 ? 'col-span-full' : ''}>
                        <label className="label">{label}</label>
                        <input
                          type="text"
                          value={newAddress[key]}
                          onChange={e => setNewAddress(a => ({ ...a, [key]: e.target.value }))}
                          placeholder={placeholder}
                          className="input"
                          required
                        />
                      </div>
                    ))}
                  </div>
                )}

                <button
                  onClick={() => setStep(1)}
                  disabled={!isAddressValid()}
                  className="btn-primary w-full mt-6 disabled:opacity-50"
                >
                  Continue to Review
                </button>
              </motion.div>
            )}

            {/* Step 1: Review Order */}
            {step === 1 && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
                <div className="card p-5">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="font-semibold text-slate-200">Delivery To</h2>
                    <button onClick={() => setStep(0)} className="text-xs text-gold-400 flex items-center gap-1">
                      <Edit2 className="w-3 h-3" /> Edit
                    </button>
                  </div>
                  <p className="font-semibold text-slate-300">{addressToUse?.name}</p>
                  <p className="text-slate-400 text-sm">{addressToUse?.street}, {addressToUse?.city}, {addressToUse?.state} - {addressToUse?.pincode}</p>
                  <p className="text-slate-500 text-sm mt-1">{addressToUse?.phone}</p>
                </div>

                <div className="card p-5">
                  <h2 className="font-semibold text-slate-200 mb-4">Order Items ({items.length})</h2>
                  <div className="space-y-3">
                    {items.map(item => (
                      <div key={item._id} className="flex gap-3 items-center">
                        <img src={item.product?.images?.[0]?.url || 'https://via.placeholder.com/60'} alt="" className="w-14 h-14 object-cover rounded-lg" />
                        <div className="flex-1">
                          <p className="text-sm font-medium text-slate-200 line-clamp-1">{item.product?.name}</p>
                          <p className="text-xs text-slate-500">Qty: {item.quantity}</p>
                        </div>
                        <span className="font-semibold text-gold-400 text-sm">₹{(item.price * item.quantity).toLocaleString()}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <button onClick={() => setStep(2)} className="btn-primary w-full gap-2">
                  <CreditCard className="w-4 h-4" /> Proceed to Payment
                </button>
              </motion.div>
            )}

            {/* Step 2: Payment */}
            {step === 2 && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="card p-6">
                <h2 className="font-semibold text-slate-200 mb-6 flex items-center gap-2">
                  <CreditCard className="w-5 h-5 text-gold-400" /> Payment
                </h2>
                <div className="p-4 bg-obsidian-800/50 rounded-xl border border-obsidian-700/40 mb-6">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-obsidian-700 rounded-lg flex items-center justify-center">
                      <CreditCard className="w-5 h-5 text-gold-400" />
                    </div>
                    <div>
                      <p className="font-semibold text-slate-200">Pay with Razorpay</p>
                      <p className="text-xs text-slate-500">UPI, Cards, Net Banking, Wallets & more</p>
                    </div>
                  </div>
                </div>

                <div className="space-y-2 text-sm text-slate-500 mb-6">
                  <div className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-emerald-400" /> 256-bit SSL Encryption</div>
                  <div className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-emerald-400" /> Powered by Razorpay</div>
                  <div className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-emerald-400" /> RBI regulated payment gateway</div>
                </div>

                <button
                  onClick={handleRazorpay}
                  disabled={loading}
                  className="btn-primary w-full py-4 text-base gap-2"
                >
                  {loading
                    ? <span className="w-5 h-5 border-2 border-obsidian-900/30 border-t-obsidian-900 rounded-full animate-spin" />
                    : <CreditCard className="w-5 h-5" />}
                  Pay ₹{total.toLocaleString()}
                </button>
              </motion.div>
            )}
          </div>

          {/* Order Summary Sidebar */}
          <div>
            <div className="card p-5 sticky top-24">
              <h3 className="font-semibold text-slate-200 mb-4">Order Summary</h3>
              <div className="space-y-3 text-sm mb-4">
                <div className="flex justify-between text-slate-400">
                  <span>Subtotal ({items.length} items)</span>
                  <span>₹{totalAmount.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>Shipping</span>
                  <span className={shipping === 0 ? 'text-emerald-400' : ''}>{shipping === 0 ? 'FREE' : `₹${shipping}`}</span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>Tax (18%)</span>
                  <span>₹{tax.toLocaleString()}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-emerald-400">
                    <span>Coupon</span>
                    <span>-₹{discount.toLocaleString()}</span>
                  </div>
                )}
                <div className="border-t border-obsidian-700/60 pt-3 flex justify-between font-bold text-slate-100 text-base">
                  <span>Total</span>
                  <span>₹{total.toLocaleString()}</span>
                </div>
              </div>
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {items.map(item => (
                  <div key={item._id} className="flex items-center gap-2 py-1.5 border-t border-obsidian-700/30">
                    <img src={item.product?.images?.[0]?.url || 'https://via.placeholder.com/40'} alt="" className="w-10 h-10 object-cover rounded-lg flex-shrink-0" />
                    <p className="text-xs text-slate-400 line-clamp-2 flex-1">{item.product?.name}</p>
                    <span className="text-xs font-semibold text-slate-300">x{item.quantity}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
