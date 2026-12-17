import { useAnchoredTooltip } from '../landing/useAnchoredTooltip'
import styles from './StoryEditPanel.module.css'

export function SettingToggle({
  label,
  description,
  checked,
  onChange,
}: {
  label: string
  /** Explains the setting in a tooltip on hover and focus. */
  description?: string
  checked: boolean
  onChange: (checked: boolean) => void
}) {
  const tooltip = useAnchoredTooltip(Boolean(description))
  return (
    <div
      className={styles.toggleSetting}
      onMouseEnter={tooltip.show}
      onMouseLeave={tooltip.hide}
      onFocus={tooltip.show}
      onBlur={tooltip.hide}
    >
      <span className={styles.label}>{label}</span>
      <button
        type="button"
        role="switch"
        className={`${styles.switch}${checked ? ` ${styles.switchOn}` : ''}`}
        aria-checked={checked}
        aria-label={label}
        aria-describedby={tooltip.describedBy}
        onClick={() => onChange(!checked)}
      >
        <span className={styles.switchThumb} />
      </button>
      {description ? tooltip.node(description) : null}
    </div>
  )
}
