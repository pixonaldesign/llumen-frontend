export type Toast = { id: number; text: string; tone: 'positive' | 'negative' }

const SHOW_MS = 4200

let toasts: readonly Toast[] = []
let nextId = 0
const listeners = new Set<() => void>()

function publish(next: readonly Toast[]) {
  toasts = next
  for (const listener of listeners) listener()
}

/** A short message that an action worked, or didn't. */
export function toast(text: string, tone: Toast['tone'] = 'positive') {
  const id = nextId++
  publish([...toasts.slice(-2), { id, text, tone }])
  window.setTimeout(() => publish(toasts.filter((item) => item.id !== id)), SHOW_MS)
}

export function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export const currentToasts = () => toasts
