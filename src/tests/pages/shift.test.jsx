import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { db } from '../../db/localDb.js'
import { settingsRepository } from '../../db/repositories/settingsRepository.js'
import { shiftRepository } from '../../db/repositories/shiftRepository.js'
import { useAuthStore } from '../../store/authStore.js'
import { useShiftStore } from '../../store/shiftStore.js'
import { getNextReceiptNumber } from '../../hooks/useReceiptNumber.js'
import { OpenShiftDialog } from '../../pages/shift/OpenShiftDialog.jsx'

async function resetDb() {
  await db.delete()
  await db.open()
}

describe('shift UI helpers', () => {
  beforeEach(async () => {
    await resetDb()
    useAuthStore.setState({ user: null, isSetupDone: false })
    useShiftStore.setState({ activeShift: null })
  })

  afterEach(async () => {
    await resetDb()
    useAuthStore.setState({ user: null, isSetupDone: false })
    useShiftStore.setState({ activeShift: null })
  })

  it('generates and persists sequential receipt numbers', async () => {
    await settingsRepository.update({
      receiptPrefix: 'DK',
      lastReceiptSequence: 0,
      lastReceiptYearMonth: null,
    })

    const first = await getNextReceiptNumber()
    const second = await getNextReceiptNumber()

    expect(first).toMatch(/^DK-\d{2}-\d{2}-00001$/)
    expect(second).toMatch(/^DK-\d{2}-\d{2}-00002$/)
    const settings = await settingsRepository.get()
    expect(settings.lastReceiptSequence).toBe(2)
  })

  it('opens a shift for the logged-in cashier', async () => {
    useAuthStore.setState({
      user: { id: 'user-1', username: 'kasir', displayName: null, role: 'KASIR' },
      isSetupDone: true,
    })

    render(
      <MemoryRouter>
        <OpenShiftDialog forceOpen />
      </MemoryRouter>
    )

    fireEvent.click(await screen.findByRole('button', { name: /Buka Shift/ }))

    await waitFor(() => {
      expect(useShiftStore.getState().activeShift).toMatchObject({
        cashierId: 'user-1',
        cashierName: 'KASIR',
        status: 'OPEN',
      })
    })
    await expect(shiftRepository.getActiveShift()).resolves.toMatchObject({ cashierId: 'user-1' })
  })
})
