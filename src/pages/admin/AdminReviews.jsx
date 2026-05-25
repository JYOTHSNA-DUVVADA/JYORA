import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Star, Trash2, MessageSquare } from 'lucide-react';
import { adminAPI } from '../../services/api';
import toast from 'react-hot-toast';

const AdminReviews = () => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminAPI.getReviews()
      .then(r => setReviews(r.data.reviews || []))
      .catch(() => toast.error('Failed to load reviews'))
      .finally(() => setLoading(false));
  }, []);

  const handleDelete = async (id) => {
    if (!confirm('Delete this review permanently?')) return;
    try {
      await adminAPI.deleteReview(id);
      setReviews(prev => prev.filter(r => r._id !== id));
      toast.success('Review deleted');
    } catch { toast.error('Delete failed'); }
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-2xl text-slate-100">Reviews</h1>
        <p className="text-sm text-slate-500">{reviews.length} total reviews</p>
      </div>

      <div className="card overflow-hidden">
        {loading ? (
          <div className="p-4 space-y-3">{[...Array(6)].map((_, i) => <div key={i} className="shimmer-base h-20 rounded-lg" />)}</div>
        ) : reviews.length === 0 ? (
          <div className="py-16 text-center">
            <MessageSquare className="w-10 h-10 text-slate-700 mx-auto mb-3" />
            <p className="text-slate-500">No reviews yet</p>
          </div>
        ) : (
          <div className="divide-y divide-obsidian-700/40">
            {reviews.map((review, i) => (
              <motion.div
                key={review._id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: i * 0.03 }}
                className="px-5 py-4 hover:bg-obsidian-800/30 transition-colors"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3 min-w-0 flex-1">
                    <div className="w-8 h-8 rounded-full bg-gold-500/20 border border-gold-500/30 flex items-center justify-center flex-shrink-0">
                      <span className="text-gold-400 text-xs font-semibold">{review.user?.name?.[0]?.toUpperCase()}</span>
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <p className="text-sm font-semibold text-slate-200">{review.user?.name}</p>
                        <span className="text-xs text-slate-500">•</span>
                        <p className="text-xs text-slate-500">{review.user?.email}</p>
                        <div className="flex items-center gap-0.5">
                          {[...Array(5)].map((_, j) => (
                            <Star key={j} className={`w-3 h-3 ${j < review.rating ? 'text-gold-400 fill-gold-400' : 'text-obsidian-600'}`} />
                          ))}
                        </div>
                      </div>
                      <p className="text-sm font-medium text-slate-300 mb-0.5">{review.title}</p>
                      <p className="text-sm text-slate-400 line-clamp-2">{review.comment}</p>
                      <div className="flex items-center gap-3 mt-2">
                        <p className="text-xs text-slate-600">
                          Product: <span className="text-slate-500">{review.product?.name || 'Unknown'}</span>
                        </p>
                        <p className="text-xs text-slate-600">
                          {new Date(review.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                        </p>
                        <span className={`badge text-[10px] ${review.isApproved ? 'badge-green' : 'badge-red'}`}>
                          {review.isApproved ? 'Approved' : 'Pending'}
                        </span>
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => handleDelete(review._id)}
                    className="p-1.5 text-slate-600 hover:text-red-400 hover:bg-red-400/10 rounded transition-colors flex-shrink-0"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminReviews;
