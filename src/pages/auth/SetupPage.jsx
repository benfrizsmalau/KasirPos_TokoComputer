import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { userRepository } from '../../db/repositories/userRepository.js'
import { settingsRepository } from '../../db/repositories/settingsRepository.js'
import { hashPassword, hashPin } from '../../domain/crypto.js'
import { Button } from '../../components/ui/button.jsx'
import { Input } from '../../components/ui/input.jsx'
import { Label } from '../../components/ui/label.jsx'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../components/ui/card.jsx'

const schema = z.object({
  storeName: z.string().min(3, 'Nama toko minimal 3 karakter'),
  storeAddress: z.string().min(5, 'Alamat minimal 5 karakter'),
  username: z.string().min(3, 'Username minimal 3 karakter').regex(/^[a-z0-9_]+$/, 'Hanya huruf kecil, angka, underscore'),
  password: z.string().min(6, 'Password minimal 6 karakter'),
  confirmPassword: z.string(),
  emergencyPin: z.string().length(6, 'PIN harus 6 digit').regex(/^\d+$/, 'Hanya angka'),
  confirmPin: z.string(),
}).refine(d => d.password === d.confirmPassword, {
  message: 'Password tidak cocok',
  path: ['confirmPassword'],
}).refine(d => d.emergencyPin === d.confirmPin, {
  message: 'PIN tidak cocok',
  path: ['confirmPin'],
})

export function SetupPage() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [checking, setChecking] = useState(true)

  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      storeName: 'DUNIA KOMPUTER',
      storeAddress: 'JLN.RAYA ABEPURA DEPAN ONYX PLASA',
    },
  })

  useEffect(() => {
    userRepository.hasAnyUser().then(has => {
      if (has) navigate('/login', { replace: true })
      else setChecking(false)
    })
  }, [navigate])

  async function onSubmit(data) {
    setLoading(true)
    try {
      const passwordHash = await hashPassword(data.password)
      const pinHash = await hashPin(data.emergencyPin)

      await userRepository.create({
        username: data.username,
        passwordHash,
        displayName: data.username.toUpperCase(),
        role: 'ADMIN',
      })

      await settingsRepository.update({
        storeName: data.storeName,
        storeAddress: data.storeAddress,
        emergencyPinHash: pinHash,
      })

      toast.success('Setup berhasil! Silakan login.')
      navigate('/login', { replace: true })
    } catch (err) {
      toast.error('Gagal setup: ' + err.message)
    } finally {
      setLoading(false)
    }
  }

  if (checking) return null

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <Card className="w-full max-w-lg">
        <CardHeader>
          <CardTitle className="font-mono text-2xl">Setup Awal</CardTitle>
          <CardDescription>Buat akun admin dan konfigurasi toko</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-1">
              <Label>Nama Toko</Label>
              <Input {...register('storeName')} />
              {errors.storeName && <p className="text-xs text-destructive">{errors.storeName.message}</p>}
            </div>

            <div className="space-y-1">
              <Label>Alamat Toko</Label>
              <Input {...register('storeAddress')} />
              {errors.storeAddress && <p className="text-xs text-destructive">{errors.storeAddress.message}</p>}
            </div>

            <div className="border-t border-border pt-4">
              <p className="text-sm font-medium text-muted-foreground mb-3">Akun Admin</p>
            </div>

            <div className="space-y-1">
              <Label>Username</Label>
              <Input {...register('username')} placeholder="admin" />
              {errors.username && <p className="text-xs text-destructive">{errors.username.message}</p>}
            </div>

            <div className="space-y-1">
              <Label>Password</Label>
              <Input type="password" {...register('password')} />
              {errors.password && <p className="text-xs text-destructive">{errors.password.message}</p>}
            </div>

            <div className="space-y-1">
              <Label>Konfirmasi Password</Label>
              <Input type="password" {...register('confirmPassword')} />
              {errors.confirmPassword && <p className="text-xs text-destructive">{errors.confirmPassword.message}</p>}
            </div>

            <div className="border-t border-border pt-4">
              <p className="text-sm font-medium text-muted-foreground">Emergency PIN (6 digit)</p>
              <p className="text-xs text-muted-foreground mt-1">Digunakan saat lupa password admin</p>
            </div>

            <div className="space-y-1">
              <Label>Emergency PIN</Label>
              <Input type="password" inputMode="numeric" maxLength={6} {...register('emergencyPin')} placeholder="6 digit angka" />
              {errors.emergencyPin && <p className="text-xs text-destructive">{errors.emergencyPin.message}</p>}
            </div>

            <div className="space-y-1">
              <Label>Konfirmasi PIN</Label>
              <Input type="password" inputMode="numeric" maxLength={6} {...register('confirmPin')} placeholder="6 digit angka" />
              {errors.confirmPin && <p className="text-xs text-destructive">{errors.confirmPin.message}</p>}
            </div>

            <Button type="submit" className="w-full bg-amber-500 hover:bg-amber-600 text-black font-semibold" disabled={loading}>
              {loading ? 'Menyimpan...' : 'Simpan & Mulai'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
