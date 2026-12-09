/** The Briefing's Assets panel: filters, the asset sheet, and the agents and apps sections. */
import { useCallback, useEffect, useRef, useState, type ReactNode, type RefObject } from 'react'
import { createPortal } from 'react-dom'
import { ArrowLeft, ArrowsInSimple, ArrowsOutSimple, CalendarBlank, CaretDown, Check, MapPin, Plus, X } from '@phosphor-icons/react'
import { useRevealScrollbarOnScroll } from '../useRevealScrollbarOnScroll'
import { BriefingAgentGrid } from './BriefingAgents'
import { BriefingAppHighlights, BriefingAppsCarousel } from './BriefingApps'
import { BriefingAssetBoard } from './BriefingAssetBoard'
import { BriefingAssetGrid } from './BriefingAssets'
import { bySpace } from '../demoSpace'
import { MDG } from '../madagascar/mdgLoad'
import home from './LandingHome.module.css'
import styles from './BriefingLanding.module.css'
import { GREETING_NAME, type SummaryPart } from './briefingCopy'

const ASSETS_STATEMENT: SummaryPart[] = bySpace({
  llumen: [
    { text: 'Coastal air quality crossed the sensitive\u2011groups line overnight, ' },
    { text: 'up 18% to 142', highlight: true },
    { text: '.' },
  ],
  dm: [
    { text: 'Odor complaints around Al Barsha’s parks rose ' },
    { text: '14% in 7 days', highlight: true },
    { text: ', and JVC, Arjan and Motor City are outgrowing their facilities and infrastructure.' },
  ],
  madagascar: MDG?.MDG_STATEMENT ?? [],
})

const LLUMEN_DETAIL: SummaryPart[] = [
  { text: 'AQI has stayed above the line since 09:00. Heat-related clinic visits reached ' },
  { text: '1,284 this week', highlight: true },
  { text: ', 22% higher and peaking at 244 on Sunday, while bus delays sit on ' },
  { text: 'Routes 54 and 65', highlight: true },
  {
    text: ' at 18 and 14 minutes late. Non-compliant facilities run 14% over their permit limits, Al Mussafah is now 31% industrial and adults make up 68% of residents. Network pressure in Al Ain holds at ',
  },
  { text: '62% of target', highlight: true },
  { text: ', and station coverage is thinnest in Al Dhafra at 76%.' },
]

const LLUMEN_INSIGHTS: SummaryPart[][] = [
  [
    { text: 'Heat-related clinic visits reached ' },
    { text: '1,284 this week', highlight: true },
    { text: ', 22% higher and peaking at 244 on Sunday.' },
  ],
  [
    { text: 'Bus delays sit on ' },
    { text: 'Routes 54 and 65', highlight: true },
    { text: ' at 18 and 14 minutes late.' },
  ],
  [
    {
      text: 'Non-compliant facilities run 14% over their permit limits, and Al Mussafah is now 31% industrial.',
    },
  ],
  [
    { text: 'Network pressure in Al Ain holds at ' },
    { text: '62% of target', highlight: true },
    { text: ', and station coverage is thinnest in Al Dhafra at 76%.' },
  ],
]

const DM_DETAIL: SummaryPart[] = [
  { text: 'Dubai residents filed ' },
  { text: '1,284 municipal reports today', highlight: true },
  { text: ', 14% above average, and odor is the largest share at 24%. Al Barsha logged ' },
  { text: '20 odor complaints this week', highlight: true },
  {
    text: ' as hydrogen sulphide at tank T-3 climbed to 420 µg/L. In the growth areas, JVC already runs its sewerage at ',
  },
  { text: '94% of capacity', highlight: true },
  { text: ', and JVC, Arjan and Motor City are 32 public sports courts short.' },
]

const DM_INSIGHTS: SummaryPart[][] = [
  [
    { text: 'Dubai residents filed ' },
    { text: '1,284 municipal reports today', highlight: true },
    { text: ', 14% above average; odor is the largest share.' },
  ],
  [
    { text: 'Al Barsha logged ' },
    { text: '20 odor complaints this week', highlight: true },
    { text: ', 118 in 90 days.' },
  ],
  [{ text: 'Hydrogen sulphide at the T-3 tank outlet has nearly quadrupled since May, to 420 µg/L.' }],
  [
    { text: 'JVC runs its sewerage at ' },
    { text: '94% of capacity', highlight: true },
    { text: ', and with Arjan and Motor City is 32 public sports courts short.' },
  ],
]

/** What the assets below say about it. */
const ASSETS_DETAIL: SummaryPart[] = bySpace({ llumen: LLUMEN_DETAIL, dm: DM_DETAIL, madagascar: MDG?.MDG_DETAIL ?? [] })

