import { useEffect, useState } from 'react'
import { MagnifyingGlass } from '@phosphor-icons/react'
import { CHAPTERS } from './chapters'
import { getChapter, getPage } from './content'
import { GridOverlay } from './GridOverlay'
import { HELP_NAVIGATE, HELP_ROOT, brandImg, helpHref, helpPath, navigate } from './routes'
import { SearchDialog } from './search'
import { ArticleView, ChapterView, HomeView, NotFoundView } from './views'
import './help.css'

function useHelpPath() {
  const [path, setPath] = useState(() => helpPath(location.pathname))
  useEffect(() => {
    const sync = () => setPath(helpPath(location.pathname))
    window.addEventListener('popstate', sync)
    window.addEventListener(HELP_NAVIGATE, sync)
    return () => {
      window.removeEventListener('popstate', sync)
      window.removeEventListener(HELP_NAVIGATE, sync)
    }
  }, [])
  return path
}

export default function HelpApp() {
  const path = useHelpPath()
  const [searchOpen, setSearchOpen] = useState(false)
  const page = getPage(path)
  const chapter = getChapter(path)
  const current = page?.chapter.id ?? chapter?.id

  // In-app navigation for links inside /help; everything else loads normally.
  const onClick = (e: React.MouseEvent) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    const a = (e.target as HTMLElement).closest('a')
    if (!a || a.target || a.hasAttribute('download')) return
    const url = new URL(a.href, location.href)
    if (url.origin !== location.origin || !(url.pathname === HELP_ROOT || url.pathname.startsWith(`${HELP_ROOT}/`))) return
    if (url.pathname === location.pathname && url.hash) return // same-page anchor: let the browser scroll
    e.preventDefault()
    setSearchOpen(false)
    navigate(url.pathname + url.hash)
  }

  // Scroll to the anchor, or the top, after each navigation.
  useEffect(() => {
    const id = decodeURIComponent(location.hash.slice(1))
    const el = id ? document.getElementById(id) : null
    if (el) el.scrollIntoView()
    else window.scrollTo(0, 0)
  }, [path])

  useEffect(() => {
    document.title = page ? `${page.title} · Llumen Help` : chapter ? `${chapter.title} · Llumen Help` : 'Llumen Help'
  }, [page, chapter])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setSearchOpen(true)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return (
    <div className="hp" onClick={onClick}>
      <header className="hdr wrap">
        <a className="brand" href={helpHref()}>
          <img src={brandImg('mark-glass-sm.png')} alt="" />
          <img className="wm" src={brandImg('wordmark-white.svg')} alt="Llumen" />
          <span className="doc">Help</span>
        </a>
        <nav className="nav micro" aria-label="Chapters">
          {CHAPTERS.map((c) => (
            <a key={c.id} href={helpHref(c.id)} aria-current={current === c.id ? 'page' : undefined}>
              {c.title === 'Findings and Ask Llumen' ? 'Findings' : c.title}
            </a>
          ))}
        </nav>
        <button type="button" className="search-btn" aria-label="Search help" onClick={() => setSearchOpen(true)}>
          <MagnifyingGlass size={18} weight="regular" aria-hidden />
          <span className="lbl">Search help</span>
          <kbd>Ctrl K</kbd>
        </button>
      </header>

      <main>
        {path === '' ? (
          <HomeView />
        ) : page ? (
          <ArticleView key={page.id} page={page} />
        ) : chapter ? (
          <ChapterView chapter={chapter} />
        ) : (
          <NotFoundView path={path} />
        )}
      </main>

      <footer className="wrap">
        <div className="folio micro t3">
          <span>Llumen Help</span>
          <a href={`${import.meta.env.BASE_URL}`}>Back to Llumen</a>
          <a className="sp" href="#top" onClick={(e) => (e.preventDefault(), window.scrollTo({ top: 0, behavior: 'smooth' }))}>
            Back to top ↑
          </a>
        </div>
      </footer>

      {searchOpen ? <SearchDialog onClose={() => setSearchOpen(false)} /> : null}
      {import.meta.env.DEV ? <GridOverlay /> : null}
    </div>
  )
}
