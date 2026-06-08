import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { userRepository } from '../../db/repositories/userRepository.js'
import { verifyPassword } from '../../domain/crypto.js'
import { useAuthStore } from '../../store/authStore.js'
import { Button } from '../../components/ui/button.jsx'
import { Input } from '../../components/ui/input.jsx'
import { Label } from '../../components/ui/label.jsx'
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card.jsx'

const schema = z.object({
  username: z.string().min(1, 'Username wajib diisi'),
  password: z.string().min(1, 'Password wajib diisi'),
})

export function LoginPage() {
  const navigate = useNavigate()
  const user = useAuthStore(state => state.user)
  const setUser = useAuthStore(state => state.setUser)
  const [loading, setLoading] = useState(false)

  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
  })

  useEffect(() => {
    userRepository.hasAnyUser().then(has => {
      if (!has) navigate('/setup', { replace: true })
    })

    if (user) navigate('/sales', { replace: true })
  }, [user, navigate])

  async function onSubmit(data) {
    setLoading(true)
    try {
      const foundUser = await userRepository.findByUsername(data.username)
      if (!foundUser || !foundUser.isActive) {
        toast.error('Username tidak ditemukan atau tidak aktif')
        return
      }

      const valid = await verifyPassword(data.password, foundUser.passwordHash)
      if (!valid) {
        toast.error('Password salah')
        return
      }

      await userRepository.updateLastLogin(foundUser.id)
      setUser(foundUser)
      navigate('/sales', { replace: true })
    } catch (err) {
      toast.error('Gagal login: ' + err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="w-full max-w-sm space-y-4">
        <div className="text-center">
          <h1 className="font-mono text-3xl font-bold tracking-wider text-primary">DUNIA KOMPUTER</h1>
          <p className="text-sm text-muted-foreground mt-1">Point of Sale System</p>
        </div>
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Login</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="space-y-1">
                <Label htmlFor="login-username">Username</Label>
                <Input id="login-username" {...register('username')} autoFocus />
                {errors.username && <p className="text-xs text-destructive">{errors.username.message}</p>}
              </div>
              <div className="space-y-1">
                <Label htmlFor="login-password">Password</Label>
                <Input id="login-password" type="password" {...register('password')} />
                {errors.password && <p className="text-xs text-destructive">{errors.password.message}</p>}
              </div>
              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? 'Masuk...' : 'Masuk'}
              </Button>
              <div className="text-center">
                <Link to="/forgot-password" className="text-xs text-muted-foreground hover:text-primary">Lupa Password?</Link>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
