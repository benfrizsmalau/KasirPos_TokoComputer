import { useCallback, useEffect, useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Pencil, Plus } from 'lucide-react'
import { toast } from 'sonner'
import { z } from 'zod'
import { brandRepository } from '../../db/repositories/brandRepository.js'
import { categoryRepository } from '../../db/repositories/categoryRepository.js'
import { productRepository } from '../../db/repositories/productRepository.js'
import { supplierRepository } from '../../db/repositories/supplierRepository.js'
import { formatMoney } from '../../domain/money.js'
import { DataTable } from '../../components/shared/DataTable.jsx'
import { MoneyInput } from '../../components/shared/MoneyInput.jsx'
import { Badge } from '../../components/ui/badge.jsx'
import { Button } from '../../components/ui/button.jsx'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../../components/ui/dialog.jsx'
import { Input } from '../../components/ui/input.jsx'
import { Label } from '../../components/ui/label.jsx'

const schema = z.object({
  sku: z.string().min(1, 'SKU wajib diisi'),
  name: z.string().min(2, 'Nama minimal 2 karakter'),
  categoryId: z.string().optional(),
  brandId: z.string().optional(),
  supplierId: z.string().optional(),
  buyPrice: z.number().min(0, 'Harga beli tidak boleh negatif'),
  sellPrice: z.number().min(1, 'Harga jual harus lebih dari 0'),
  currentStock: z.number().min(0),
  minStock: z.number().min(0),
  unit: z.string().default('Unit'),
})

const DEFAULT_VALUES = {
  currentStock: 0,
  minStock: 0,
  unit: 'Unit',
  buyPrice: 0,
  sellPrice: 0,
}

