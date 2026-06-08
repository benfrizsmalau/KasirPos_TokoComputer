import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { useAuthStore } from '../../store/authStore.js'
import { useShiftStore } from '../../store/shiftStore.js'
import { saleRepository } from '../../db/repositories/saleRepository.js'
import { settingsRepository } from '../../db/repositories/settingsRepository.js'
import { shiftRepository } from '../../db/repositories/shiftRepository.js'
import { formatMoney } from '../../domain/money.js'
import { buildShiftSummary } from '../../domain/shiftService.js'
import { Button } from '../../components/ui/button.jsx'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '../../components/ui/dialog.jsx'
import { Separator } from '../../components/ui/separator.jsx'

export function CloseShiftDialog({ open, onOpenChange }) {
  const logout = useAuthStore(state => state.logout)
  const activeShift = useShiftStore(state => state.activeShift)
  const clearShift = useShiftStore(state => state.clearShift)
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [step, setStep] = useState('confirm')
  const [summary, setSummary] = useState(null)

  async function handlePrintReport() {
    if (!activeShift) return

    const sales = await saleRepository.findByShift(activeShift.id)
    const settings = await settingsRepository.get()
    const nextSummary = buildShiftSummary(sales)
    setSummary(nextSummary)
    sessionStorage.setItem('shiftReportData', JSON.stringify({
      shift: { ...activeShift, ...nextSummary },
      sales,
      settings,
    }))
    window.open('/print/shift-report', '_blank')
    setStep('report')
  }

  async function handleClose() {
    if (!activeShift) return

    setLoading(true)
    try {
      const sales = await saleRepository.findByShift(activeShift.id)
      const nextSummary = buildShiftSummary(sales)
      await shiftRepository.closeShift(activeShift.id, nextSummary)
      clearShift()
      toast.success('Shift ditutup')
      logout()
      navigate('/login', { replace: true })
    } catch (err) {
      toast.error('Gagal tutup shift: ' + err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="font-mono">Tutup Shift</DialogTitle>
          <DialogDescription>
            Shift {activeShift?.shiftType} - {activeShift?.cashierName}
          </DialogDescription>
        </DialogHeader>

        {step === 'confirm' && (
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Cetak laporan shift sebelum menutup shift. Setelah ditutup, Anda akan logout otomatis.
            </p>
            <div className="flex gap-2">
              <Button variant="outline" className="flex-1" onClick={() => onOpenChange(false)}>
                Batal
              </Button>
              <Button className="flex-1" onClick={handlePrintReport}>
                Cetak Laporan Shift
              </Button>
            </div>
          </div>
        )}

        {step === 'report' && summary && (
          <div className="space-y-3">
            <div className="bg-muted/30 rounded-lg p-4 space-y-2 font-mono text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Jumlah Nota</span>
                <span>{summary.totalTransactions}</span>
              </div>
              <Separator />
              <div className="flex justify-between">
                <span className="text-muted-foreground">Tunai</span>
                <span>{formatMoney(summary.paymentBreakdown.TUNAI)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Transfer</span>
                <span>{formatMoney(summary.paymentBreakdown.TRANSFER)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">QRIS</span>
                <span>{formatMoney(summary.paymentBreakdown.QRIS)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Debit</span>
                <span>{formatMoney(summary.paymentBreakdown.DEBIT)}</span>
              </div>
              <Separator />
              <div className="flex justify-between font-semibold text-primary">
                <span>Total Omzet</span>
                <span>{formatMoney(summary.totalOmzet)}</span>
              </div>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" className="flex-1" onClick={handlePrintReport}>
                Cetak Ulang
              </Button>
              <Button
                className="flex-1 bg-amber-500 hover:bg-amber-600 text-black font-semibold"
                onClick={handleClose}
                disabled={loading}
              >
                {loading ? 'Menutup...' : 'Tutup Shift & Logout'}
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}
