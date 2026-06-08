import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export const useShiftStore = create(
  persist(
    (set, get) => ({
      activeShift: null,   // shift object from shiftRepository

      setActiveShift: (shift) => set({ activeShift: shift }),
      clearShift: () => set({ activeShift: null }),

      isShiftOpen: () => !!get().activeShift && get().activeShift?.status === 'OPEN',
    }),
    {
      name: 'shift-storage',
      partialize: (state) => ({ activeShift: state.activeShift }),
    }
  )
)
