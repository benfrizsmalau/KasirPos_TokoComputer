import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { DataTable } from '../../components/shared/DataTable.jsx'
import { ConfirmDialog } from '../../components/shared/ConfirmDialog.jsx'
import { MoneyInput } from '../../components/shared/MoneyInput.jsx'

describe('shared components', () => {
  it('filters DataTable rows with the global search input', () => {
    const columns = [
      { accessorKey: 'name', header: 'Nama' },
      { accessorKey: 'status', header: 'Status' },
    ]

    render(
      <DataTable
        columns={columns}
        data={[
          { name: 'Keyboard', status: 'Aktif' },
          { name: 'Mouse', status: 'Nonaktif' },
        ]}
        filterPlaceholder="Cari barang..."
      />
    )

    fireEvent.change(screen.getByPlaceholderText('Cari barang...'), { target: { value: 'key' } })

    expect(screen.getByText('Keyboard')).toBeInTheDocument()
    expect(screen.queryByText('Mouse')).not.toBeInTheDocument()
    expect(screen.getByText('1 dari 2 item')).toBeInTheDocument()
  })

  it('formats MoneyInput display while emitting raw numbers', () => {
    const handleChange = vi.fn()

    render(<MoneyInput aria-label="Harga" value={1250000} onChange={handleChange} />)

    expect(screen.getByLabelText('Harga')).toHaveValue('1,250,000')
    fireEvent.change(screen.getByLabelText('Harga'), { target: { value: '2,500' } })
    expect(handleChange).toHaveBeenCalledWith(2500)
  })

  it('confirms and closes ConfirmDialog', () => {
    const handleConfirm = vi.fn()
    const handleOpenChange = vi.fn()

    render(
      <ConfirmDialog
        open
        onOpenChange={handleOpenChange}
        title="Hapus data?"
        description="Data akan dinonaktifkan."
        onConfirm={handleConfirm}
        confirmLabel="Hapus"
      />
    )

    fireEvent.click(screen.getByRole('button', { name: 'Hapus' }))

    expect(handleConfirm).toHaveBeenCalledOnce()
    expect(handleOpenChange).toHaveBeenCalledWith(false)
  })
})