/** The same read-out as ASSETS_DETAIL, one insight to a bullet, under Command Board's statement. */
const ASSETS_INSIGHTS: SummaryPart[][] = bySpace({
  llumen: LLUMEN_INSIGHTS,
  dm: DM_INSIGHTS,
  madagascar: MDG?.MDG_INSIGHTS ?? [],
})

function SummaryText({ parts }: { parts: SummaryPart[] }) {
  return parts.map((part) =>
    part.highlight ? (
      <span key={part.text} className={home.findingHighlight}>
        {part.text}
      </span>
    ) : (
      part.text
    ),
  )
}

/** Once Assets has played, the charts load centred for this long before the grid moves aside for the summary. */
const ASSETS_SPLIT_MS = 1700

const ASSET_LOCATIONS: readonly string[] = bySpace({
  llumen: ['Abu Dhabi Emirate', 'Abu Dhabi City', 'Al Ain', 'Al Dhafra'],
  dm: ['Dubai', 'Al Barsha', 'Jumeirah Village Circle', 'Business Bay'],
  madagascar: MDG?.MDG_LOCATIONS ?? [],
})

const ASSET_PERIODS = ['Today', 'Last 7 days', 'Last 30 days', 'This year'] as const

/**
 * A dropdown's open state: a press outside `wrapRef` (and `menuRef`, for a menu portalled out of it)
 * closes it, and so does Escape, which it takes before the modal's own Escape can close the modal too.
 */
function useDropdown() {
  const [open, setOpen] = useState(false)
  const wrapRef = useRef<HTMLDivElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const onPointer = (event: PointerEvent) => {
      const target = event.target as Node
      if (wrapRef.current?.contains(target) || menuRef.current?.contains(target)) return
      setOpen(false)
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      event.preventDefault()
      setOpen(false)
    }
    document.addEventListener('pointerdown', onPointer)
    window.addEventListener('keydown', onKey, true)
    return () => {
      document.removeEventListener('pointerdown', onPointer)
      window.removeEventListener('keydown', onKey, true)
    }
  }, [open])

  return { open, setOpen, wrapRef, menuRef }
}

function FilterSelect<T extends string>({
  label,
  icon,
  options,
  value,
  onChange,
}: {
  label: string
  icon: ReactNode
  options: readonly T[]
  value: T
  onChange: (value: T) => void
}) {
  const { open, setOpen, wrapRef } = useDropdown()

  return (
    <div className={styles.filterWrap} ref={wrapRef}>
      <button
        type="button"
        className={styles.filterPill}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`${label}: ${value}`}
        onClick={() => setOpen((next) => !next)}
      >
        {icon}
        <span>{value}</span>
        <CaretDown size={14} weight="bold" aria-hidden />
      </button>
      {open ? (
        <div className={styles.filterMenu} role="menu" aria-label={label}>
          {options.map((option) => {
            const selected = option === value
            return (
              <button
                key={option}
                type="button"
                role="menuitemradio"
                aria-checked={selected}
                className={`${styles.filterMenuItem}${selected ? ` ${styles.filterMenuItemActive}` : ''}`}
                onClick={() => {
                  onChange(option)
                  setOpen(false)
                }}
              >
                {option}
                {selected ? <Check size={16} weight="bold" aria-hidden /> : null}
              </button>
            )
          })}
        </div>
      ) : null}
    </div>
  )
}

/** Global filters for the Assets section: location and time. */
function AssetsFilters() {
  const [location, setLocation] = useState(ASSET_LOCATIONS[0])
  const [period, setPeriod] = useState<(typeof ASSET_PERIODS)[number]>('Last 7 days')
  return (
    <div className={styles.assetsFilters} role="group" aria-label="Filters">
      <FilterSelect
        label="Location"
        icon={<MapPin size={18} weight="regular" aria-hidden />}
        options={ASSET_LOCATIONS}
        value={location}
        onChange={setLocation}
      />
      <FilterSelect
        label="Time"
        icon={<CalendarBlank size={18} weight="regular" aria-hidden />}
        options={ASSET_PERIODS}
        value={period}
        onChange={setPeriod}
      />
    </div>
  )
}

/**
 * The grid peeks and plays its charts centred, then moves into the right two thirds while a
 * one-paragraph summary appears in the left third. The grid scrolls on its own.
 */
