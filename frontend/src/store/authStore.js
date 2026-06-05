import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import api from '../services/api';

const useAuthStore = create(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      loading: false,

      login: async (email, password) => {
        set({ loading: true });
        try {
          const { data } = await api.post('/auth/login', { email, password });
          set({ user: data.user, token: data.token, isAuthenticated: true, loading: false });
          api.defaults.headers.common['Authorization'] = `Bearer ${data.token}`;
          return { success: true };
        } catch (err) {
          set({ loading: false });
          return {
            success: false,
            message: err.response?.data?.message || 'Login failed. Please try again.',
          };
        }
      },

      signup: async (name, email, password) => {
        set({ loading: true });
        try {
          const { data } = await api.post('/auth/signup', { name, email, password });
          set({ user: data.user, token: data.token, isAuthenticated: true, loading: false });
          api.defaults.headers.common['Authorization'] = `Bearer ${data.token}`;
          return { success: true };
        } catch (err) {
          set({ loading: false });
          return {
            success: false,
            message: err.response?.data?.message || 'Signup failed. Please try again.',
          };
        }
      },

      logout: () => {
        // Clear auth header and state
        delete api.defaults.headers.common['Authorization'];
        set({ user: null, token: null, isAuthenticated: false, loading: false });

        // Clear wishlist local state — import lazily to avoid circular dep
        // wishlistStore is a plain Zustand store so we can call getState() safely
        import('./wishlistStore').then(({ default: useWishlistStore }) => {
          useWishlistStore.getState().reset();
        });
      },

      initAuth: () => {
        const { token } = get();
        if (token) {
          api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
        }
      },
    }),
    {
      name: 'dealsnap-auth',
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);

export default useAuthStore;
