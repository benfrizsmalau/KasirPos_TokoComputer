import { useRef, useState } from 'react'
import { AlertTriangle, Download, Upload } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '../../components/ui/button.jsx'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../components/ui/card.jsx'
import { db } from '../../db/localDb.js'
import { settingsRepository } from '../../db/repositories/settingsRepository.js'

const DB_TABLES = ['settings', 'users', 'categories', 'brands', 'suppliers', 'products', 'shifts', 'sales', 'sale_items', 'stock_movements', 'audit_logs']

export function BackupSettings() {
  const [backingUp, setBackingUp] = useState(false)
  const [restoring, setRestoring] = useState(false)
  const fileRef = useRef(null)

  async function handleBackup() {
    setBackingUp(true)
    try {
      const backup = { version: 1, exportedAt: new Date().toISOString(), tables: {} }
      for (const table of DB_TABLES) {
        backup.tables[table] = await db.table(table).toArray()
      }

      const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `dunia-komputer-backup-${new Date().toISOString().slice(0, 10)}.json`
      link.click()
      URL.revokeObjectURL(url)
      await settingsRepository.update({ lastBackupAt: new Date().toISOString() })
      toast.success('Backup berhasil diunduh')
    } catch (err) {
      toast.error('Gagal backup: ' + err.message)
    } finally {
      setBackingUp(false)
    }
  }

  async function handleRestore(event) {
    const file = event.target.files?.[0]
    if (!file) return

    const confirmed = window.confirm('Restore akan menghapus semua data saat ini dan menggantinya dengan file backup. Lanjutkan?')
    if (!confirmed) {
      event.target.value = ''
      return
    }

    setRestoring(true)
    try {
      const backup = JSON.parse(await file.text())
      if (!backup.version || !backup.tables) throw new Error('File backup tidak valid')

      for (const table of DB_TABLES) {
        if (backup.tables[table]) {
          await db.table(table).clear()
          if (backup.tables[table].length) await db.table(table).bulkAdd(backup.tables[table])
        }
      }

      toast.success('Restore berhasil! Silakan refresh halaman.')
    } catch (err) {
      toast.error('Gagal restore: ' + err.message)
    } finally {
      setRestoring(false)
      event.target.value = ''
    }
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Backup Data</CardTitle>
          <CardDescription>Unduh semua data sebagai file JSON untuk keamanan</CardDescription>
        </CardHeader>
        <CardContent>
          <Button onClick={handleBackup} disabled={backingUp} className="gap-2">
            <Download className="w-4 h-4" />
            {backingUp ? 'Membuat backup...' : 'Download Backup'}
          </Button>
          <p className="text-xs text-muted-foreground mt-2">Backup mencakup produk, transaksi, shift, user, dan pengaturan.</p>
        </CardContent>
      </Card>

      <Card className="border-destructive/30">
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-400" />
            Restore Data
          </CardTitle>
          <CardDescription className="text-amber-400/80">Restore akan menghapus semua data saat ini</CardDescription>
        </CardHeader>
        <CardContent>
          <input ref={fileRef} type="file" accept=".json" onChange={handleRestore} className="hidden" />
          <Button variant="outline" className="gap-2 border-destructive text-destructive hover:bg-destructive hover:text-destructive-foreground" onClick={() => fileRef.current?.click()} disabled={restoring}>
            <Upload className="w-4 h-4" />
            {restoring ? 'Restoring...' : 'Pilih File Backup'}
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
