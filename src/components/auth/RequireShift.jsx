import { useShiftStore } from '../../store/shiftStore.js'

export function RequireShift({ children }) {
  const activeShift = useShiftStore(state => state.activeShift)

  if (!activeShift || activeShift.status !== 'OPEN') {
    return (
      <div className="flex items-center justify-center h-screen bg-background">
        <p className="text-muted-foreground font-mono text-sm">
          Tidak ada shift aktif — refresh atau buka shift dari Kasir
        </p>
      </div>
    )
  }

  return children
}
