import { useRef, useSyncExternalStore } from 'react'
import type { PointerEvent as ReactPointerEvent, TextareaHTMLAttributes } from 'react'
import styles from './ResizableTextarea.module.css'

function subscribeToWindowFocus(onChange: () => void) {
  window.addEventListener('focus', onChange)
  window.addEventListener('blur', onChange)
  return () => {
    window.removeEventListener('focus', onChange)
    window.removeEventListener('blur', onChange)
  }
}

/**
 * A textarea the user can make taller. The only resize affordance allowed on text fields:
 * the corner arc from the edit view, shown on hover while the window is focused. The
 * browser's own grip is off everywhere (see .cursor/rules/text-area-resize.mdc).
 * Fields that should not resize stay a plain <textarea>.
 */
export function ResizableTextarea(props: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const field = useRef<HTMLTextAreaElement>(null)
  const drag = useRef<{ y: number; height: number; min: number } | null>(null)
  const windowFocused = useSyncExternalStore(subscribeToWindowFocus, () => document.hasFocus())

  const onPointerDown = (event: ReactPointerEvent<HTMLSpanElement>) => {
    const el = field.current
    if (!el || event.button !== 0) return
    event.preventDefault()
    drag.current = {
      y: event.clientY,
      height: el.offsetHeight,
      min: parseFloat(getComputedStyle(el).minHeight) || 0,
    }
    event.currentTarget.setPointerCapture(event.pointerId)
  }
  const onPointerMove = (event: ReactPointerEvent<HTMLSpanElement>) => {
    const start = drag.current
    if (!start || !field.current) return
    field.current.style.height = `${Math.max(start.min, start.height + event.clientY - start.y)}px`
  }
  const end = () => {
    drag.current = null
  }

  return (
    <span className={styles.wrap} data-window-focused={windowFocused || undefined}>
      <textarea {...props} ref={field} />
      {props.disabled ? null : (
        <span
          className={styles.grip}
          aria-hidden
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={end}
          onPointerCancel={end}
        >
          <svg viewBox="0 0 16 16">
            <path d="M14 5 A9 9 0 0 1 5 14" />
          </svg>
        </span>
      )}
    </span>
  )
}
