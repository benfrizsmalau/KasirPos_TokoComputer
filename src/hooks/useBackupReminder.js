import { useEffect, useState } from 'react'
import { settingsRepository } from '../db/repositories/settingsRepository.js'

export function useBackupReminder() {
  const [needsBackup, setNeedsBackup] = useState(false)

  useEffect(() => {
    settingsRepository.get().then(settings => {
      if (!settings.lastBackupAt) {
        setNeedsBackup(true)
        return
      }

      const lastBackup = new Date(settings.lastBackupAt)
      const today = new Date()
      const sameDay =
        lastBackup.getFullYear() === today.getFullYear() &&
        lastBackup.getMonth() === today.getMonth() &&
        lastBackup.getDate() === today.getDate()
      setNeedsBackup(!sameDay)
    })
  }, [])

  return needsBackup
}
