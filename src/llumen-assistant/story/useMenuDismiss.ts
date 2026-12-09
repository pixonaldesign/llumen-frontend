import { useEffect, useRef, type RefObject } from 'react'

/**
 * Closes a portalled menu on Escape or on a pointerdown outside it. `keep` is a selector for what doesn't close it
 * (the menu and its trigger); `anchor` is a trigger known only by ref.
 */
export function useMenuDismiss(open: boolean, keep: string, close: () => void, anchor?: RefObject<HTMLElement | null>) {
  const closeRef = useRef(close)
  useEffect(() => {
    closeRef.current = close
  })
  useEffect(() => {
    if (!open) return
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Element
      if (target.closest(keep) || anchor?.current?.contains(target)) return
      closeRef.current()
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeRef.current()
    }
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open, keep, anchor])
}
