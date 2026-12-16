import { useLayoutEffect, useEffect, useRef, type KeyboardEvent, type ReactNode, type RefObject } from 'react'
import { createPortal } from 'react-dom'
import { Check } from '@phosphor-icons/react'
import styles from './overlays.module.css'

const GAP = 4
const EDGE = 8

/**
 * A menu or list of options beside its trigger. It is portalled and fixed to the viewport: the page's blurred
 * bars would otherwise contain it, and a table's scroll would clip it. Focus moves in, the arrow keys walk the
 * items, and closing returns focus to the trigger.
 */
export function Popover({
  anchor,
  onClose,
  role,
  label,
  align = 'start',
  matchWidth,
  multiple,
  children,
}: {
  anchor: RefObject<HTMLElement | null>
  onClose: () => void
  /** A menu or list is walked with the arrow keys; a dialog holds its own controls and keeps Tab inside. */
  role: 'menu' | 'listbox' | 'dialog'
  label: string
  align?: 'start' | 'end'
  matchWidth?: boolean
  multiple?: boolean
  children: ReactNode
}) {
  const panel = useRef<HTMLDivElement>(null)
  const closeRef = useRef(onClose)
  const typed = useRef({ text: '', at: 0 })
  useEffect(() => {
    closeRef.current = onClose
  })

  useLayoutEffect(() => {
    const trigger = anchor.current
    const menu = panel.current
    if (!trigger || !menu) return
    const rect = trigger.getBoundingClientRect()
    if (matchWidth) menu.style.width = `${rect.width}px`
    const left = align === 'end' ? rect.right - menu.offsetWidth : rect.left
    const below = window.innerHeight - rect.bottom - GAP - EDGE
    const above = rect.top - GAP - EDGE
    const up = menu.offsetHeight > below && above > below
    menu.style.maxHeight = `${Math.min(role === 'dialog' ? 600 : 360, up ? above : below)}px`
    menu.style.left = `${Math.max(EDGE, Math.min(left, window.innerWidth - menu.offsetWidth - EDGE))}px`
    menu.style.top = `${up ? rect.top - GAP - menu.offsetHeight : rect.bottom + GAP}px`
    const items = menuItems(menu)
    const start = role === 'dialog' ? menu.querySelector<HTMLElement>('[tabindex="0"]') : (items.find((item) => item.getAttribute('aria-selected') === 'true') ?? items[0])
    start?.focus({ preventScroll: false })
  }, [anchor, align, matchWidth, role])

  useEffect(() => {
    const onPointer = (event: PointerEvent) => {
      const target = event.target as Node
      if (!panel.current?.contains(target) && !anchor.current?.contains(target)) closeRef.current()
    }
    const onMove = (event: Event) => {
      if (!panel.current?.contains(event.target as Node)) closeRef.current()
    }
    document.addEventListener('pointerdown', onPointer)
    window.addEventListener('resize', onMove)
    window.addEventListener('scroll', onMove, true)
    return () => {
      document.removeEventListener('pointerdown', onPointer)
      window.removeEventListener('resize', onMove)
      window.removeEventListener('scroll', onMove, true)
    }
  }, [anchor])

  // Focus goes back only if it was still in the menu: an item that opens a dialog has already moved it on.
  useEffect(() => {
    const trigger = anchor.current
    const menu = panel.current
    return () => {
      const focused = document.activeElement
      if (!focused || focused === document.body || menu?.contains(focused)) trigger?.focus({ preventScroll: true })
    }
  }, [anchor])

  const onKeyDown = (event: KeyboardEvent) => {
    event.stopPropagation()
    if (role === 'dialog') {
      if (event.key === 'Escape') {
        event.preventDefault()
        onClose()
      } else if (event.key === 'Tab') keepInside(event, panel.current)
      return
    }
    const items = panel.current ? menuItems(panel.current) : []
    const at = items.indexOf(document.activeElement as HTMLElement)
    const go = (index: number) => {
      event.preventDefault()
      items[(index + items.length) % items.length]?.focus()
    }
    if (event.key === 'Escape') {
      event.preventDefault()
      onClose()
    } else if (event.key === 'Tab') onClose()
    else if (event.key === 'ArrowDown') go(at + 1)
    else if (event.key === 'ArrowUp') go(at - 1)
    else if (event.key === 'Home') go(0)
    else if (event.key === 'End') go(items.length - 1)
    else if (event.key.length === 1 && event.key !== ' ' && !event.metaKey && !event.ctrlKey) {
      const now = Date.now()
      typed.current = { text: (now - typed.current.at < 600 ? typed.current.text : '') + event.key.toLowerCase(), at: now }
      items.find((item) => item.textContent?.trim().toLowerCase().startsWith(typed.current.text))?.focus()
    }
  }

  return createPortal(
    <div
      ref={panel}
      className={styles.menu}
      role={role}
      aria-label={label}
      aria-modal={role === 'dialog' || undefined}
      aria-multiselectable={multiple || undefined}
      onKeyDown={onKeyDown}
      onClick={(event) => event.stopPropagation()}
    >
      {children}
    </div>,
    document.body,
  )
}

/** Tab from the last control goes to the first, and back. */
function keepInside(event: KeyboardEvent, panel: HTMLElement | null) {
  const stops = [...(panel?.querySelectorAll<HTMLElement>(':is(button, input):not(:disabled, [tabindex="-1"])') ?? [])].filter((stop) => stop.checkVisibility({ visibilityProperty: true }))
  const [from, to] = event.shiftKey ? [stops[0], stops.at(-1)] : [stops.at(-1), stops[0]]
  if (document.activeElement !== from) return
  event.preventDefault()
  to?.focus()
}

function menuItems(menu: HTMLElement) {
  return [...menu.querySelectorAll<HTMLElement>('[data-menu-item]:not(:disabled)')]
}

export function MenuItem({
  role = 'menuitem',
  selected,
  checkbox,
  icon,
  danger,
  disabled,
  detail,
  onPick,
  children,
}: {
  role?: 'menuitem' | 'option'
  selected?: boolean
  checkbox?: boolean
  icon?: ReactNode
  danger?: boolean
  disabled?: boolean
  detail?: string
  onPick: () => void
  children: ReactNode
}) {
  return (
    <button
      type="button"
      role={role}
      data-menu-item
      tabIndex={-1}
      className={styles.menuItem}
      aria-selected={role === 'option' ? Boolean(selected) : undefined}
      data-selected={(selected && !checkbox) || undefined}
      data-danger={danger || undefined}
      disabled={disabled}
      onClick={onPick}
    >
      {checkbox ? (
        <span className={styles.menuCheck} data-checked={selected || undefined} aria-hidden>
          {selected ? <Check size={12} weight="bold" /> : null}
        </span>
      ) : null}
      {icon}
      <span className={styles.menuText}>
        {children}
        {detail ? <small>{detail}</small> : null}
      </span>
      {selected && !checkbox ? <Check size={16} aria-hidden /> : null}
    </button>
  )
}