export function AssetsSheet({ open, play, onOpen }: { open: boolean; play: boolean; onOpen: () => void }) {
  const revealScrollbar = useRevealScrollbarOnScroll()
  const scrollRef = useRef<HTMLDivElement | null>(null)
  const [split, setSplit] = useState(false)
  const setScroll = useCallback(
    (el: HTMLDivElement | null) => {
      scrollRef.current = el
      revealScrollbar(el)
    },
    [revealScrollbar],
  )
  useEffect(() => {
    if (!open && scrollRef.current) scrollRef.current.scrollTop = 0
  }, [open])
  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const timer = window.setTimeout(() => setSplit(play), play && !reduce ? ASSETS_SPLIT_MS : 0)
    return () => window.clearTimeout(timer)
  }, [play])
  return (
    <section
      className={`${styles.assets}${open ? ` ${styles.assetsOpen}` : ''}`}
      aria-labelledby="briefing-assets"
      data-split={split}
      onClickCapture={(event) => {
        if (open) return
        event.preventDefault()
        event.stopPropagation()
        onOpen()
      }}
    >
      <div className={styles.assetsIntro} aria-hidden={!split}>
        <h2 id="briefing-assets" className={`${styles.eyebrow} ${styles.assetsIntroTitle}`}>
          Assets
        </h2>
        <AssetsFilters />
        <p className={styles.assetsSummary}>
          <SummaryText parts={ASSETS_STATEMENT} />
        </p>
        <p className={styles.assetsDetail}>
          <SummaryText parts={ASSETS_DETAIL} />
        </p>
      </div>
      <div ref={setScroll} className={styles.assetsScroll}>
        <BriefingAssetGrid play={play} />
      </div>
    </section>
  )
}

export function AgentsSection({ sectionRef }: { sectionRef: RefObject<HTMLElement | null> }) {
  return (
    <section ref={sectionRef} className={styles.agents} aria-labelledby="briefing-agents">
      <header className={styles.sectionHead}>
        <h2 id="briefing-agents" className={styles.eyebrow}>
          Agents
        </h2>
        <p className={styles.sectionLead}>Workflows that watch your data and report back</p>
      </header>
      <BriefingAgentGrid />
    </section>
  )
}

export function AppsSection({ sectionRef }: { sectionRef?: RefObject<HTMLElement | null> }) {
  return (
    <section ref={sectionRef} className={`${styles.agents} ${styles.apps}`} aria-labelledby="briefing-apps">
      <header className={styles.sectionHead}>
        <h2 id="briefing-apps" className={styles.eyebrow}>
          Apps
        </h2>
        <p className={styles.sectionLead}>Dashboards and slides built from your data</p>
      </header>
      <BriefingAppsCarousel />
    </section>
  )
}

/**
 * Command Board's Add menu, over the grid's right edge: pin an asset or an app link to the board. The menu
 * portals to the body: inside the modal, under its backdrop filter, its own frost would not render.
 */
function BoardAddMenu({ onAddAsset }: { onAddAsset: () => void }) {
  const { open, setOpen, wrapRef, menuRef } = useDropdown()
  const [anchor, setAnchor] = useState({ top: 0, right: 0 })

  useEffect(() => {
    if (!open) return
    const close = () => setOpen(false)
    window.addEventListener('resize', close)
    return () => window.removeEventListener('resize', close)
  }, [open, setOpen])

  const toggle = () => {
    const box = wrapRef.current?.getBoundingClientRect()
    if (box) setAnchor({ top: box.bottom + 8, right: window.innerWidth - box.right })
    setOpen((next) => !next)
  }

  return (
    <div className={styles.filterWrap} ref={wrapRef}>
      <button type="button" className={styles.filterPill} aria-haspopup="menu" aria-expanded={open} onClick={toggle}>
        <Plus size={18} weight="regular" aria-hidden />
        <span>Add</span>
        <CaretDown size={14} weight="bold" aria-hidden />
      </button>
      {open
        ? createPortal(
            <div
              ref={menuRef}
              className={`${styles.filterMenu} ${styles.addMenu}`}
              style={anchor}
              role="menu"
              aria-label="Add to Command Board"
            >
              <button
                type="button"
                role="menuitem"
                className={styles.filterMenuItem}
                onClick={() => {
                  setOpen(false)
                  onAddAsset()
                }}
              >
                Asset
              </button>
              <button type="button" role="menuitem" className={styles.filterMenuItem} onClick={() => setOpen(false)}>
                App Link
              </button>
            </div>,
            document.body,
          )
        : null}
    </div>
  )
}

/**
 * Findings style 6's second page, pushed in from the right: the Assets summary on the left and the
 * Assets grid, dashboard apps included, filling the rest. The grid scrolls on its own. Style 8's modal
 * (`tools`) has Add and close over the grid instead of a back button.
 */
