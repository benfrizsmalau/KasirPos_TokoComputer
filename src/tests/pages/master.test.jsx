import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { db } from '../../db/localDb.js'
import { brandRepository } from '../../db/repositories/brandRepository.js'
import { categoryRepository } from '../../db/repositories/categoryRepository.js'
import { supplierRepository } from '../../db/repositories/supplierRepository.js'
import { BrandsPage } from '../../pages/master/BrandsPage.jsx'
import { CategoriesPage } from '../../pages/master/CategoriesPage.jsx'
import { SuppliersPage } from '../../pages/master/SuppliersPage.jsx'

async function resetDb() {
  await db.delete()
  await db.open()
}

describe('master data pages', () => {
  beforeEach(resetDb)
  afterEach(resetDb)

  it('creates a category', async () => {
    render(<CategoriesPage />)

    fireEvent.click(screen.getByRole('button', { name: /Tambah Kategori/ }))
    fireEvent.change(screen.getByLabelText('Nama Kategori'), { target: { value: 'Printer' } })
    fireEvent.click(screen.getByRole('button', { name: 'Simpan' }))

    await waitFor(() => expect(screen.getByText('Printer')).toBeInTheDocument())
    await expect(categoryRepository.findAll()).resolves.toEqual([
      expect.objectContaining({ name: 'Printer', isActive: true }),
    ])
  })

  it('creates a brand', async () => {
    render(<BrandsPage />)

    fireEvent.click(screen.getByRole('button', { name: /Tambah Brand/ }))
    fireEvent.change(screen.getByLabelText('Nama Brand'), { target: { value: 'Logitech' } })
    fireEvent.click(screen.getByRole('button', { name: 'Simpan' }))

    await waitFor(() => expect(screen.getByText('Logitech')).toBeInTheDocument())
    await expect(brandRepository.findAll()).resolves.toEqual([
      expect.objectContaining({ name: 'Logitech', isActive: true }),
    ])
  })

  it('creates a supplier', async () => {
    render(<SuppliersPage />)

    fireEvent.click(screen.getByRole('button', { name: /Tambah Supplier/ }))
    fireEvent.change(screen.getByLabelText('Nama Supplier'), { target: { value: 'CV Papua Tech' } })
    fireEvent.change(screen.getByLabelText('Nama Kontak'), { target: { value: 'Budi' } })
    fireEvent.change(screen.getByLabelText('Telepon'), { target: { value: '08123456789' } })
    fireEvent.click(screen.getByRole('button', { name: 'Simpan' }))

    await waitFor(() => expect(screen.getByText('CV Papua Tech')).toBeInTheDocument())
    await expect(supplierRepository.findAll()).resolves.toEqual([
      expect.objectContaining({ name: 'CV Papua Tech', contactName: 'Budi', phone: '08123456789' }),
    ])
  })
})
