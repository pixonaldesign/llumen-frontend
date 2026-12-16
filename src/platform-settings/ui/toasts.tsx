import { useSyncExternalStore } from 'react'
import { createPortal } from 'react-dom'
import { CheckCircle, WarningCircle } from '@phosphor-icons/react'
import { currentToasts, subscribe } from './toast'
import styles from './overlays.module.css'

export function Toasts() {
  const shown = useSyncExternalStore(subscribe, currentToasts)
  return createPortal(
    <div className={styles.toasts} role="status" aria-live="polite">
      {shown.map((item) => (
        <div key={item.id} className={styles.toast} data-tone={item.tone}>
          {item.tone === 'positive' ? <CheckCircle size={20} aria-hidden /> : <WarningCircle size={20} aria-hidden />}
          {item.text}
        </div>
      ))}
    </div>,
    document.body,
  )
}
