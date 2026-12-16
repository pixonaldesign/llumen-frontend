import { useCallback, useState, useSyncExternalStore } from 'react'

/**
 * The demo has no server, so what a page saves is kept here until reload: leaving a page and coming back finds
 * the changes, and two pages that show the same thing agree.
 */
const values = new Map<string, unknown>()
const listeners = new Set<() => void>()

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function useDemoState<T>(key: string, initial: T) {
  const read = () => (values.has(key) ? values.get(key) : initial) as T
  const value = useSyncExternalStore(subscribe, read)
  const set = useCallback(
    (next: T | ((previous: T) => T)) => {
      const previous = (values.has(key) ? values.get(key) : initial) as T
      values.set(key, typeof next === 'function' ? (next as (previous: T) => T)(previous) : next)
      for (const listener of listeners) listener()
    },
    [key, initial],
  )
  return [value, set] as const
}

/** A form's fields apart from what is saved. Unsaved edits survive moving between pages. */
export function useDraft<T extends object>(key: string, initial: T) {
  const [saved, setSaved] = useDemoState(`${key}:saved`, initial)
  const [draft, setDraft] = useDemoState<T | null>(`${key}:draft`, null)
  const value = draft ?? saved
  return {
    value,
    saved,
    dirty: draft !== null && JSON.stringify(draft) !== JSON.stringify(saved),
    set: (patch: Partial<T>) => setDraft({ ...value, ...patch }),
    /** `then` is applied as it saves, such as emptying a secret's field. */
    save: (then?: Partial<T>) => {
      setSaved({ ...value, ...then })
      setDraft(null)
    },
    reset: () => setDraft(null),
  }
}

/** A list with ids: replace or add one, remove one. */
export function useCollection<T extends { id: string }>(key: string, initial: readonly T[]) {
  const [rows, setRows] = useDemoState<readonly T[]>(key, initial)
  return {
    rows,
    setRows,
    /** Replaces the row with this id, or puts a new one first. */
    put: (row: T) =>
      setRows((prev) => (prev.some((item) => item.id === row.id) ? prev.map((item) => (item.id === row.id ? row : item)) : [row, ...prev])),
    patch: (id: string, change: Partial<T>) => setRows((prev) => prev.map((item) => (item.id === id ? { ...item, ...change } : item))),
    remove: (id: string) => setRows((prev) => prev.filter((item) => item.id !== id)),
  }
}

let nextId = 0
export const newId = (prefix: string) => `${prefix}-new-${nextId++}`

/** Shows work in progress for a moment, then finishes: stands in for a request. */
export function useBusy() {
  const [busy, setBusy] = useState<string | null>(null)
  return {
    busy,
    run: (key: string, done: () => void, ms = 900) => {
      setBusy(key)
      window.setTimeout(() => {
        setBusy(null)
        done()
      }, ms)
    },
  }
}
