import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ShoppingBag, Heart, Star, Minus, Plus, Share2, Shield,
  Truck, RefreshCw, ChevronRight, Check, ZoomIn
} from 'lucide-react';
import { productAPI, reviewAPI } from '../services/api';
import useCartStore from '../store/cartStore';
import useWishlistStore from '../store/wishlistStore';
import useAuthStore from '../store/authStore';
import ProductCard from '../components/product/ProductCard';
import { SkeletonDetail } from '../components/common/Skeleton';
import StarRating from '../components/common/StarRating';
import toast from 'react-hot-toast';

const ProductDetail = () => {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState('description');
  const [addingCart, setAddingCart] = useState(false);
  const [reviewForm, setReviewForm] = useState({ rating: 5, title: '', comment: '' });
  const [submittingReview, setSubmittingReview] = useState(false);
  const [zoomed, setZoomed] = useState(false);

  const { addToCart } = useCartStore();
  const { toggleWishlist, isWishlisted } = useWishlistStore();
  const { isAuthenticated } = useAuthStore();

  useEffect(() => {
    const fetch = async () => {
      setLoading(true);
      try {
        const [pRes, rRes] = await Promise.all([
          productAPI.getOne(id),
          reviewAPI.getByProduct(id)
        ]);
        const p = pRes.data.product;
        setProduct(p);
        setReviews(rRes.data.reviews || []);
        productAPI.getRelated(p._id).then(r => setRelated(r.data.products || [])).catch(() => {});
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetch();
    setSelectedImage(0);
    setQuantity(1);
    window.scrollTo({ top: 0 });
  }, [id]);

  const handleAddToCart = async () => {
    if (!isAuthenticated) { toast.error('Please login to add to cart'); return; }
    setAddingCart(true);
    await addToCart(product._id, quantity);
    setAddingCart(false);
  };

  const handleWishlist = () => {
    if (!isAuthenticated) { toast.error('Please login to manage wishlist'); return; }
    toggleWishlist(product);
  };

  const handleBuyNow = async () => {
    if (!isAuthenticated) { toast.error('Please login to continue'); return; }
    await addToCart(product._id, quantity);
    window.location.href = '/checkout';
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) { toast.error('Please login to submit a review'); return; }
    setSubmittingReview(true);
    try {
      const res = await reviewAPI.add(product._id, reviewForm);
      setReviews(prev => [res.data.review, ...prev]);
      setReviewForm({ rating: 5, title: '', comment: '' });
      toast.success('Review submitted!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit review');
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) return (
    <div className="min-h-screen pt-24 max-w-7xl mx-auto px-4 sm:px-6">
      <SkeletonDetail />
    </div>
  );

  if (!product) return (
    <div className="min-h-screen pt-24 flex items-center justify-center">
      <div className="text-center">
        <h2 className="text-2xl font-semibold text-slate-300 mb-4">Product not found</h2>
        <Link to="/products" className="btn-primary">Browse Products</Link>
      </div>
    </div>
  );

  const images = product.images?.length > 0
    ? product.images
    : [{ url: 'https://via.placeholder.com/600x700/111520/d4a017?text=LUXE' }];

  const wishlisted = isWishlisted(product._id);
  const inStock = product.stock > 0;

  return (
    <div className="min-h-screen pt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-sm text-slate-500 mb-8">
          <Link to="/" className="hover:text-gold-400 transition-colors">Home</Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <Link to="/products" className="hover:text-gold-400 transition-colors">Products</Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="text-slate-400 truncate max-w-[200px]">{product.name}</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-20">
          {/* Image Gallery */}
          <div className="space-y-4">
            {/* Main Image */}
            <div
              className="relative aspect-square bg-obsidian-800 rounded-2xl overflow-hidden cursor-zoom-in border border-obsidian-700/60"
              onClick={() => setZoomed(true)}
            >
              <AnimatePresence mode="wait">
                <motion.img
                  key={selectedImage}
                  src={images[selectedImage]?.url}
                  alt={product.name}
                  className="w-full h-full object-cover"
                  initial={{ opacity: 0, scale: 1.05 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.3 }}
                />
              </AnimatePresence>
              <button className="absolute top-4 right-4 w-9 h-9 bg-obsidian-900/70 backdrop-blur rounded-full flex items-center justify-center text-slate-400 hover:text-slate-200 transition-colors">
                <ZoomIn className="w-4 h-4" />
              </button>
              {product.discountPercentage > 0 && (
                <div className="absolute top-4 left-4 badge-red text-xs">
                  -{product.discountPercentage}% OFF
                </div>
              )}
            </div>

            {/* Thumbnails */}
            {images.length > 1 && (
              <div className="grid grid-cols-5 gap-3">
                {images.map((img, i) => (
                  <button
                    key={i}
                    onClick={() => setSelectedImage(i)}
                    className={`aspect-square rounded-xl overflow-hidden border-2 transition-all duration-200 ${selectedImage === i ? 'border-gold-500 shadow-gold' : 'border-obsidian-700/60 hover:border-gold-500/40'}`}
                  >
                    <img src={img.url} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Info */}
          <div>
            {/* Brand + Category */}
            <div className="flex items-center gap-2 mb-3">
              <span className="badge-gold text-xs">{product.brand}</span>
              {product.category && (
                <span className="text-xs text-slate-500">{product.category.name}</span>
              )}
            </div>

            <h1 className="font-display text-3xl md:text-4xl font-light text-slate-100 mb-4 leading-tight">
              {product.name}
            </h1>

            {/* Rating */}
            <div className="flex items-center gap-3 mb-6">
              <StarRating rating={product.ratings} size="md" />
              <span className="text-gold-400 font-medium">{product.ratings?.toFixed(1)}</span>
              <span className="text-slate-500 text-sm">({product.numReviews || 0} reviews)</span>
            </div>

            {/* Price */}
            <div className="flex items-baseline gap-4 mb-8 pb-8 border-b border-obsidian-700/60">
              <span className="font-display text-4xl font-semibold text-slate-100">
                ₹{product.price.toLocaleString()}
              </span>
              {product.originalPrice && product.originalPrice > product.price && (
                <>
                  <span className="text-xl text-slate-600 line-through">₹{product.originalPrice.toLocaleString()}</span>
                  <span className="badge-red">Save ₹{(product.originalPrice - product.price).toLocaleString()}</span>
                </>
              )}
            </div>

            {/* Short description */}
            {product.shortDescription && (
              <p className="text-slate-400 leading-relaxed mb-6">{product.shortDescription}</p>
            )}

            {/* Stock */}
            <div className="flex items-center gap-2 mb-6">
              <div className={`w-2 h-2 rounded-full ${inStock ? 'bg-emerald-400' : 'bg-red-400'}`} />
              <span className={`text-sm font-medium ${inStock ? 'text-emerald-400' : 'text-red-400'}`}>
                {inStock ? `In Stock (${product.stock} available)` : 'Out of Stock'}
              </span>
            </div>

            {/* Quantity */}
            {inStock && (
              <div className="flex items-center gap-4 mb-6">
                <span className="text-sm text-slate-400">Quantity</span>
                <div className="flex items-center gap-2 bg-obsidian-800 rounded-xl border border-obsidian-700/60 p-1">
                  <button
                    onClick={() => setQuantity(q => Math.max(1, q - 1))}
                    className="w-9 h-9 flex items-center justify-center text-slate-400 hover:text-slate-200 transition-colors"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="w-10 text-center font-semibold text-slate-100">{quantity}</span>
                  <button
                    onClick={() => setQuantity(q => Math.min(product.stock, q + 1))}
                    className="w-9 h-9 flex items-center justify-center text-slate-400 hover:text-slate-200 transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {/* CTAs */}
            <div className="flex gap-3 mb-8">
              <button
                onClick={handleAddToCart}
                disabled={!inStock || addingCart}
                className="flex-1 btn-primary py-4 gap-2 text-base"
              >
                {addingCart
                  ? <span className="w-5 h-5 border-2 border-obsidian-900/30 border-t-obsidian-900 rounded-full animate-spin" />
                  : <ShoppingBag className="w-5 h-5" />}
                {inStock ? 'Add to Cart' : 'Out of Stock'}
              </button>
              <button
                onClick={handleBuyNow}
                disabled={!inStock}
                className="flex-1 btn-secondary py-4 text-base"
              >
                Buy Now
              </button>
              <button
                onClick={handleWishlist}
                className={`w-14 h-14 rounded-xl border transition-all duration-200 flex items-center justify-center ${wishlisted ? 'bg-red-500/15 border-red-500/40 text-red-400' : 'bg-obsidian-800 border-obsidian-700/60 text-slate-400 hover:border-red-500/40 hover:text-red-400'}`}
              >
                <Heart className={`w-5 h-5 ${wishlisted ? 'fill-red-400' : ''}`} />
              </button>
            </div>

            {/* Trust Badges */}
            <div className="grid grid-cols-3 gap-3 p-4 bg-obsidian-800/50 rounded-xl border border-obsidian-700/40">
              {[
                { icon: Truck, label: 'Free Delivery', sub: 'Orders above ₹999' },
                { icon: RefreshCw, label: 'Easy Returns', sub: '30-day policy' },
                { icon: Shield, label: 'Secure', sub: '100% safe payment' },
              ].map(({ icon: Icon, label, sub }) => (
                <div key={label} className="flex flex-col items-center text-center gap-1.5">
                  <Icon className="w-5 h-5 text-gold-400" />
                  <span className="text-xs font-medium text-slate-300">{label}</span>
                  <span className="text-[10px] text-slate-500">{sub}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="mb-16">
          <div className="flex gap-0 border-b border-obsidian-700/60 mb-8 overflow-x-auto">
            {['description', 'specifications', 'reviews'].map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-6 py-3 text-sm font-medium capitalize whitespace-nowrap transition-all border-b-2 -mb-px ${activeTab === tab ? 'border-gold-400 text-gold-400' : 'border-transparent text-slate-500 hover:text-slate-300'}`}
              >
                {tab} {tab === 'reviews' && `(${reviews.length})`}
              </button>
            ))}
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              {activeTab === 'description' && (
                <div className="prose prose-invert max-w-none">
                  <p className="text-slate-400 leading-relaxed whitespace-pre-wrap">{product.description}</p>
                </div>
              )}

              {activeTab === 'specifications' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {product.specifications?.length > 0 ? (
                    product.specifications.map((spec, i) => (
                      <div key={i} className="flex justify-between items-center py-3 px-4 bg-obsidian-800/50 rounded-lg border border-obsidian-700/40">
                        <span className="text-sm text-slate-500 font-medium">{spec.key}</span>
                        <span className="text-sm text-slate-300">{spec.value}</span>
                      </div>
                    ))
                  ) : (
                    <p className="text-slate-500 col-span-2">No specifications available</p>
                  )}
                </div>
              )}

              {activeTab === 'reviews' && (
                <div className="space-y-8">
                  {/* Review summary */}
                  <div className="flex items-center gap-8 p-6 bg-obsidian-800/50 rounded-xl border border-obsidian-700/40">
                    <div className="text-center">
                      <div className="font-display text-5xl font-light text-gold-400 mb-1">{product.ratings?.toFixed(1) || '0.0'}</div>
                      <StarRating rating={product.ratings} size="md" />
                      <p className="text-xs text-slate-500 mt-1">{product.numReviews || 0} reviews</p>
                    </div>
                    <div className="flex-1 space-y-2">
                      {[5, 4, 3, 2, 1].map(r => {
                        const count = reviews.filter(rev => rev.rating === r).length;
                        const pct = reviews.length > 0 ? (count / reviews.length) * 100 : 0;
                        return (
                          <div key={r} className="flex items-center gap-3">
                            <span className="text-xs text-slate-500 w-2">{r}</span>
                            <Star className="w-3 h-3 text-gold-400 fill-gold-400" />
                            <div className="flex-1 h-1.5 bg-obsidian-700 rounded-full overflow-hidden">
                              <div className="h-full bg-gold-400 rounded-full" style={{ width: `${pct}%` }} />
                            </div>
                            <span className="text-xs text-slate-500 w-6">{count}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Reviews list */}
                  <div className="space-y-4">
                    {reviews.map(review => (
                      <div key={review._id} className="card p-5">
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-full bg-gold-500/15 border border-gold-500/30 flex items-center justify-center">
                              <span className="text-gold-400 text-sm font-semibold">{review.user?.name?.[0]?.toUpperCase()}</span>
                            </div>
                            <div>
                              <p className="text-sm font-semibold text-slate-200">{review.user?.name}</p>
                              <StarRating rating={review.rating} size="sm" />
                            </div>
                          </div>
                          <span className="text-xs text-slate-600">{new Date(review.createdAt).toLocaleDateString()}</span>
                        </div>
                        <h4 className="text-sm font-semibold text-slate-300 mb-1">{review.title}</h4>
                        <p className="text-sm text-slate-400 leading-relaxed">{review.comment}</p>
                      </div>
                    ))}

                    {reviews.length === 0 && (
                      <p className="text-slate-500 text-center py-8">No reviews yet. Be the first to review!</p>
                    )}
                  </div>

                  {/* Write Review */}
                  {isAuthenticated && (
                    <div className="card p-6">
                      <h3 className="font-semibold text-slate-200 mb-5">Write a Review</h3>
                      <form onSubmit={handleReviewSubmit} className="space-y-4">
                        <div>
                          <label className="label">Rating</label>
                          <StarRating
                            rating={reviewForm.rating}
                            size="lg"
                            interactive
                            onChange={r => setReviewForm(f => ({ ...f, rating: r }))}
                          />
                        </div>
                        <div>
                          <label className="label">Title</label>
                          <input
                            type="text"
                            value={reviewForm.title}
                            onChange={e => setReviewForm(f => ({ ...f, title: e.target.value }))}
                            placeholder="Summarize your experience"
                            className="input"
                            required
                          />
                        </div>
                        <div>
                          <label className="label">Comment</label>
                          <textarea
                            value={reviewForm.comment}
                            onChange={e => setReviewForm(f => ({ ...f, comment: e.target.value }))}
                            placeholder="Share your experience with this product..."
                            rows={4}
                            className="input resize-none"
                            required
                          />
                        </div>
                        <button type="submit" disabled={submittingReview} className="btn-primary gap-2">
                          {submittingReview ? <span className="w-4 h-4 border-2 border-obsidian-900/30 border-t-obsidian-900 rounded-full animate-spin" /> : <Check className="w-4 h-4" />}
                          Submit Review
                        </button>
                      </form>
                    </div>
                  )}
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Related Products */}
        {related.length > 0 && (
          <div>
            <h2 className="font-display text-3xl font-light text-slate-100 mb-8">You May Also Like</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
              {related.map((p, i) => <ProductCard key={p._id} product={p} index={i} />)}
            </div>
          </div>
        )}
      </div>

      {/* Zoom Modal */}
      <AnimatePresence>
        {zoomed && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setZoomed(false)}
            className="fixed inset-0 bg-obsidian-950/95 z-50 flex items-center justify-center p-4 cursor-zoom-out"
          >
            <img
              src={images[selectedImage]?.url}
              alt={product.name}
              className="max-w-full max-h-full object-contain rounded-2xl"
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ProductDetail;
