import { Link } from 'react-router-dom'
import { AlertTriangle } from 'lucide-react'
import { useBackupReminder } from '../../hooks/useBackupReminder.js'
import { useAuthStore } from '../../store/authStore.js'

export function BackupReminderBanner() {
  const needsBackup = useBackupReminder()
  const user = useAuthStore(state => state.user)

  if (!needsBackup || user?.role !== 'ADMIN') return null

  return (
    <div className="flex items-center justify-between px-4 py-2 bg-amber-500/10 border-b border-amber-500/30 text-amber-400">
      <div className="flex items-center gap-2 text-sm">
        <AlertTriangle className="w-4 h-4 shrink-0" />
        <span>Belum ada backup hari ini. Backup data untuk keamanan.</span>
      </div>
      <Link to="/settings" className="text-xs font-semibold underline hover:text-amber-300 shrink-0 ml-4">
        Backup Sekarang
      </Link>
    </div>
  )
}
