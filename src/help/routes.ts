/** The help lives at <base>help/. Every link inside it is built from here so it works under any Vite base. */
export const BASE = import.meta.env.BASE_URL.replace(/\/?$/, '/')
export const HELP_ROOT = `${BASE}help`

export const helpHref = (path = '') => (path ? `${HELP_ROOT}/${path}` : `${HELP_ROOT}/`)
export const assetHref = (path: string) => `${BASE}help/${path.replace(/^\//, '')}`
export const brandImg = (file: string) => `${BASE}help/brand/${file}`

export function isHelpPath(pathname: string) {
  return pathname === HELP_ROOT || pathname.startsWith(`${HELP_ROOT}/`)
}

/** Path under /help/ without slashes at either end: '', 'studio', 'studio/apps'. */
export function helpPath(pathname: string) {
  return pathname.slice(HELP_ROOT.length).replace(/^\/+|\/+$/g, '')
}

export const HELP_NAVIGATE = 'help:navigate'

export function navigate(href: string) {
  history.pushState(null, '', href)
  window.dispatchEvent(new Event(HELP_NAVIGATE))
}

/** Old staging links: /help/<folder>/<page>, and a few written without /help (e.g. /platform-settings/...). */
const OLD_ROOTS = ['getting-started', 'findings', 'studio', 'workflows', 'uploads', 'admin', 'platform-settings', 'contact']

export function oldHelpTarget(href: string): { id: string; hash: string } | null {
  const m = /^(?:https?:\/\/staging\.llumen\.io)?(\/help)?\/([^#?]*)(?:\?[^#]*)?(#.*)?$/.exec(href)
  if (!m) return null
  const path = m[2].replace(/\/+$/, '')
  if (!m[1] && !OLD_ROOTS.includes(path.split('/')[0])) return null
  return { id: path, hash: m[3] ?? '' }
}
