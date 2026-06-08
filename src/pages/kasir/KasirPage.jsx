import { useState } from 'react'
import { LogOut } from 'lucide-react'
import { Badge } from '../../components/ui/badge.jsx'
import { Button } from '../../components/ui/button.jsx'
import { useShiftStore } from '../../store/shiftStore.js'
import { CloseShiftDialog } from '../shift/CloseShiftDialog.jsx'
import { CartPanel } from './CartPanel.jsx'
import { ProductSearchPanel } from './ProductSearchPanel.jsx'

export function KasirPage() {
  const activeShift = useShiftStore(state => state.activeShift)
  const [closeShiftOpen, setCloseShiftOpen] = useState(false)

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between px-4 py-2 border-b border-border bg-card/50">
        <div className="flex items-center gap-3">
          <span className="font-mono text-sm font-semibold">PENJUALAN</span>
          {activeShift && (
            <Badge variant="outline" className="font-mono text-xs">
              Shift {activeShift.shiftType} - {activeShift.cashierName}
            </Badge>
          )}
        </div>
        <Button size="sm" variant="ghost" className="gap-2 text-muted-foreground hover:text-foreground" onClick={() => setCloseShiftOpen(true)}>
          <LogOut className="w-4 h-4" />
          Tutup Shift
        </Button>
      </div>

      <div className="flex flex-1 overflow-hidden">
        <div className="flex-[3] overflow-hidden">
          <ProductSearchPanel />
        </div>
        <div className="flex-[2] overflow-hidden">
          <CartPanel />
        </div>
      </div>

      <CloseShiftDialog open={closeShiftOpen} onOpenChange={setCloseShiftOpen} />
    </div>
  )
}
