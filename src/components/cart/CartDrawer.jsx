import { motion, AnimatePresence } from 'framer-motion';
import { X, ShoppingBag, Trash2, Plus, Minus, ArrowRight } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import useCartStore from '../../store/cartStore';
import useAuthStore from '../../store/authStore';

const CartDrawer = () => {
  const { isOpen, setCartOpen, items, totalAmount, updateQuantity, removeItem, itemCount } = useCartStore();
  const { isAuthenticated } = useAuthStore();
  const navigate = useNavigate();

  const handleCheckout = () => {
    setCartOpen(false);
    if (!isAuthenticated) {
      navigate('/login');
    } else {
      navigate('/checkout');
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setCartOpen(false)}
            className="fixed inset-0 bg-obsidian-950/70 backdrop-blur-sm z-50"
          />
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 300, damping: 35 }}
            className="fixed right-0 top-0 bottom-0 w-full max-w-md bg-obsidian-900 border-l border-obsidian-700/60 shadow-2xl z-50 flex flex-col"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-5 border-b border-obsidian-700/60">
              <div className="flex items-center gap-3">
                <ShoppingBag className="w-5 h-5 text-gold-400" />
                <h2 className="font-semibold text-slate-100">Your Cart</h2>
                {itemCount > 0 && (
                  <span className="badge-gold">{itemCount} items</span>
                )}
              </div>
              <button onClick={() => setCartOpen(false)} className="p-2 hover:bg-obsidian-800 rounded-lg text-slate-400 hover:text-slate-200 transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Items */}
            <div className="flex-1 overflow-y-auto">
              {items.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-center p-8">
                  <div className="w-20 h-20 bg-obsidian-800 rounded-full flex items-center justify-center mb-4">
                    <ShoppingBag className="w-8 h-8 text-slate-600" />
                  </div>
                  <h3 className="font-semibold text-slate-300 mb-2">Your cart is empty</h3>
                  <p className="text-sm text-slate-500 mb-6">Discover our curated collection</p>
                  <button
                    onClick={() => { setCartOpen(false); navigate('/products'); }}
                    className="btn-primary text-sm"
                  >
                    Shop Now
                  </button>
                </div>
              ) : (
                <div className="p-4 space-y-3">
                  {items.map((item) => {
                    const product = item.product;
                    if (!product) return null;
                    return (
                      <motion.div
                        key={item._id}
                        layout
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        className="flex gap-3 p-3 bg-obsidian-800 rounded-xl border border-obsidian-700/50"
                      >
                        <Link to={`/products/${product.slug || product._id}`} onClick={() => setCartOpen(false)}>
                          <img
                            src={product.images?.[0]?.url || 'https://via.placeholder.com/80'}
                            alt={product.name}
                            className="w-18 h-18 w-[72px] h-[72px] object-cover rounded-lg flex-shrink-0"
                          />
                        </Link>
                        <div className="flex-1 min-w-0">
                          <Link
                            to={`/products/${product.slug || product._id}`}
                            onClick={() => setCartOpen(false)}
                            className="text-sm font-medium text-slate-200 hover:text-gold-400 transition-colors line-clamp-2 mb-1"
                          >
                            {product.name}
                          </Link>
                          <p className="text-sm font-semibold text-gold-400">₹{item.price.toLocaleString()}</p>
                          <div className="flex items-center justify-between mt-2">
                            <div className="flex items-center gap-1 bg-obsidian-700 rounded-lg p-0.5">
                              <button
                                onClick={() => item.quantity > 1 ? updateQuantity(item._id, item.quantity - 1) : removeItem(item._id)}
                                className="w-7 h-7 flex items-center justify-center text-slate-400 hover:text-slate-200 transition-colors"
                              >
                                <Minus className="w-3 h-3" />
                              </button>
                              <span className="w-6 text-center text-sm font-medium text-slate-200">{item.quantity}</span>
                              <button
                                onClick={() => updateQuantity(item._id, item.quantity + 1)}
                                disabled={item.quantity >= product.stock}
                                className="w-7 h-7 flex items-center justify-center text-slate-400 hover:text-slate-200 transition-colors disabled:opacity-50"
                              >
                                <Plus className="w-3 h-3" />
                              </button>
                            </div>
                            <button
                              onClick={() => removeItem(item._id)}
                              className="p-1.5 text-slate-600 hover:text-red-400 transition-colors"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Footer */}
            {items.length > 0 && (
              <div className="border-t border-obsidian-700/60 p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Subtotal</span>
                  <span className="font-semibold text-slate-100 text-lg">₹{totalAmount.toLocaleString()}</span>
                </div>
                <p className="text-xs text-slate-500">Shipping and taxes calculated at checkout</p>
                <button onClick={handleCheckout} className="btn-primary w-full gap-2">
                  Checkout <ArrowRight className="w-4 h-4" />
                </button>
                <Link
                  to="/cart"
                  onClick={() => setCartOpen(false)}
                  className="btn-secondary w-full text-center text-sm"
                >
                  View Full Cart
                </Link>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default CartDrawer;
