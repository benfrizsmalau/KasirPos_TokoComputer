import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export const useAuthStore = create(
  persist(
    (set, get) => ({
      user: null,       // { id, username, role, name }
      isSetupDone: false,

      setUser: (user) => set({ user }),
      setIsSetupDone: (value) => set({ isSetupDone: value }),
      logout: () => set({ user: null }),

      isLoggedIn: () => !!get().user,
      isAdmin: () => get().user?.role === 'ADMIN',
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({ user: state.user, isSetupDone: state.isSetupDone }),
    }
  )
)
