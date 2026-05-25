import { create } from 'zustand';
import { wishlistAPI } from '../services/api';
import toast from 'react-hot-toast';

const useWishlistStore = create((set, get) => ({
  items: [],
  isLoading: false,

  fetchWishlist: async () => {
    set({ isLoading: true });
    try {
      const res = await wishlistAPI.get();
      set({ items: res.data.wishlist?.products || [], isLoading: false });
    } catch (e) { set({ isLoading: false }); }
  },

  toggleWishlist: async (product) => {
    const { items } = get();
    const isInWishlist = items.some(i => i._id === product._id);
    try {
      if (isInWishlist) {
        await wishlistAPI.remove(product._id);
        set({ items: items.filter(i => i._id !== product._id) });
        toast.success('Removed from wishlist');
      } else {
        await wishlistAPI.add(product._id);
        set({ items: [...items, product] });
        toast.success('Added to wishlist');
      }
    } catch (err) {
      toast.error('Please login to manage wishlist');
    }
  },

  isWishlisted: (productId) => get().items.some(i => i._id === productId)
}));

export default useWishlistStore;
