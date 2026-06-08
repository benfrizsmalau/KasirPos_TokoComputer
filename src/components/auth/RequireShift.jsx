import { useShiftStore } from '../../store/shiftStore.js'
import { OpenShiftDialog } from '../../pages/shift/OpenShiftDialog.jsx'

export function RequireShift({ children }) {
  const activeShift = useShiftStore(state => state.activeShift)

  if (!activeShift || activeShift.status !== 'OPEN') {
    return <OpenShiftDialog forceOpen />
  }

  return children
}
