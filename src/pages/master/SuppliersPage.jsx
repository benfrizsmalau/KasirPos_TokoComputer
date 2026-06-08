import { useCallback, useEffect, useState } from 'react'
import { Pencil, Plus } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import { z } from 'zod'
import { supplierRepository } from '../../db/repositories/supplierRepository.js'
import { DataTable } from '../../components/shared/DataTable.jsx'
import { Badge } from '../../components/ui/badge.jsx'
import { Button } from '../../components/ui/button.jsx'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../../components/ui/dialog.jsx'
import { Input } from '../../components/ui/input.jsx'
import { Label } from '../../components/ui/label.jsx'

const schema = z.object({
  name: z.string().min(2, 'Minimal 2 karakter'),
  contactName: z.string().optional(),
  phone: z.string().optional(),
})

export function SuppliersPage() {
  const [data, setData] = useState([])
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [saving, setSaving] = useState(false)
  const { register, handleSubmit, reset, formState: { errors } } = useForm({ resolver: zodResolver(schema) })

  const load = useCallback(async () => {
    setData(await supplierRepository.findAll())
  }, [])

  useEffect(() => { load() }, [load])

  function openAdd() {
    setEditing(null)
    reset({})
    setDialogOpen(true)
  }

  function openEdit(row) {
    setEditing(row)
    reset(row)
    setDialogOpen(true)
  }

  async function onSubmit(formData) {
    setSaving(true)
    try {
      if (editing) {
        await supplierRepository.update(editing.id, formData)
      } else {
        await supplierRepository.create(formData)
      }
      toast.success(editing ? 'Supplier diperbarui' : 'Supplier ditambahkan')
      setDialogOpen(false)
      load()
    } catch (err) {
      toast.error(err.message)
    } finally {
      setSaving(false)
    }
  }

  async function toggleActive(row) {
    await supplierRepository.update(row.id, { isActive: !row.isActive })
    toast.success(row.isActive ? 'Dinonaktifkan' : 'Diaktifkan')
    load()
  }

  const columns = [
    { accessorKey: 'name', header: 'Nama Supplier' },
    { accessorKey: 'contactName', header: 'Kontak' },
    { accessorKey: 'phone', header: 'Telepon' },
    {
      accessorKey: 'isActive',
      header: 'Status',
      cell: ({ row }) => (
        <Badge variant={row.original.isActive ? 'default' : 'secondary'}>
          {row.original.isActive ? 'Aktif' : 'Nonaktif'}
        </Badge>
      ),
    },
    {
      id: 'actions',
      header: 'Aksi',
      cell: ({ row }) => (
        <div className="flex gap-2">
          <Button size="icon" variant="ghost" onClick={() => openEdit(row.original)} aria-label={`Edit ${row.original.name}`}>
            <Pencil className="w-4 h-4" />
          </Button>
          <Button size="sm" variant="ghost" onClick={() => toggleActive(row.original)}>
            {row.original.isActive ? 'Nonaktifkan' : 'Aktifkan'}
          </Button>
        </div>
      ),
    },
  ]

  return (
    <div className="p-6 space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold font-mono">Supplier</h1>
        <Button onClick={openAdd} className="gap-2">
          <Plus className="w-4 h-4" /> Tambah Supplier
        </Button>
      </div>

      <DataTable columns={columns} data={data} filterPlaceholder="Cari supplier..." />

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>{editing ? 'Edit Supplier' : 'Tambah Supplier'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-3 mt-2">
            <div className="space-y-1">
              <Label htmlFor="supplier-name">Nama Supplier</Label>
              <Input id="supplier-name" {...register('name')} autoFocus />
              {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
            </div>
            <div className="space-y-1">
              <Label htmlFor="supplier-contact">Nama Kontak</Label>
              <Input id="supplier-contact" {...register('contactName')} />
            </div>
            <div className="space-y-1">
              <Label htmlFor="supplier-phone">Telepon</Label>
              <Input id="supplier-phone" {...register('phone')} />
            </div>
            <div className="flex gap-2">
              <Button type="button" variant="outline" className="flex-1" onClick={() => setDialogOpen(false)}>Batal</Button>
              <Button type="submit" className="flex-1" disabled={saving}>
                {saving ? 'Menyimpan...' : 'Simpan'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
