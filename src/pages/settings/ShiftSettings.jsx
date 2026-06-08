import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import { z } from 'zod'
import { Button } from '../../components/ui/button.jsx'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/card.jsx'
import { Input } from '../../components/ui/input.jsx'
import { Label } from '../../components/ui/label.jsx'
import { settingsRepository } from '../../db/repositories/settingsRepository.js'

const schema = z.object({
  shiftPagiStart: z.string().regex(/^\d{2}:\d{2}$/, 'Format HH:MM'),
  shiftSoreStart: z.string().regex(/^\d{2}:\d{2}$/, 'Format HH:MM'),
})

export function ShiftSettings() {
  const [saving, setSaving] = useState(false)
  const { register, handleSubmit, reset, formState: { errors } } = useForm({ resolver: zodResolver(schema) })

  useEffect(() => {
    settingsRepository.get().then(settings => reset({
      shiftPagiStart: settings.shiftPagiStart,
      shiftSoreStart: settings.shiftSoreStart,
    }))
  }, [reset])

  async function onSubmit(data) {
    setSaving(true)
    try {
      await settingsRepository.update(data)
      toast.success('Pengaturan shift disimpan')
    } catch (err) {
      toast.error(err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Pengaturan Shift</CardTitle>
        <CardDescription>Jam mulai shift PAGI dan SORE</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <Label htmlFor="shift-pagi">Jam Mulai Shift PAGI</Label>
              <Input id="shift-pagi" type="time" {...register('shiftPagiStart')} className="font-mono" />
              {errors.shiftPagiStart && <p className="text-xs text-destructive">{errors.shiftPagiStart.message}</p>}
            </div>
            <div className="space-y-1">
              <Label htmlFor="shift-sore">Jam Mulai Shift SORE</Label>
              <Input id="shift-sore" type="time" {...register('shiftSoreStart')} className="font-mono" />
              {errors.shiftSoreStart && <p className="text-xs text-destructive">{errors.shiftSoreStart.message}</p>}
            </div>
          </div>
          <Button type="submit" disabled={saving}>{saving ? 'Menyimpan...' : 'Simpan'}</Button>
        </form>
      </CardContent>
    </Card>
  )
}
