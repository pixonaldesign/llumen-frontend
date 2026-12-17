import { useId } from 'react'
import styles from './StoryEditPanel.module.css'

export function SettingToggle({
  label,
  description,
  checked,
  onChange,
}: {
  label: string
  description?: string
  checked: boolean
  onChange: (checked: boolean) => void
}) {
  const descriptionId = useId()
  return (
    <div className={styles.toggleSetting}>
      <span className={styles.label}>
        {label}
        {description && <span id={descriptionId} className={styles.settingDescription}>{description}</span>}
      </span>
      <button
        type="button"
        role="switch"
        className={`${styles.switch}${checked ? ` ${styles.switchOn}` : ''}`}
        aria-checked={checked}
        aria-label={label}
        aria-describedby={description ? descriptionId : undefined}
        onClick={() => onChange(!checked)}
      >
        <span className={styles.switchThumb} />
      </button>
    </div>
  )
}
