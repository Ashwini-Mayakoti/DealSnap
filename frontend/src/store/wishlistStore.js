import { create } from 'zustand';
import api from '../services/api';
import toast from 'react-hot-toast';

const useWishlistStore = create((set, get) => ({
  items: [],
  loading: false,

  fetchWishlist: async () => {
    set({ loading: true });
    try {
      const { data } = await api.get('/wishlist');
      set({ items: data.items || [], loading: false });
    } catch {
      set({ loading: false });
    }
  },

  addItem: async (product) => {
    try {
      const { data } = await api.post('/wishlist', {
        productId: product.productId,
        title: product.title,
        price: product.price,
        extractedPrice: product.extractedPrice,
        thumbnail: product.thumbnail,
        source: product.source,
        sourceIcon: product.sourceIcon,
        rating: product.rating,
        reviews: product.reviews,
        delivery: product.delivery,
        immersiveProductPageToken: product.immersiveProductPageToken,
      });
      set({ items: data.items });
      toast.success('Added to wishlist ❤️');
    } catch (err) {
      if (err.response?.status === 409) {
        toast.error('Already in wishlist');
      } else if (err.response?.status === 401) {
        toast.error('Please log in to save items');
      } else {
        toast.error('Failed to add to wishlist');
      }
    }
  },

  removeItem: async (productId) => {
    try {
      const { data } = await api.delete(`/wishlist/${encodeURIComponent(productId)}`);
      set({ items: data.items });
      toast.success('Removed from wishlist');
    } catch {
      toast.error('Failed to remove item');
    }
  },

  isInWishlist: (productId) => {
    return get().items.some((item) => item.productId === productId);
  },

  clearWishlist: async () => {
    try {
      await api.delete('/wishlist/clear');
      set({ items: [] });
      toast.success('Wishlist cleared');
    } catch {
      toast.error('Failed to clear wishlist');
    }
  },

  // Called on logout - clears local state without hitting API
  reset: () => {
    set({ items: [], loading: false });
  },
}));

export default useWishlistStore;
