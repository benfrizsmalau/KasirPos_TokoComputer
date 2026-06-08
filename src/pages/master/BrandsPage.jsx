import { useCallback, useEffect, useState } from 'react'
import { Pencil, Plus } from 'lucide-react'
import { toast } from 'sonner'
import { brandRepository } from '../../db/repositories/brandRepository.js'
import { DataTable } from '../../components/shared/DataTable.jsx'
import { Badge } from '../../components/ui/badge.jsx'
import { Button } from '../../components/ui/button.jsx'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../../components/ui/dialog.jsx'
import { Input } from '../../components/ui/input.jsx'
import { Label } from '../../components/ui/label.jsx'

export function BrandsPage() {
  const [data, setData] = useState([])
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [name, setName] = useState('')
  const [saving, setSaving] = useState(false)

  const load = useCallback(async () => {
    setData(await brandRepository.findAll())
  }, [])

  useEffect(() => { load() }, [load])

  function openAdd() {
    setEditing(null)
    setName('')
    setDialogOpen(true)
  }

  function openEdit(row) {
    setEditing(row)
    setName(row.name)
    setDialogOpen(true)
  }

  async function handleSave() {
    if (!name.trim()) {
      toast.error('Nama tidak boleh kosong')
      return
    }

    setSaving(true)
    try {
      if (editing) {
        await brandRepository.update(editing.id, { name: name.trim() })
      } else {
        await brandRepository.create(name.trim())
      }
      toast.success(editing ? 'Brand diperbarui' : 'Brand ditambahkan')
      setDialogOpen(false)
      load()
    } catch (err) {
      toast.error(err.message)
    } finally {
      setSaving(false)
    }
  }

  async function toggleActive(row) {
    await brandRepository.update(row.id, { isActive: !row.isActive })
    toast.success(row.isActive ? 'Dinonaktifkan' : 'Diaktifkan')
    load()
  }

  const columns = [
    { accessorKey: 'name', header: 'Nama Brand' },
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
        <h1 className="text-xl font-semibold font-mono">Brand</h1>
        <Button onClick={openAdd} className="gap-2">
          <Plus className="w-4 h-4" /> Tambah Brand
        </Button>
      </div>

      <DataTable columns={columns} data={data} filterPlaceholder="Cari brand..." />

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>{editing ? 'Edit Brand' : 'Tambah Brand'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-3 mt-2">
            <div className="space-y-1">
              <Label htmlFor="brand-name">Nama Brand</Label>
              <Input
                id="brand-name"
                value={name}
                onChange={event => setName(event.target.value)}
                onKeyDown={event => event.key === 'Enter' && handleSave()}
                autoFocus
              />
            </div>
            <div className="flex gap-2">
              <Button variant="outline" className="flex-1" onClick={() => setDialogOpen(false)}>Batal</Button>
              <Button className="flex-1" onClick={handleSave} disabled={saving}>
                {saving ? 'Menyimpan...' : 'Simpan'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
