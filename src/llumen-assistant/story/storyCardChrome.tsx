import type { ReactNode } from 'react'
import { GridFour } from '@phosphor-icons/react'
import { useAnchoredTooltip } from '../landing/useAnchoredTooltip'
import styles from './StoryView.module.css'

/* Card and toolbar pieces the story view and the real-estate story view share. */

/** An icon in a card's hover toolbar, named by a tooltip on hover and focus. */
export function CardActionButton({
  label,
  ariaLabel,
  active = false,
  menu,
  onClick,
  children,
}: {
  label: string
  ariaLabel: string
  active?: boolean
  /** Edit mode: the button opens the card's menu, which has this id. */
  menu?: { open: boolean; id: string }
  onClick?: (button: HTMLButtonElement) => void
  children: ReactNode
}) {
  const tooltip = useAnchoredTooltip()
  return (
    <>
      <button
        type="button"
        className={`${styles.cardAction} ${styles.cardActionIcon}${active ? ` ${styles.cardActionActive}` : ''}`}
        aria-label={ariaLabel}
        data-card-menu-trigger={menu ? '' : undefined}
        aria-haspopup={menu ? 'menu' : undefined}
        aria-expanded={menu?.open}
        aria-controls={menu?.open ? menu.id : undefined}
        aria-describedby={tooltip.describedBy}
        onClick={(event) => {
          tooltip.hide()
          onClick?.(event.currentTarget)
        }}
        onMouseEnter={tooltip.show}
        onMouseLeave={tooltip.hide}
        onFocus={tooltip.show}
        onBlur={tooltip.hide}
      >
        {children}
      </button>
      {tooltip.node(label)}
    </>
  )
}

export function ColumnsControl<T extends number>({
  label,
  options,
  value,
  onChange,
}: {
  label: string
  options: readonly T[]
  value: T
  onChange: (columns: T) => void
}) {
  return (
    <div className={styles.gridColumnsControl} role="radiogroup" aria-label={label}>
      <GridFour className={styles.gridColumnsIcon} size={18} weight="regular" aria-hidden />
      {options.map((columns) => (
        <button
          key={columns}
          type="button"
          role="radio"
          aria-checked={value === columns}
          aria-label={`${columns} columns`}
          className={`${styles.gridColumnsOption}${value === columns ? ` ${styles.gridColumnsOptionActive}` : ''}`}
          onClick={() => onChange(columns)}
        >
          {columns}
        </button>
      ))}
    </div>
  )
}
