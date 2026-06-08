import { useCallback, useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Plus } from 'lucide-react'
import { toast } from 'sonner'
import { z } from 'zod'
import { DataTable } from '../../components/shared/DataTable.jsx'
import { Badge } from '../../components/ui/badge.jsx'
import { Button } from '../../components/ui/button.jsx'
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card.jsx'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../../components/ui/dialog.jsx'
import { Input } from '../../components/ui/input.jsx'
import { Label } from '../../components/ui/label.jsx'
import { userRepository } from '../../db/repositories/userRepository.js'
import { hashPassword } from '../../domain/crypto.js'

const schema = z.object({
  username: z.string().min(3).regex(/^[a-z0-9_]+$/),
  displayName: z.string().min(2),
  role: z.enum(['ADMIN', 'KASIR']),
  password: z.string().min(6),
})

export function UserSettings() {
  const [users, setUsers] = useState([])
  const [dialogOpen, setDialogOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { role: 'KASIR' },
  })

  const load = useCallback(async () => {
    setUsers(await userRepository.findAll())
  }, [])

  useEffect(() => { load() }, [load])

  async function onSubmit(data) {
    setSaving(true)
    try {
      const existing = await userRepository.findByUsername(data.username)
      if (existing) {
        toast.error('Username sudah digunakan')
        return
      }

      const passwordHash = await hashPassword(data.password)
      await userRepository.create({ ...data, passwordHash })
      toast.success('User ditambahkan')
      setDialogOpen(false)
      reset({ role: 'KASIR' })
      load()
    } catch (err) {
      toast.error(err.message)
    } finally {
      setSaving(false)
    }
  }

  async function toggleActive(row) {
    if (row.isActive && row.role === 'ADMIN') {
      const adminCount = await userRepository.countAdmins()
      if (adminCount <= 1) {
        toast.error('Tidak dapat menonaktifkan admin terakhir')
        return
      }
    }

    await userRepository.update(row.id, { isActive: !row.isActive })
    load()
  }

  const columns = [
    { accessorKey: 'username', header: 'Username', cell: ({ getValue }) => <span className="font-mono">{getValue()}</span> },
    { accessorKey: 'displayName', header: 'Nama' },
    { accessorKey: 'role', header: 'Role', cell: ({ getValue }) => <Badge variant={getValue() === 'ADMIN' ? 'default' : 'secondary'}>{getValue()}</Badge> },
    { accessorKey: 'isActive', header: 'Status', cell: ({ row }) => <Badge variant={row.original.isActive ? 'outline' : 'destructive'}>{row.original.isActive ? 'Aktif' : 'Nonaktif'}</Badge> },
    { id: 'actions', header: 'Aksi', cell: ({ row }) => <Button size="sm" variant="ghost" onClick={() => toggleActive(row.original)}>{row.original.isActive ? 'Nonaktifkan' : 'Aktifkan'}</Button> },
  ]

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-base">Manajemen User</CardTitle>
          <Button size="sm" onClick={() => { reset({ role: 'KASIR' }); setDialogOpen(true) }} className="gap-2">
            <Plus className="w-4 h-4" /> Tambah User
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <DataTable columns={columns} data={users} filterPlaceholder="Cari user..." />
      </CardContent>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader><DialogTitle>Tambah User</DialogTitle></DialogHeader>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-3 mt-2">
            <div className="space-y-1">
              <Label htmlFor="new-username">Username</Label>
              <Input id="new-username" {...register('username')} placeholder="huruf kecil, angka, underscore" />
              {errors.username && <p className="text-xs text-destructive">{errors.username.message}</p>}
            </div>
            <div className="space-y-1">
              <Label htmlFor="new-display-name">Nama Tampil</Label>
              <Input id="new-display-name" {...register('displayName')} />
              {errors.displayName && <p className="text-xs text-destructive">{errors.displayName.message}</p>}
            </div>
            <div className="space-y-1">
              <Label htmlFor="new-role">Role</Label>
              <select id="new-role" {...register('role')} className="h-8 w-full rounded-lg border border-input bg-background px-2.5 text-sm">
                <option value="KASIR">KASIR</option>
                <option value="ADMIN">ADMIN</option>
              </select>
            </div>
            <div className="space-y-1">
              <Label htmlFor="new-password">Password</Label>
              <Input id="new-password" type="password" {...register('password')} />
              {errors.password && <p className="text-xs text-destructive">{errors.password.message}</p>}
            </div>
            <div className="flex gap-2">
              <Button type="button" variant="outline" className="flex-1" onClick={() => setDialogOpen(false)}>Batal</Button>
              <Button type="submit" className="flex-1" disabled={saving}>{saving ? 'Menyimpan...' : 'Simpan'}</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </Card>
  )
}
