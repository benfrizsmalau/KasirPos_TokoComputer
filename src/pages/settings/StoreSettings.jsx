import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import { z } from 'zod'
import { Button } from '../../components/ui/button.jsx'
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card.jsx'
import { Input } from '../../components/ui/input.jsx'
import { Label } from '../../components/ui/label.jsx'
import { settingsRepository } from '../../db/repositories/settingsRepository.js'

const schema = z.object({
  storeName: z.string().min(3),
  storeAddress: z.string().min(5),
  receiptPrefix: z.string().min(1).max(5).regex(/^[A-Z0-9]+$/, 'Hanya huruf kapital dan angka'),
  footerLine1: z.string(),
  footerNote1: z.string(),
  footerNote2: z.string(),
})

export function StoreSettings() {
  const [saving, setSaving] = useState(false)
  const { register, handleSubmit, reset, formState: { errors } } = useForm({ resolver: zodResolver(schema) })

  useEffect(() => {
    settingsRepository.get().then(settings => reset(settings))
  }, [reset])

  async function onSubmit(data) {
    setSaving(true)
    try {
      await settingsRepository.update(data)
      toast.success('Pengaturan toko disimpan')
    } catch (err) {
      toast.error(err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <Card>
      <CardHeader><CardTitle className="text-base">Informasi Toko</CardTitle></CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <Label htmlFor="store-name">Nama Toko</Label>
              <Input id="store-name" {...register('storeName')} />
              {errors.storeName && <p className="text-xs text-destructive">{errors.storeName.message}</p>}
            </div>
            <div className="space-y-1">
              <Label htmlFor="receipt-prefix">Prefix Nota</Label>
              <Input id="receipt-prefix" {...register('receiptPrefix')} className="font-mono" />
              {errors.receiptPrefix && <p className="text-xs text-destructive">{errors.receiptPrefix.message}</p>}
            </div>
          </div>
          <div className="space-y-1">
            <Label htmlFor="store-address">Alamat Toko</Label>
            <Input id="store-address" {...register('storeAddress')} />
          </div>
          <div className="space-y-1">
            <Label htmlFor="footer-line">Footer Nota</Label>
            <Input id="footer-line" {...register('footerLine1')} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <Label htmlFor="footer-note-1">Catatan Nota 1</Label>
              <Input id="footer-note-1" {...register('footerNote1')} />
            </div>
            <div className="space-y-1">
              <Label htmlFor="footer-note-2">Catatan Nota 2</Label>
              <Input id="footer-note-2" {...register('footerNote2')} />
            </div>
          </div>
          <Button type="submit" disabled={saving}>{saving ? 'Menyimpan...' : 'Simpan Pengaturan'}</Button>
        </form>
      </CardContent>
    </Card>
  )
}
