import { useRef, useState, type ReactNode } from 'react'
import { DotsThreeVertical } from '@phosphor-icons/react'
import { IconButton } from './controls'
import { MenuItem, Popover } from './Popover'

export type RowAction = { label: string; icon: ReactNode; danger?: boolean; disabled?: boolean; run: () => void }

export function RowMenu({ label, actions, outline }: { label: string; actions: readonly RowAction[]; outline?: boolean }) {
  const [open, setOpen] = useState(false)
  const anchor = useRef<HTMLButtonElement>(null)
  return (
    <span ref={(node) => void (anchor.current = node?.querySelector('button') ?? null)} data-row-menu={open ? 'open' : ''}>
      <IconButton
        label={`Actions for ${label}`}
        title="Actions"
        outline={outline}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={(event) => {
          event.stopPropagation()
          setOpen(!open)
        }}
      >
        <DotsThreeVertical size={16} weight="bold" aria-hidden />
      </IconButton>
      {open ? (
        <Popover anchor={anchor} onClose={() => setOpen(false)} role="menu" label={label} align="end">
          {actions.map((action) => (
            <MenuItem
              key={action.label}
              icon={action.icon}
              danger={action.danger}
              disabled={action.disabled}
              onPick={() => {
                // Back on the trigger first, so a dialog the action opens returns focus here when it closes.
                anchor.current?.focus({ preventScroll: true })
                setOpen(false)
                action.run()
              }}
            >
              {action.label}
            </MenuItem>
          ))}
        </Popover>
      ) : null}
    </span>
  )
}
