import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { authAPI } from '../services/api';
import toast from 'react-hot-toast';

const useAuthStore = create(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isLoading: false,
      isAuthenticated: false,

      register: async (data) => {
        set({ isLoading: true });
        try {
          const res = await authAPI.register(data);
          const { user, token } = res.data;
          localStorage.setItem('luxe_token', token);
          set({ user, token, isAuthenticated: true, isLoading: false });
          toast.success(`Welcome to LUXE, ${user.name}!`);
          return { success: true };
        } catch (err) {
          set({ isLoading: false });
          const msg = err.response?.data?.message || 'Registration failed';
          toast.error(msg);
          return { success: false, message: msg };
        }
      },

      login: async (data) => {
        set({ isLoading: true });
        try {
          const res = await authAPI.login(data);
          const { user, token } = res.data;
          localStorage.setItem('luxe_token', token);
          set({ user, token, isAuthenticated: true, isLoading: false });
          toast.success(`Welcome back, ${user.name}!`);
          return { success: true, user };
        } catch (err) {
          set({ isLoading: false });
          const msg = err.response?.data?.message || 'Login failed';
          toast.error(msg);
          return { success: false, message: msg };
        }
      },

      logout: async () => {
        try {
          await authAPI.logout();
        } catch (e) {}
        localStorage.removeItem('luxe_token');
        set({ user: null, token: null, isAuthenticated: false });
        toast.success('Logged out successfully');
      },

      updateProfile: async (data) => {
        try {
          const res = await authAPI.updateProfile(data);
          set({ user: res.data.user });
          toast.success('Profile updated successfully');
          return { success: true };
        } catch (err) {
          toast.error(err.response?.data?.message || 'Update failed');
          return { success: false };
        }
      },

      updatePassword: async (data) => {
        try {
          await authAPI.updatePassword(data);
          toast.success('Password updated successfully');
          return { success: true };
        } catch (err) {
          toast.error(err.response?.data?.message || 'Password update failed');
          return { success: false };
        }
      },

      fetchUser: async () => {
        const token = localStorage.getItem('luxe_token');
        if (!token) return;
        try {
          const res = await authAPI.getMe();
          set({ user: res.data.user, isAuthenticated: true });
        } catch (e) {
          localStorage.removeItem('luxe_token');
          set({ user: null, token: null, isAuthenticated: false });
        }
      }
    }),
    {
      name: 'luxe-auth',
      partialize: (state) => ({ user: state.user, token: state.token, isAuthenticated: state.isAuthenticated })
    }
  )
);

export default useAuthStore;
