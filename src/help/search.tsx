import { useEffect, useMemo, useRef, useState } from 'react'
import { MagnifyingGlass } from '@phosphor-icons/react'
import { allPages, type Page } from './content'
import { helpHref } from './routes'

/** Plain substring search over title, summary and body. Every word must match; title hits rank first. */
function searchPages(q: string): Page[] {
  const words = q.toLowerCase().split(/\s+/).filter(Boolean)
  if (!words.length) return []
  return allPages()
    .map((p) => {
      const title = p.title.toLowerCase()
      const head = `${title} ${p.summary.toLowerCase()}`
      const body = p.text.toLowerCase()
      if (!words.every((w) => head.includes(w) || body.includes(w))) return null
      const score = words.reduce((s, w) => s + (title.includes(w) ? 10 : head.includes(w) ? 4 : 1), 0)
      return { p, score }
    })
    .filter((x): x is { p: Page; score: number } => !!x)
    .sort((a, b) => b.score - a.score)
    .map((x) => x.p)
}

export function SearchResults({ q, onPick }: { q: string; onPick?: () => void }) {
  const results = useMemo(() => searchPages(q).slice(0, 8), [q])
  if (!q.trim()) return null
  return (
    <ol className="results" aria-label="Search results">
      {results.length ? (
        results.map((p) => (
          <li key={p.id}>
            <a href={helpHref(p.id)} onClick={onPick}>
              <span className="tt">{p.title}</span>
              <span className="d">
                {p.chapter.title} · {p.summary}
              </span>
            </a>
          </li>
        ))
      ) : (
        <li className="none">No pages match “{q}”.</li>
      )}
    </ol>
  )
}

export function SearchDialog({ onClose }: { onClose: () => void }) {
  const [q, setQ] = useState('')
  const input = useRef<HTMLInputElement>(null)
  useEffect(() => {
    input.current?.focus()
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])
  return (
    <div className="search-dlg" role="dialog" aria-label="Search help" onPointerDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="box">
        <label className="ask">
          <MagnifyingGlass size={20} weight="regular" aria-hidden />
          <input ref={input} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search help articles" aria-label="Search help" />
          <kbd>Esc</kbd>
        </label>
        <SearchResults q={q} onPick={onClose} />
      </div>
    </div>
  )
}
