import { Fragment, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import {
  AppWindow,
  ArrowRight,
  BookOpen,
  ChatCircleText,
  Compass,
  Eye,
  GraduationCap,
  Kanban,
  Lightbulb,
  ListChecks,
  MagnifyingGlass,
  MapTrifold,
  ShareNetwork,
  SignIn,
  Sparkle,
  SquaresFour,
  UserCircle,
  type Icon,
} from '@phosphor-icons/react'
import { CHAPTERS, type Chapter } from './chapters'
import { TYPE_LABEL, chapterPages, getPage, neighbours, type Page, type PageType } from './content'
import { renderPage, type Part } from './render'
import { assetHref, brandImg, helpHref } from './routes'
import { Diagram } from './Diagram'
import { Shot } from './Shot'
import { Walkthrough } from './Walkthrough'
import { SearchResults } from './search'

const TYPE_ICON: Record<PageType, Icon> = {
  task: ListChecks,
  concept: Lightbulb,
  tutorial: GraduationCap,
  reference: BookOpen,
}

const Arrow = ({ className = 'ar' }: { className?: string }) => <ArrowRight className={`ic ${className}`} weight="regular" aria-hidden />

/* ───────────── Home (direction B) ───────────── */

type DoorLink = { icon: Icon; label: string; to: string }
const DOORS: { role: string; icon: Icon; title: string; mesh: string; links: DoorLink[] }[] = [
  {
    role: 'Everyone',
    icon: UserCircle,
    title: 'Get started',
    mesh: 'mesh-01-dusk.jpg',
    links: [
      { icon: SignIn, label: 'Log in to Llumen', to: 'getting-started/logging-in' },
      { icon: Compass, label: 'Find your way around', to: 'getting-started/navigating-the-platform' },
      { icon: UserCircle, label: 'Manage your profile', to: 'getting-started/managing-your-profile' },
    ],
  },
  {
    role: 'Viewers',
    icon: Eye,
    title: 'Findings and Ask Llumen',
    mesh: 'mesh-04-tide.jpg',
    links: [
      { icon: Sparkle, label: 'Read a finding', to: 'findings/findings-and-my-board' },
      { icon: Kanban, label: 'Use the Command Board', to: 'findings/findings-and-my-board#command-board' },
      { icon: ChatCircleText, label: 'Ask Llumen a question', to: 'findings/ask-llumen' },
    ],
  },
  {
    role: 'Authors',
    icon: SquaresFour,
    title: 'Studio',
    mesh: 'mesh-03-ember.jpg',
    links: [
      { icon: AppWindow, label: 'Build an app', to: 'studio/apps' },
      { icon: MapTrifold, label: 'Add a map to a page', to: 'studio/map-and-background' },
      { icon: ShareNetwork, label: 'Share or present an app', to: 'studio/sharing-an-app' },
    ],
  },
]

const POPULAR = ['studio/sharing-an-app', 'studio/apps', 'findings/ask-llumen', 'getting-started/logging-in']
const TRY: [string, string][] = [
  ['Share an app', 'studio/sharing-an-app'],
  ['Build an app', 'studio/apps'],
  ['Log in', 'getting-started/logging-in'],
  ['Add a filter', 'studio/filters-in-apps'],
]

export function HomeView() {
  const [q, setQ] = useState('')
  return (
    <>
      <section className="hero" style={{ backgroundImage: `url(${brandImg('mesh-02-halo.jpg')})` }}>
        <div className="wrap in">
          <h1>Llumen Help</h1>
          <div className="hero-search">
            <form className="ask" role="search" onSubmit={(e) => e.preventDefault()}>
              <MagnifyingGlass className="ic" weight="regular" aria-hidden />
              <input value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search help" placeholder="Search help articles" />
              <kbd>Ctrl K</kbd>
            </form>
            <SearchResults q={q} />
          </div>
          <div className="try">
            <span className="micro t3">Popular</span>
            {TRY.map(([label, to]) => (
              <a key={to} href={helpHref(to)}>
                {label}
              </a>
            ))}
          </div>
        </div>
      </section>

      <div className="wrap body">
        <div className="content full">
          <section className="sec" style={{ paddingTop: 56 }}>
            <div className="sec-h">
              <h2>Browse by role</h2>
            </div>
            <div className="doors">
              {DOORS.map((d) => (
                <div className="door" key={d.role}>
                  <div className="top" style={{ ['--bg' as string]: `url(${brandImg(d.mesh)})` }}>
                    <span className="role micro">
                      <d.icon className="ic" weight="regular" aria-hidden />
                      {d.role}
                    </span>
                    <h3>{d.title}</h3>
                  </div>
                  <ul>
                    {d.links.map((l) => (
                      <li key={l.to}>
                        <a href={helpHref(l.to)}>
                          <l.icon className="ic" weight="regular" aria-hidden />
                          <span>{l.label}</span>
                          <Arrow />
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>

          <section className="sec" style={{ paddingTop: 72 }}>
            <div className="sec-h">
              <h2>Popular articles</h2>
            </div>
            <ol className="pop">
              {POPULAR.map(getPage)
                .filter((p): p is Page => !!p)
                .map((p) => {
                  const TypeIcon = TYPE_ICON[p.type]
                  return (
                    <li key={p.id}>
                      <a href={helpHref(p.id)}>
                        <span className="k micro">
                          <TypeIcon className="ic" weight="regular" aria-hidden />
                          {TYPE_LABEL[p.type]}
                        </span>
                        <span className="tt">{p.title}</span>
                        <span className="d">{p.summary}</span>
                        <Arrow />
                      </a>
                    </li>
                  )
                })}
            </ol>
          </section>

          <section className="sec" style={{ paddingTop: 72 }}>
            <div className="sec-h">
              <h2>All chapters</h2>
            </div>
            <div className="chs">
              {CHAPTERS.map((c) => (
                <a className="ch" key={c.id} href={helpHref(c.id)}>
                  <div className="th" style={{ backgroundImage: `url(${brandImg(c.mesh)})` }}>
                    <img src={assetHref(c.thumb)} alt="" />
                  </div>
                  <div className="row">
                    <h3>{c.title}</h3>
                    <span className="n">{chapterPages(c).length} pages</span>
                  </div>
                  <p>{c.description}</p>
                </a>
              ))}
            </div>
          </section>
        </div>
      </div>
    </>
  )
}

/* ───────────── Chapter ───────────── */

export function ChapterView({ chapter }: { chapter: Chapter }) {
  const pages = chapterPages(chapter)
  return (
    <>
      <section className="ahead" style={{ backgroundImage: `url(${brandImg(chapter.mesh)})` }}>
        <div className="wrap in">
          <p className="micro crumb">
            <a href={helpHref()}>Help</a> <span className="t3">/</span> <span className="t3">Chapter {chapter.n}</span>
          </p>
          <h1>{chapter.title}</h1>
          <p className="lead">{chapter.description}</p>
          <dl className="facts">
            <div>
              <dt className="micro">For</dt>
              <dd>{chapter.who}</dd>
            </div>
            <div>
              <dt className="micro">Pages</dt>
              <dd>{pages.length}</dd>
            </div>
          </dl>
        </div>
      </section>
      <div className="wrap body">
        <div className="content">
          <section className="sec" style={{ paddingTop: 56 }}>
            <ol className="ledger">
              {pages.map((p, k) => (
                <li key={p.id}>
                  <a href={helpHref(p.id)}>
                    <span className="c">{String(k + 1).padStart(2, '0')}</span>
                    <span className="hd">
                      <span className="tt">{p.title}</span>
                      <span className="meta micro">{TYPE_LABEL[p.type]}</span>
                    </span>
                    <span className="d">{p.summary}</span>
                    <span className="ar">→</span>
                  </a>
                </li>
              ))}
            </ol>
          </section>
        </div>
      </div>
    </>
  )
}

/* ───────────── Article ───────────── */

function Parts({ parts }: { parts: Part[] }) {
  return (
    <>
      {parts.map((part, k) =>
        part.kind === 'html' ? (
          <div key={k} className="prose" dangerouslySetInnerHTML={{ __html: part.html }} />
        ) : part.kind === 'shot' ? (
          <Shot key={k} data={part.data} />
        ) : part.kind === 'diagram' ? (
          <Diagram key={k} name={part.name} />
        ) : (
          <Walkthrough key={k} data={part.data} />
        ),
      )}
    </>
  )
}

function useActiveSection(ids: string[]) {
  const [active, setActive] = useState(ids[0] ?? '')
  useEffect(() => {
    if (!ids.length) return
    const onScroll = () => {
      // The last section whose top has passed a line a third of the way down the viewport.
      const line = window.innerHeight / 3
      let cur = ids[0]
      for (const id of ids) {
        const el = document.getElementById(id)
        if (el && el.getBoundingClientRect().top <= line) cur = id
      }
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) cur = ids[ids.length - 1]
      setActive(cur)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [ids])
  return active
}

function Rail({ items, active }: { items: { id: string; title: string; subs: { id: string; title: string }[] }[]; active: string }) {
  const ref = useRef<HTMLOListElement>(null)
  // On narrow screens the rail is one scrolling row: keep the active entry in view.
  useEffect(() => {
    const ol = ref.current
    const a = ol?.querySelector<HTMLElement>('a.on')
    if (!ol || !a || ol.scrollWidth <= ol.clientWidth) return
    ol.scrollTo({ left: a.offsetLeft - 24, behavior: 'smooth' })
  }, [active])
  if (!items.length) return null
  return (
    <nav className="rail micro" aria-label="On this page">
      <p className="rail-h t3">On this page</p>
      <ol ref={ref}>
        {items.map((s) => (
          <li key={s.id}>
            <a className={s.id === active ? 'on' : undefined} href={`#${s.id}`}>
              {s.title}
            </a>
            {s.id === active && s.subs.length ? (
              <div className="sub">
                {s.subs.map((h) => (
                  <a key={h.id} href={`#${h.id}`}>
                    {h.title}
                  </a>
                ))}
              </div>
            ) : null}
          </li>
        ))}
      </ol>
    </nav>
  )
}

function Feedback() {
  const [sent, setSent] = useState(false)
  return (
    <div className="fb">
      {sent ? (
        <span className="thx">Thanks for the feedback.</span>
      ) : (
        <>
          <span className="t2">Was this page helpful?</span>
          <button type="button" onClick={() => setSent(true)}>
            Yes
          </button>
          <button type="button" onClick={() => setSent(true)}>
            No
          </button>
        </>
      )}
    </div>
  )
}

export function ArticleView({ page }: { page: Page }) {
  const r = useMemo(() => renderPage(page.body), [page])
  const related = page.related.map((id) => getPage(id.replace(/^\/?(help\/)?/, ''))).filter((p): p is Page => !!p)
  const { prev, next } = neighbours(page.id)
  const items = useMemo(
    () => [...r.sections, ...(related.length ? [{ id: 'related', title: 'Related', subs: [] }] : [])],
    [r, related.length],
  )
  const ids = useMemo(() => items.map((s) => s.id), [items])
  const active = useActiveSection(ids)
  const content = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (import.meta.env.DEV && r.brokenLinks.length) console.warn(`[help] ${page.id}: unresolved links`, r.brokenLinks)
  }, [r, page.id])

  // A screenshot that fails to load is marked, so it shows up in review instead of collapsing.
  useEffect(() => {
    const el = content.current
    if (!el) return
    const onError = (e: Event) => {
      const img = e.target
      if (!(img instanceof HTMLImageElement)) return
      const fig = img.closest('figure')
      if (fig && !fig.classList.contains('missing')) {
        fig.classList.add('missing')
        img.closest('.frame, .scr')?.setAttribute('data-src', img.getAttribute('src') ?? '')
      }
      if (import.meta.env.DEV) console.warn(`[help] ${page.id}: missing image`, img.src)
    }
    el.addEventListener('error', onError, true)
    return () => el.removeEventListener('error', onError, true)
  }, [page.id])

  const facts: [string, ReactNode][] = []
  if (page.for) facts.push(['For', page.for])
  if (page.where) facts.push(['Where', <Code text={page.where} />])
  if (page.skipIf) facts.push(['Skip this page if', page.skipIf])

  return (
    <>
      <section className="ahead" style={{ backgroundImage: `url(${brandImg(page.chapter.mesh)})` }}>
        <div className="wrap in">
          <p className="micro crumb">
            <a href={helpHref()}>Help</a> <span className="t3">/</span> <a href={helpHref(page.chapter.id)}>{page.chapter.title}</a>
          </p>
          <h1>{page.title}</h1>
          {page.summary ? <p className="lead">{page.summary}</p> : null}
          {facts.length ? (
            <dl className="facts">
              {facts.map(([k, v]) => (
                <div key={k}>
                  <dt className="micro">{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
          ) : null}
        </div>
      </section>

      <div className={`wrap body${items.length ? '' : ' no-rail'}`}>
        <Rail items={items} active={active} />
        <div
          className="content"
          ref={content}
          style={{ ['--plate' as string]: `url(${brandImg(page.chapter.mesh)})` }}
        >
          {r.intro.length ? (
            <section className="sec intro">
              <Parts parts={r.intro} />
            </section>
          ) : null}
          {r.sections.map((s) => (
            <section className="sec" id={s.id} key={s.id}>
              <h2>{s.title}</h2>
              <Parts parts={s.parts} />
            </section>
          ))}
          <section className="sec" id={related.length ? 'related' : undefined}>
            {related.length ? (
              <>
                <h2>Related</h2>
                <ol className="ledger" style={{ marginTop: 20 }}>
                  {related.map((p) => (
                    <li key={p.id}>
                      <a href={helpHref(p.id)}>
                        <span className="c">{TYPE_LABEL[p.type]}</span>
                        <span className="tt">{p.title}</span>
                        <span className="d">{p.summary}</span>
                        <span className="ar">→</span>
                      </a>
                    </li>
                  ))}
                </ol>
              </>
            ) : null}
            <Feedback />
            {next ? (
              <a className="pg" href={helpHref(next.id)}>
                <span className="micro t3">Next{next.chapter.id !== page.chapter.id ? ` · ${next.chapter.title}` : ''}</span>
                <span className="tt">{next.title} →</span>
              </a>
            ) : null}
            {prev ? (
              <a className="prev micro" href={helpHref(prev.id)}>
                ← Previous: {prev.title}
              </a>
            ) : null}
          </section>
        </div>
      </div>
    </>
  )
}

/** `where` values: paths and menu trails. A value starting with / reads as a path. */
function Code({ text }: { text: string }) {
  const parts = text.split(/(`[^`]+`)/g)
  return (
    <>
      {parts.map((s, k) =>
        s.startsWith('`') ? <code key={k}>{s.slice(1, -1)}</code> : <Fragment key={k}>{s}</Fragment>,
      )}
    </>
  )
}

export function NotFoundView({ path }: { path: string }) {
  return (
    <section className="ahead" style={{ backgroundImage: `url(${brandImg('mesh-02-halo.jpg')})` }}>
      <div className="wrap in" style={{ minHeight: '50svh' }}>
        <p className="micro crumb">
          <a href={helpHref()}>Help</a>
        </p>
        <h1>Not in the new help yet</h1>
        <p className="lead">
          <code>{path}</code> is not one of the pages built so far. Go to the <a href={helpHref()}>help home</a> to see the chapters.
        </p>
      </div>
    </section>
  )
}
