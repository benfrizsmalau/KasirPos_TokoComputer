import { useState } from 'react'
import { PageHeader } from '../../components/layout/PageHeader.jsx'
import { BackupSettings } from './BackupSettings.jsx'
import { ShiftSettings } from './ShiftSettings.jsx'
import { StoreSettings } from './StoreSettings.jsx'
import { UserSettings } from './UserSettings.jsx'

const TABS = [
  { id: 'store', label: 'Toko' },
  { id: 'shift', label: 'Shift' },
  { id: 'users', label: 'User' },
  { id: 'backup', label: 'Backup & Restore' },
]

export function SettingsPage() {
  const [activeTab, setActiveTab] = useState('store')

  return (
    <div className="flex flex-col h-full">
      <PageHeader title="Pengaturan" />

      <div className="p-6 space-y-6">
        <div className="flex gap-1 border-b border-border pb-0">
          {TABS.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors cursor-pointer ${
                activeTab === tab.id ? 'border-primary text-primary' : 'border-transparent text-muted-foreground hover:text-foreground'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {activeTab === 'store' && <StoreSettings />}
        {activeTab === 'shift' && <ShiftSettings />}
        {activeTab === 'users' && <UserSettings />}
        {activeTab === 'backup' && <BackupSettings />}
      </div>
    </div>
  )
}
