import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { useAuthStore } from '../../store/authStore.js'
import { useShiftStore } from '../../store/shiftStore.js'
import { shiftRepository } from '../../db/repositories/shiftRepository.js'
import { settingsRepository } from '../../db/repositories/settingsRepository.js'
import { getShiftTypeForTime } from '../../domain/shiftService.js'
import { Badge } from '../../components/ui/badge.jsx'
import { Button } from '../../components/ui/button.jsx'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '../../components/ui/dialog.jsx'

function getCashierName(user) {
  return user?.displayName || user?.username?.toUpperCase() || 'KASIR'
}

export function OpenShiftDialog({ forceOpen = false }) {
  const user = useAuthStore(state => state.user)
  const logout = useAuthStore(state => state.logout)
  const setActiveShift = useShiftStore(state => state.setActiveShift)
  const navigate = useNavigate()
  const [open, setOpen] = useState(true)
  const [shiftType, setShiftType] = useState('PAGI')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    settingsRepository.get().then(settings => {
      const now = new Date()
      const timeStr = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`
      setShiftType(getShiftTypeForTime(timeStr, settings.shiftPagiStart, settings.shiftSoreStart))
    })
  }, [])

  async function handleOpen() {
    if (!user) {
      navigate('/login', { replace: true })
      return
    }

    setLoading(true)
    try {
      const existingOpen = await shiftRepository.getActiveShift()
      if (existingOpen) {
        toast.error('Sudah ada shift yang buka. Tutup shift sebelumnya dulu.')
        return
      }

      const shift = await shiftRepository.openShift({
        cashierId: user.id,
        cashierName: getCashierName(user),
        shiftType,
      })

      setActiveShift(shift)
      toast.success(`Shift ${shiftType} dibuka`)
      setOpen(false)
    } catch (err) {
      toast.error('Gagal buka shift: ' + err.message)
    } finally {
      setLoading(false)
    }
  }

  function handleLogout() {
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <Dialog open={open} onOpenChange={forceOpen ? undefined : setOpen}>
      <DialogContent className="max-w-sm" onInteractOutside={event => forceOpen && event.preventDefault()}>
        <DialogHeader>
          <DialogTitle className="font-mono">Buka Shift</DialogTitle>
          <DialogDescription>Belum ada shift aktif. Buka shift untuk mulai transaksi.</DialogDescription>
        </DialogHeader>
        <div className="py-4 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Kasir</span>
            <span className="font-medium">{getCashierName(user)}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Shift</span>
            <Badge variant={shiftType === 'PAGI' ? 'default' : 'secondary'} className="font-mono">
              {shiftType}
            </Badge>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Waktu</span>
            <span className="font-mono text-sm">{new Date().toLocaleTimeString('id-ID')}</span>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" className="flex-1" onClick={handleLogout}>
            Logout
          </Button>
          <Button className="flex-1 bg-amber-500 hover:bg-amber-600 text-black font-semibold" onClick={handleOpen} disabled={loading}>
            {loading ? 'Membuka...' : `Buka Shift ${shiftType}`}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
