import { createContext, useContext, useSyncExternalStore } from 'react'
import { DEMO_SPACE } from '../llumen-assistant/demoSpace'
import { parseFraming, type LogoFraming, type Size } from './logoFraming'

/**
 * The organization's uploaded logo, kept in this browser. The original file goes in IndexedDB, since 5 MB doesn't
 * fit in localStorage. Its size and framing go in localStorage, which can be read before the first paint, so the
 * top bar holds the right space while the file loads.
 */
export type OrganizationLogo = {
  /** Null for the moment after a reload when the size is known but the file is still loading. */
  src: string | null
  file: Blob | null
  name: string
  size: Size
  framing: LogoFraming
}

type Saved = { name: string; size: Size; framing: LogoFraming }

const KEY = `llumen:organization-logo:${DEMO_SPACE}`
const DATABASE = 'llumen-organization'
const STORE = 'logos'

let current: OrganizationLogo | null = readSaved()
let loading = false
const listeners = new Set<() => void>()

function publish(next: OrganizationLogo | null) {
  current = next
  for (const listener of listeners) listener()
}

function readSaved(): OrganizationLogo | null {
  try {
    const saved = JSON.parse(window.localStorage.getItem(KEY) ?? 'null') as Partial<Saved> | null
    const size = saved?.size
    if (!size || !(size.width > 0 && size.height > 0)) return null
    const framing = parseFraming(saved.framing, size)
    return framing && { src: null, file: null, name: String(saved.name ?? 'Logo'), size, framing }
  } catch {
    return null
  }
}

function request<T>(mode: IDBTransactionMode, run: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    const open = window.indexedDB.open(DATABASE, 1)
    open.onupgradeneeded = () => open.result.createObjectStore(STORE)
    open.onerror = () => reject(open.error)
    open.onblocked = () => reject(new Error('The logo database is in use'))
    open.onsuccess = () => {
      const database = open.result
      const transaction = database.transaction(STORE, mode)
      const result = run(transaction.objectStore(STORE))
      transaction.oncomplete = () => {
        database.close()
        resolve(result.result)
      }
      transaction.onabort = () => {
        database.close()
        reject(transaction.error)
      }
    }
  })
}

/** Fetches the saved file once. If it has gone, the app falls back to having no uploaded logo. */
async function loadFile() {
  const waiting = current
  if (loading || !waiting || waiting.src) return
  loading = true
  let file: Blob | undefined
  try {
    file = await request<Blob | undefined>('readonly', (store) => store.get(KEY) as IDBRequest<Blob | undefined>)
  } catch {
    // Storage is unavailable: same outcome as a missing file.
  }
  loading = false
  // Replaced or removed while the file was loading.
  if (current !== waiting) return
  publish(file ? { ...waiting, file, src: URL.createObjectURL(file) } : null)
}

/**
 * Shows the logo everywhere and keeps it for the next visit. Resolves to false when this browser wouldn't store
 * it, in which case it lasts until the page is reloaded.
 */
export async function saveOrganizationLogo(logo: OrganizationLogo | null): Promise<boolean> {
  publish(logo)
  try {
    if (!logo?.file) {
      window.localStorage.removeItem(KEY)
      await request('readwrite', (store) => store.delete(KEY))
      return true
    }
    const { file, name, size, framing } = logo
    await request('readwrite', (store) => store.put(file, KEY))
    window.localStorage.setItem(KEY, JSON.stringify({ name, size, framing } satisfies Saved))
    return true
  } catch {
    return false
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  void loadFile()
  return () => {
    listeners.delete(listener)
  }
}

/** A logo still being edited. Anything inside the provider shows it in place of the saved one. */
export const LogoPreviewContext = createContext<OrganizationLogo | null>(null)

export function useOrganizationLogo() {
  const saved = useSyncExternalStore(subscribe, () => current)
  return useContext(LogoPreviewContext) ?? saved
}