export function AssetsAppsView({
  shown,
  landed,
  viewRef,
  gridRef,
  order,
  columns,
  roomy,
  edge,
  onReorder,
  onBack,
  onOpenApp,
  tools,
}: {
  shown: boolean
  /** The edge peek has docked: the grid itself shows in its place. */
  landed: boolean
  viewRef: RefObject<HTMLElement | null>
  gridRef: RefObject<HTMLDivElement | null>
  order: readonly string[]
  columns: number | undefined
  roomy: boolean
  /** The edge peek's room: the cards it brings in land, and the rest fade in once it docks. */
  edge: { room: number; min: number; partial?: number }
  onReorder: (order: string[]) => void
  onBack: () => void
  /** An app's View button: leaves the board for the app's story. */
  onOpenApp: (storyId: string) => void
  /** Findings style 8's modal. */
  tools?: { onAddAssets: () => void }
}) {
  const revealScrollbar = useRevealScrollbarOnScroll()
  const revealIntroScrollbar = useRevealScrollbarOnScroll()
  const setGrid = useCallback(
    (el: HTMLDivElement | null) => {
      gridRef.current = el
      revealScrollbar(el)
    },
    [gridRef, revealScrollbar],
  )
  return (
    <section
      ref={viewRef}
      className={styles.sideView}
      data-shown={shown}
      data-landed={shown && landed}
      inert={!shown}
      role={tools ? 'dialog' : undefined}
      aria-modal={tools ? true : undefined}
      aria-label="Assets and Apps"
    >
      <div className={styles.sideIntro}>
        <div className={styles.sideHead}>
          {tools ? null : (
            <button type="button" className={styles.sideBack} onClick={onBack} aria-label="Back to Findings">
              <ArrowLeft size={18} weight="regular" aria-hidden />
            </button>
          )}
          <h2 className={styles.sideTitle}>Command Board</h2>
        </div>
        <AssetsFilters />
        <div ref={revealIntroScrollbar} className={styles.sideScroll}>
          <p className={styles.sideGreeting}>Good morning, {GREETING_NAME}</p>
          <p className={styles.assetsSummary}>
            <SummaryText parts={ASSETS_STATEMENT} />
          </p>
          <h3 className={`${styles.eyebrow} ${styles.sideMoreTitle}`}>More insights</h3>
          <ul className={styles.sideInsights}>
            {ASSETS_INSIGHTS.map((parts) => (
              <li key={parts[0].text}>
                <SummaryText parts={parts} />
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className={styles.sideBoard}>
        {tools ? (
          <div className={styles.sideTools}>
            <BoardAddMenu onAddAsset={tools.onAddAssets} />
            <button type="button" className={styles.sideBack} onClick={onBack} aria-label="Close Command Board">
              <X size={18} weight="regular" aria-hidden />
            </button>
          </div>
        ) : null}
        <div ref={setGrid} className={styles.sideGrid}>
          <BriefingAssetBoard
            order={order}
            columns={columns}
            roomy={roomy}
            edge={edge}
            onReorder={onReorder}
            onOpenApp={onOpenApp}
          />
        </div>
      </div>
    </section>
  )
}

/**
 * Findings style 7: Assets in two columns down the right of the page, beside the findings. Expanding it
 * covers the page: the summary joins on the left and the app insights on the right, aligned with the
 * grid, which keeps its two columns.
 */
export function AssetsPanel({ open, onToggle }: { open: boolean; onToggle: () => void }) {
  const revealScrollbar = useRevealScrollbarOnScroll()
  const [play, setPlay] = useState(false)
  useEffect(() => {
    const frame = window.requestAnimationFrame(() => setPlay(true))
    return () => window.cancelAnimationFrame(frame)
  }, [])
  return (
    <aside className={styles.panel} data-open={open} aria-labelledby="briefing-panel-assets">
      <header className={styles.panelHead}>
        <h2 id="briefing-panel-assets" className={styles.eyebrow}>
          Assets
        </h2>
        <button
          type="button"
          className={styles.panelToggle}
          aria-expanded={open}
          aria-label={open ? 'Collapse Assets' : 'Expand Assets and Apps'}
          onClick={onToggle}
        >
          {open ? (
            <ArrowsInSimple size={18} weight="regular" aria-hidden />
          ) : (
            <ArrowsOutSimple size={18} weight="regular" aria-hidden />
          )}
          {open ? 'Collapse' : 'Expand'}
        </button>
      </header>
      <div className={styles.panelBody}>
        <div className={styles.panelInsight} inert={!open}>
          <AssetsFilters />
          <p className={styles.assetsSummary}>
            <SummaryText parts={ASSETS_STATEMENT} />
          </p>
          <p className={styles.assetsDetail}>
            <SummaryText parts={ASSETS_DETAIL} />
          </p>
        </div>
        <div ref={revealScrollbar} className={styles.panelGrid}>
          <BriefingAssetGrid play={play} />
        </div>
        <div className={styles.panelApps} inert={!open}>
          <BriefingAppHighlights />
        </div>
      </div>
    </aside>
  )
}
