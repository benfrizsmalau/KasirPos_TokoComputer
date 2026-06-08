import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { userRepository } from '../../db/repositories/userRepository.js'
import { settingsRepository } from '../../db/repositories/settingsRepository.js'
import { hashPassword, verifyPin } from '../../domain/crypto.js'
import { Button } from '../../components/ui/button.jsx'
import { Input } from '../../components/ui/input.jsx'
import { Label } from '../../components/ui/label.jsx'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/card.jsx'

const schema = z.object({
  username: z.string().min(1, 'Username wajib diisi'),
  emergencyPin: z.string().length(6, 'PIN harus 6 digit').regex(/^\d+$/, 'Hanya angka'),
  newPassword: z.string().min(6, 'Minimal 6 karakter'),
  confirmPassword: z.string(),
}).refine(d => d.newPassword === d.confirmPassword, {
  message: 'Password tidak cocok',
  path: ['confirmPassword'],
})

export function ForgotPasswordPage() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)

  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
  })

  async function onSubmit(data) {
    setLoading(true)
    try {
      const settings = await settingsRepository.get()
      if (!settings.emergencyPinHash) {
        toast.error('Emergency PIN belum diatur')
        return
      }

      const pinValid = await verifyPin(data.emergencyPin, settings.emergencyPinHash)
      if (!pinValid) {
        toast.error('Emergency PIN salah')
        return
      }

      const user = await userRepository.findByUsername(data.username)
      if (!user) {
        toast.error('Username tidak ditemukan')
        return
      }

      const newHash = await hashPassword(data.newPassword)
      await userRepository.update(user.id, { passwordHash: newHash })
      toast.success('Password berhasil diubah')
      navigate('/login', { replace: true })
    } catch (err) {
      toast.error('Gagal: ' + err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle>Reset Password</CardTitle>
          <CardDescription>Masukkan Emergency PIN untuk mereset password</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-1">
              <Label htmlFor="forgot-username">Username Admin</Label>
              <Input id="forgot-username" {...register('username')} />
              {errors.username && <p className="text-xs text-destructive">{errors.username.message}</p>}
            </div>
            <div className="space-y-1">
              <Label htmlFor="forgot-pin">Emergency PIN (6 digit)</Label>
              <Input id="forgot-pin" type="password" inputMode="numeric" maxLength={6} {...register('emergencyPin')} />
              {errors.emergencyPin && <p className="text-xs text-destructive">{errors.emergencyPin.message}</p>}
            </div>
            <div className="space-y-1">
              <Label htmlFor="forgot-new-password">Password Baru</Label>
              <Input id="forgot-new-password" type="password" {...register('newPassword')} />
              {errors.newPassword && <p className="text-xs text-destructive">{errors.newPassword.message}</p>}
            </div>
            <div className="space-y-1">
              <Label htmlFor="forgot-confirm-password">Konfirmasi Password Baru</Label>
              <Input id="forgot-confirm-password" type="password" {...register('confirmPassword')} />
              {errors.confirmPassword && <p className="text-xs text-destructive">{errors.confirmPassword.message}</p>}
            </div>
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? 'Mereset...' : 'Reset Password'}
            </Button>
            <div className="text-center">
              <Link to="/login" className="text-xs text-muted-foreground hover:text-primary">Kembali ke Login</Link>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
