import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Heart, ShoppingBag, Trash2 } from 'lucide-react';
import useWishlistStore from '../../store/wishlistStore';
import useCartStore from '../../store/cartStore';
import toast from 'react-hot-toast';

const Wishlist = () => {
  const { items, toggleWishlist } = useWishlistStore();
  const { addToCart } = useCartStore();

  const handleMoveToCart = async (product) => {
    await addToCart(product._id, 1);
    await toggleWishlist(product);
  };

  return (
    <div className="min-h-screen pt-20 max-w-6xl mx-auto px-4 sm:px-6 py-8">
      <div className="flex items-center gap-3 mb-8">
        <Heart className="w-6 h-6 text-red-400" />
        <h1 className="font-display text-3xl text-slate-100">My Wishlist</h1>
        <span className="badge-gold">{items.length} items</span>
      </div>

      {items.length === 0 ? (
        <div className="text-center py-20">
          <Heart className="w-16 h-16 text-slate-700 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-slate-300 mb-2">Your wishlist is empty</h3>
          <p className="text-slate-500 mb-6">Save items you love by clicking the heart icon</p>
          <Link to="/products" className="btn-primary">Explore Products</Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
          {items.map((product, i) => (
            <motion.div key={product._id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} className="card overflow-hidden">
              <Link to={`/products/${product.slug || product._id}`}>
                <div className="aspect-[4/5] bg-obsidian-800 overflow-hidden">
                  <img src={product.images?.[0]?.url || 'https://via.placeholder.com/300'} alt={product.name} className="w-full h-full object-cover hover:scale-105 transition-transform duration-500" />
                </div>
              </Link>
              <div className="p-4">
                <Link to={`/products/${product.slug || product._id}`}>
                  <h3 className="text-sm font-medium text-slate-200 hover:text-gold-400 transition-colors line-clamp-2 mb-2">{product.name}</h3>
                </Link>
                <p className="font-semibold text-slate-100 mb-3">₹{product.price?.toLocaleString()}</p>
                <div className="flex gap-2">
                  <button onClick={() => handleMoveToCart(product)} disabled={product.stock === 0} className="flex-1 py-2 bg-gold-500 hover:bg-gold-400 text-obsidian-900 text-xs font-semibold rounded-lg flex items-center justify-center gap-1.5 transition-colors disabled:opacity-50">
                    <ShoppingBag className="w-3.5 h-3.5" /> {product.stock === 0 ? 'Out of Stock' : 'Move to Cart'}
                  </button>
                  <button onClick={() => toggleWishlist(product)} className="w-9 h-9 flex-shrink-0 rounded-lg border border-obsidian-600 text-slate-400 hover:text-red-400 hover:border-red-500/40 flex items-center justify-center transition-colors">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Wishlist;
