import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom'
import { db } from '../../db/localDb.js'
import { userRepository } from '../../db/repositories/userRepository.js'
import { settingsRepository } from '../../db/repositories/settingsRepository.js'
import { hashPassword, hashPin, verifyPassword } from '../../domain/crypto.js'
import { useAuthStore } from '../../store/authStore.js'
import { LoginPage } from '../../pages/auth/LoginPage.jsx'
import { ForgotPasswordPage } from '../../pages/auth/ForgotPasswordPage.jsx'

function CurrentPath() {
  const location = useLocation()
  return <span data-testid="path">{location.pathname}</span>
}

async function resetDb() {
  await db.delete()
  await db.open()
}

describe('auth pages', () => {
  beforeEach(async () => {
    await resetDb()
    useAuthStore.setState({ user: null, isSetupDone: false })
  })

  afterEach(async () => {
    await resetDb()
    useAuthStore.setState({ user: null, isSetupDone: false })
  })

  it('logs in an active user and redirects to sales', async () => {
    const passwordHash = await hashPassword('secret123')
    const user = await userRepository.create({
      username: 'admin',
      passwordHash,
      displayName: 'ADMIN',
      role: 'ADMIN',
    })

    render(
      <MemoryRouter initialEntries={['/login']}>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/sales" element={<CurrentPath />} />
          <Route path="/setup" element={<CurrentPath />} />
        </Routes>
      </MemoryRouter>
    )

    fireEvent.change(screen.getByLabelText('Username'), { target: { value: 'admin' } })
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'secret123' } })
    fireEvent.click(screen.getByRole('button', { name: 'Masuk' }))

    await waitFor(() => expect(screen.getByTestId('path')).toHaveTextContent('/sales'))
    expect(useAuthStore.getState().user).toMatchObject({ id: user.id, username: 'admin' })
  })

  it('resets an admin password with the emergency PIN', async () => {
    await settingsRepository.update({ emergencyPinHash: await hashPin('123456') })
    const user = await userRepository.create({
      username: 'admin',
      passwordHash: await hashPassword('oldpass'),
      displayName: 'ADMIN',
      role: 'ADMIN',
    })

    render(
      <MemoryRouter initialEntries={['/forgot-password']}>
        <Routes>
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/login" element={<CurrentPath />} />
        </Routes>
      </MemoryRouter>
    )

    fireEvent.change(screen.getByLabelText('Username Admin'), { target: { value: 'admin' } })
    fireEvent.change(screen.getByLabelText('Emergency PIN (6 digit)'), { target: { value: '123456' } })
    fireEvent.change(screen.getByLabelText('Password Baru'), { target: { value: 'newpass123' } })
    fireEvent.change(screen.getByLabelText('Konfirmasi Password Baru'), { target: { value: 'newpass123' } })
    fireEvent.click(screen.getByRole('button', { name: 'Reset Password' }))

    await waitFor(() => expect(screen.getByTestId('path')).toHaveTextContent('/login'))
    const updated = await userRepository.findById(user.id)
    await expect(verifyPassword('newpass123', updated.passwordHash)).resolves.toBe(true)
  })
})