export function ProductsPage() {
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [brands, setBrands] = useState([])
  const [suppliers, setSuppliers] = useState([])
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [saving, setSaving] = useState(false)

  const { register, handleSubmit, reset, control, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: DEFAULT_VALUES,
  })

  const load = useCallback(async () => {
    const [nextProducts, nextCategories, nextBrands, nextSuppliers] = await Promise.all([
      productRepository.findAll(),
      categoryRepository.findAll(true),
      brandRepository.findAll(true),
      supplierRepository.findAll(true),
    ])
    setProducts(nextProducts)
    setCategories(nextCategories)
    setBrands(nextBrands)
    setSuppliers(nextSuppliers)
  }, [])

  useEffect(() => { load() }, [load])

  function openAdd() {
    setEditing(null)
    reset(DEFAULT_VALUES)
    setDialogOpen(true)
  }

  function openEdit(row) {
    setEditing(row)
    reset(row)
    setDialogOpen(true)
  }

  async function onSubmit(data) {
    setSaving(true)
    try {
      if (editing) {
        await productRepository.update(editing.id, data)
        toast.success('Produk diperbarui')
      } else {
        const existing = await productRepository.findBySku(data.sku)
        if (existing) {
          toast.error('SKU sudah digunakan')
          return
        }
        await productRepository.create(data)
        toast.success('Produk ditambahkan')
      }
      setDialogOpen(false)
      load()
    } catch (err) {
      toast.error(err.message)
    } finally {
      setSaving(false)
    }
  }

  async function toggleActive(row) {
    await productRepository.update(row.id, { isActive: !row.isActive })
    toast.success(row.isActive ? 'Dinonaktifkan' : 'Diaktifkan')
    load()
  }

  const columns = [
    {
      accessorKey: 'sku',
      header: 'SKU',
      cell: ({ getValue }) => <span className="font-mono text-xs">{getValue()}</span>,
    },
    { accessorKey: 'name', header: 'Nama Produk' },
    {
      accessorKey: 'sellPrice',
      header: 'Harga Jual',
      cell: ({ getValue }) => <span className="font-mono">{formatMoney(getValue())}</span>,
    },
    {
      accessorKey: 'currentStock',
      header: 'Stok',
      cell: ({ row }) => (
        <span className={row.original.currentStock <= row.original.minStock ? 'text-destructive font-semibold' : ''}>
          {row.original.currentStock}
        </span>
      ),
    },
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
        <h1 className="text-xl font-semibold font-mono">Produk</h1>
        <Button onClick={openAdd} className="gap-2">
          <Plus className="w-4 h-4" /> Tambah Produk
        </Button>
      </div>
      <DataTable columns={columns} data={products} filterPlaceholder="Cari produk / SKU..." />

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editing ? 'Edit Produk' : 'Tambah Produk'}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-3 mt-2">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label htmlFor="product-sku">SKU *</Label>
                <Input id="product-sku" {...register('sku')} disabled={!!editing} />
                {errors.sku && <p className="text-xs text-destructive">{errors.sku.message}</p>}
              </div>
              <div className="space-y-1">
                <Label htmlFor="product-unit">Satuan</Label>
                <Input id="product-unit" {...register('unit')} placeholder="Unit" />
              </div>
            </div>

            <div className="space-y-1">
              <Label htmlFor="product-name">Nama Produk *</Label>
              <Input id="product-name" {...register('name')} />
              {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="min-w-0 space-y-1">
                <Label htmlFor="product-category">Kategori</Label>
                <Controller name="categoryId" control={control} render={({ field }) => (
                  <select
                    id="product-category"
                    value={field.value || ''}
                    onChange={field.onChange}
                    className="h-8 w-full min-w-0 rounded-lg border border-input bg-background px-2.5 pr-8 text-sm text-foreground"
                  >
                    <option value="">Pilih...</option>
                    {categories.map(category => <option key={category.id} value={category.id}>{category.name}</option>)}
                  </select>
                )} />
              </div>
              <div className="min-w-0 space-y-1">
                <Label htmlFor="product-brand">Brand</Label>
                <Controller name="brandId" control={control} render={({ field }) => (
                  <select
                    id="product-brand"
                    value={field.value || ''}
                    onChange={field.onChange}
                    className="h-8 w-full min-w-0 rounded-lg border border-input bg-background px-2.5 pr-8 text-sm text-foreground"
                  >
                    <option value="">Pilih...</option>
                    {brands.map(brand => <option key={brand.id} value={brand.id}>{brand.name}</option>)}
                  </select>
                )} />
              </div>
              <div className="min-w-0 space-y-1 sm:col-span-2">
                <Label htmlFor="product-supplier">Supplier</Label>
                <Controller name="supplierId" control={control} render={({ field }) => (
                  <select
                    id="product-supplier"
                    value={field.value || ''}
                    onChange={field.onChange}
                    className="h-8 w-full min-w-0 rounded-lg border border-input bg-background px-2.5 pr-8 text-sm text-foreground"
                  >
                    <option value="">Pilih...</option>
                    {suppliers.map(supplier => <option key={supplier.id} value={supplier.id}>{supplier.name}</option>)}
                  </select>
                )} />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label htmlFor="product-buy-price">Harga Beli</Label>
                <Controller name="buyPrice" control={control} render={({ field }) => (
                  <MoneyInput id="product-buy-price" value={field.value} onChange={field.onChange} />
                )} />
              </div>
              <div className="space-y-1">
                <Label htmlFor="product-sell-price">Harga Jual *</Label>
                <Controller name="sellPrice" control={control} render={({ field }) => (
                  <MoneyInput id="product-sell-price" value={field.value} onChange={field.onChange} />
                )} />
                {errors.sellPrice && <p className="text-xs text-destructive">{errors.sellPrice.message}</p>}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label htmlFor="product-current-stock">Stok Awal</Label>
                <Input id="product-current-stock" type="number" min="0" {...register('currentStock', { valueAsNumber: true })} />
              </div>
              <div className="space-y-1">
                <Label htmlFor="product-min-stock">Stok Minimum</Label>
                <Input id="product-min-stock" type="number" min="0" {...register('minStock', { valueAsNumber: true })} />
              </div>
            </div>

            <div className="flex gap-2 pt-2">
              <Button type="button" variant="outline" className="flex-1" onClick={() => setDialogOpen(false)}>Batal</Button>
              <Button type="submit" className="flex-1 bg-amber-500 hover:bg-amber-600 text-black font-semibold" disabled={saving}>
                {saving ? 'Menyimpan...' : 'Simpan'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
