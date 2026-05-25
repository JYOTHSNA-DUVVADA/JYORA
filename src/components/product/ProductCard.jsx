import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Heart, ShoppingBag, Eye, Star } from 'lucide-react';
import useCartStore from '../../store/cartStore';
import useWishlistStore from '../../store/wishlistStore';
import useAuthStore from '../../store/authStore';
import toast from 'react-hot-toast';

const ProductCard = ({ product, index = 0 }) => {
  const [hovered, setHovered] = useState(false);
  const [imgIdx, setImgIdx] = useState(0);
  const [loading, setLoading] = useState(false);
  const { addToCart } = useCartStore();
  const { toggleWishlist, isWishlisted } = useWishlistStore();
  const { isAuthenticated } = useAuthStore();

  const wishlisted = isWishlisted(product._id);
  const primaryImg = product.images?.[0]?.url || 'https://via.placeholder.com/400x500/111520/d4a017?text=LUXE';
  const secondaryImg = product.images?.[1]?.url || primaryImg;

  const handleAddToCart = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      toast.error('Please login to add to cart');
      return;
    }
    setLoading(true);
    await addToCart(product._id, 1);
    setLoading(false);
  };

  const handleWishlist = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      toast.error('Please login to manage wishlist');
      return;
    }
    await toggleWishlist(product);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.05 }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="group"
    >
      <Link to={`/products/${product._id}`} className="block">
        <div className="card overflow-hidden hover:border-gold-500/30 hover:-translate-y-1 transition-all duration-300">
          {/* Image */}
          <div className="relative aspect-[4/5] overflow-hidden bg-obsidian-800">
            <motion.img
              src={hovered ? secondaryImg : primaryImg}
              alt={product.name}
              className="w-full h-full object-cover"
              animate={{ scale: hovered ? 1.06 : 1 }}
              transition={{ duration: 0.5 }}
            />

            {/* Badges */}
            <div className="absolute top-3 left-3 flex flex-col gap-1.5">
              {product.discountPercentage > 0 && (
                <span className="badge-red text-[10px]">-{product.discountPercentage}%</span>
              )}
              {product.isBestSeller && (
                <span className="badge-gold text-[10px]">Best Seller</span>
              )}
              {product.isTrending && (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-purple-500/20 text-purple-300 border border-purple-500/30">Trending</span>
              )}
              {product.stock === 0 && (
                <span className="badge bg-slate-700/80 text-slate-400 text-[10px]">Out of Stock</span>
              )}
            </div>

            {/* Actions overlay */}
            <div className={`absolute inset-0 bg-gradient-to-t from-obsidian-950/80 via-transparent to-transparent transition-opacity duration-300 ${hovered ? 'opacity-100' : 'opacity-0'}`} />
            
            {/* Wishlist btn */}
            <button
              onClick={handleWishlist}
              className={`absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center transition-all duration-200 ${
                wishlisted ? 'bg-red-500/20 border border-red-500/40' : 'bg-obsidian-900/60 border border-obsidian-700/60'
              } ${hovered ? 'opacity-100 scale-100' : 'opacity-0 scale-75'}`}
            >
              <Heart className={`w-3.5 h-3.5 ${wishlisted ? 'text-red-400 fill-red-400' : 'text-slate-300'}`} />
            </button>

            {/* Add to cart btn */}
            <div className={`absolute bottom-3 left-3 right-3 transition-all duration-300 ${hovered ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
              <button
                onClick={handleAddToCart}
                disabled={loading || product.stock === 0}
                className="w-full py-2.5 bg-gold-500 hover:bg-gold-400 text-obsidian-900 text-sm font-semibold rounded-lg flex items-center justify-center gap-2 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <span className="w-4 h-4 border-2 border-obsidian-900/30 border-t-obsidian-900 rounded-full animate-spin" />
                ) : (
                  <ShoppingBag className="w-4 h-4" />
                )}
                {product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
              </button>
            </div>
          </div>

          {/* Info */}
          <div className="p-4">
            <p className="text-[11px] text-slate-600 uppercase tracking-wider mb-1 font-medium">{product.brand}</p>
            <h3 className="text-sm font-medium text-slate-200 mb-2 line-clamp-2 group-hover:text-gold-300 transition-colors">
              {product.name}
            </h3>

            {/* Rating */}
            <div className="flex items-center gap-2 mb-3">
              <div className="flex items-center gap-0.5">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className={`w-3 h-3 ${i < Math.floor(product.ratings) ? 'text-gold-400 fill-gold-400' : 'text-obsidian-600 fill-obsidian-700'}`}
                  />
                ))}
              </div>
              <span className="text-[11px] text-slate-600">({product.numReviews || 0})</span>
            </div>

            {/* Price */}
            <div className="flex items-center gap-2">
              <span className="font-semibold text-slate-100">₹{product.price.toLocaleString()}</span>
              {product.originalPrice && product.originalPrice > product.price && (
                <span className="text-xs text-slate-600 line-through">₹{product.originalPrice.toLocaleString()}</span>
              )}
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
};

export default ProductCard;
