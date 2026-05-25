import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { cartAPI } from '../services/api';
import toast from 'react-hot-toast';

const useCartStore = create(
  persist(
    (set, get) => ({
      cart: null,
      items: [],
      totalAmount: 0,
      itemCount: 0,
      isLoading: false,
      isOpen: false,

      setCartOpen: (open) => set({ isOpen: open }),

      fetchCart: async () => {
        set({ isLoading: true });
        try {
          const res = await cartAPI.get();
          const cart = res.data.cart;
          set({
            cart,
            items: cart.items || [],
            totalAmount: cart.totalAmount || 0,
            itemCount: (cart.items || []).reduce((acc, i) => acc + i.quantity, 0),
            isLoading: false
          });
        } catch (e) {
          set({ isLoading: false });
        }
      },

      addToCart: async (productId, quantity = 1) => {
        try {
          const res = await cartAPI.add({ productId, quantity });
          const cart = res.data.cart;
          set({
            cart,
            items: cart.items || [],
            totalAmount: cart.totalAmount || 0,
            itemCount: (cart.items || []).reduce((acc, i) => acc + i.quantity, 0)
          });
          toast.success('Added to cart');
          return { success: true };
        } catch (err) {
          toast.error(err.response?.data?.message || 'Failed to add to cart');
          return { success: false };
        }
      },

      updateQuantity: async (itemId, quantity) => {
        try {
          const res = await cartAPI.update(itemId, { quantity });
          const cart = res.data.cart;
          set({
            cart,
            items: cart.items || [],
            totalAmount: cart.totalAmount || 0,
            itemCount: (cart.items || []).reduce((acc, i) => acc + i.quantity, 0)
          });
        } catch (err) {
          toast.error(err.response?.data?.message || 'Failed to update cart');
        }
      },

      removeItem: async (itemId) => {
        try {
          const res = await cartAPI.remove(itemId);
          const cart = res.data.cart;
          set({
            cart,
            items: cart.items || [],
            totalAmount: cart.totalAmount || 0,
            itemCount: (cart.items || []).reduce((acc, i) => acc + i.quantity, 0)
          });
          toast.success('Removed from cart');
        } catch (err) {
          toast.error('Failed to remove item');
        }
      },

      clearCart: async () => {
        try {
          await cartAPI.clear();
          set({ cart: null, items: [], totalAmount: 0, itemCount: 0 });
        } catch (e) {}
      },

      // Local cart operations (when logged out)
      localItems: [],
      addToLocalCart: (product, quantity = 1) => {
        const { localItems } = get();
        const existing = localItems.find(i => i.product._id === product._id);
        if (existing) {
          set({
            localItems: localItems.map(i =>
              i.product._id === product._id ? { ...i, quantity: i.quantity + quantity } : i
            )
          });
        } else {
          set({ localItems: [...localItems, { product, quantity, price: product.price, _id: Date.now().toString() }] });
        }
        toast.success('Added to cart');
      },
      clearLocalCart: () => set({ localItems: [] })
    }),
    {
      name: 'luxe-cart',
      partialize: (state) => ({ localItems: state.localItems })
    }
  )
);

export default useCartStore;
