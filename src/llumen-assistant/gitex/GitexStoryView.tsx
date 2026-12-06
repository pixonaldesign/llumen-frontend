/**
 * The GITEX story over Dubai Municipality's basemap, built from the landing story's own parts: its header,
 * page pills, filters, insight cards with their hover actions, Map Data, edit mode and modals. Its filters
 * (community type, building status, land category, location) hold across pages and drive the cards, the
 * map and the Map Data legends together. The Grid layout lays the cards out as a dashboard around the
 * map, which keeps a cell of its own in the middle.
 */
import {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from 'react'
import { createPortal } from 'react-dom'
import {
  ArrowLeft,
  ArrowRight,
  ArrowsClockwise,
  CalendarBlank,
  CaretDown,
  ChatCircleText,
  Check,
  Copy,
  DotsSixVertical,
  DotsThree,
  DotsThreeVertical,
  Export,
  Eye,
  EyeSlash,
  GearSix,
  GridFour,
  Info,
  Layout,
  List,
  MagnifyingGlass,
  MapPin,
  MapTrifold,
  Pause,
  PencilSimple,
  Play,
  Plus,
  Pulse,
  Sidebar,
  SquaresFour,
  Toolbox,
  Trash,
  X,
} from '@phosphor-icons/react'
import { llumenAssets } from '../assets'
import { ShareModal } from '../ShareModal'
import type { WorkflowProposal } from '../assistantReplyTypes'
import { MapControls } from '../InteractiveMap'
import { useAnchoredTooltip } from '../landing/useAnchoredTooltip'
import { StoryBackgroundLayer } from '../story/StoryBackgroundLayer'
import { BackgroundSettings } from '../story/StoryBackgroundSettings'
import { formatCount } from '../story/StoryCharts'
import {
  StoryEditPanel,
  type StoryEditChart,
  type StoryEditSection,
  type StoryPresentationSettings,
} from '../story/StoryEditPanel'
import { StoryLayerConfigModal } from '../story/StoryLayerConfigModal'
import type { StoryMapView } from '../story/StoryMap'
import { StoryMonitorModal } from '../story/StoryMonitorModal'
import { StorySummaryConfigModal } from '../story/StorySummaryConfigModal'
import { StorySummaryText } from '../story/StorySummaryText'
import { BASEMAP_DIMENSIONS, type BackgroundBasemap, type StoryBackground } from '../story/storyBackground'
import type { ChatComponent } from '../story/storyChartPeriod'
import type { StoryFilter, StorySlide } from '../story/storyDemoData'
import { defaultMonitorConfig, monitorPrompt, monitorWorkflowProposal, type MonitorConfig } from '../story/storyMonitor'
import { SUMMARY_REGENERATE_MS, defaultSummaryConfig, type SummaryConfig } from '../story/storySummary'
import editStyles from '../story/StoryEditPanel.module.css'
import styles from '../story/StoryView.module.css'
import { EstateCardBody } from '../realEstate/EstateCharts'
import { EstateLegendGlyph } from '../realEstate/EstateLegendGlyph'
import { cardClass, cardFootprint } from '../realEstate/estateCardLayout'
import type { EstateCard, MapDataLayer } from '../realEstate/estateTypes'
import cardCss from '../realEstate/EstateCards.module.css'
import estateCss from '../realEstate/EstateStory.module.css'
import { GitexMap, type GitexMapHandle } from './GitexMap'
import { GITEX_MAP_STYLE } from './gitexMapLayers'
import { COMMUNITIES } from './gitexCommunities'
import {
  ASSET_CATEGORIES,
  BUILDING_STATUSES,
  COMMUNITY_BY_ID,
  COMMUNITY_TYPES,
  DEFAULT_FILTERS,
  LAND_CATEGORIES,
  MAINTENANCE_STATUSES,
  type GitexFilters,
} from './gitexStats'
import { PRICE_YEARS } from './gitexPrices'
import { GITEX_STORY, LAYER_GROUP, communityDeepDive, communityDetails, type GitexPage, type GitexPickerId } from './gitexStory'
import {
  DEFAULT_SIDEBAR_COLUMNS,
  GRID_CELL_GAP,
  GRID_INSET_X,
  SIDEBAR_CELL,
  SIDEBAR_COLUMN_OPTIONS,
  sidebarMapPadding,
  type SidebarColumns,
} from './gitexStoryLayout'
import { MapClip, type ClipRect } from './MapClip'
import { packGrid, type GridItem } from './gridPack'
import css from './GitexStory.module.css'

type Props = {
  onBack: (from?: StoryMapView) => void
  onAsk?: (context: { storyId: string; title: string; pageTitle: string; sourceRect: DOMRect }) => void
  agentOpen?: boolean
  onCloseAsk?: () => void
  /** Shows "Add to chat" in a hovered card's toolbar; `sourceRect` is the clicked button. */
  onAddToChat?: (component: ChatComponent, sourceRect: DOMRect) => void
  /** A card's "Monitor this" form was confirmed; `prompt` is the request the workflow answers. */
  onMonitorConfirm?: (proposal: WorkflowProposal, prompt: string) => void
  entrance?: 'wait' | 'play' | 'leave' | 'gone'
  mapHidden?: boolean
  onMapReady?: (stage: 'loaded' | 'painted') => void
  onSlideIndexChange?: (index: number) => void
}

type ViewLayout = 'sidebar' | 'grid'

const VIEW_LAYOUTS: { id: ViewLayout; label: string; icon: typeof Sidebar }[] = [
  { id: 'sidebar', label: 'Sidebar', icon: Sidebar },
  { id: 'grid', label: 'Grid', icon: GridFour },
]

/** The Assets picker's categories for each chart kind. */
const CHART_CATEGORY: Record<EstateCard['kind'], string> = {
  summary: 'Trends',
  section: 'Distribution',
  note: 'Distribution',
  specs: 'Distribution',
  line: 'Trends',
  progress: 'Comparison',
  vbars: 'Comparison',
  hbars: 'Comparison',
  grouped: 'Comparison',
  stacked: 'Comparison',
  kpis: 'Distribution',
  cell: 'Distribution',
  split: 'Distribution',
  donut: 'Distribution',
  table: 'Distribution',
  intervention: 'Comparison',
  scenario: 'Comparison',
}
const CHAPTER = 'gitex'
const PICKER_NAME: Record<GitexPickerId, string> = {
  types: 'Community Type',
  statuses: 'Status',
  categories: 'Category',
  location: 'Location',
  assetCategories: 'Asset Category',
  maintenance: 'Maintenance Status',
  year: 'Calendar',
}
const GRID_COLUMN_OPTIONS = [4, 6, 8, 12] as const
type GridColumns = (typeof GRID_COLUMN_OPTIONS)[number]
const DEFAULT_GRID_COLUMNS: GridColumns = 8
const GRID_INSET_TOP = 20
/** Room under the grid for the toolbar; keep in step with `.insightLayoutGrid`'s bottom padding. */
const GRID_INSET_BOTTOM = 128
const EMPTY_GRID_ROWS = 3
const MENU_WIDTH = 200
const LOCATION_MENU_WIDTH = 320
const CARD_MENU_HEIGHT = 92
const SMALL_MENU_HEIGHT = 88
/** Matches `.infoPopover`'s width. */
const INFO_POPOVER_W = 340
const MAP_CELL_INSET = 24
/** `.floatingSummary`'s vertical padding. */
const SUMMARY_PAD_Y = 8

/** Width of a card's hover toolbar with `buttons` icons; the summary pill slides left by it. */
const cardActionsWidth = (buttons: number) => buttons * 26 + (buttons - 1) * 2 + 6

function toSlide(page: GitexPage): StorySlide {
  return {
    id: page.id,
    chapterId: CHAPTER,
    title: page.title,
    finding: page.finding,
    body: '',
    layout: 'sidebar',
    focusLayout: false,
    sidebarWidth: 'large',
    aqi: 0,
    aqiLabel: '',
    pollutants: [],
  }
}

const toFilters = (page: GitexPage): StoryFilter[] => page.pickers.map((id) => ({ id, label: PICKER_NAME[id] }))

const isPicker = (id: string): id is GitexPickerId => id in PICKER_NAME

function makePresentationSettings(): StoryPresentationSettings {
  return { darkLogoName: '', lightLogoName: '', textDirection: 'ltr', autoplay: false, multiSlide: true, pagesMode: true }
}

/** A picker's pill: what it has picked, or its name while it keeps everything. */
function pickerLabel(id: GitexPickerId, filters: GitexFilters) {
  const many = (labels: string[], noun: string) =>
    labels.length === 0 ? PICKER_NAME[id] : labels.length === 1 ? labels[0] : labels.length === 2 ? labels.join(', ') : `${labels.length} ${noun}`
  if (id === 'types') return many([...filters.types], 'Types')
  if (id === 'statuses')
    return many(BUILDING_STATUSES.filter((status) => filters.statuses.includes(status.id)).map((status) => status.label), 'Statuses')
  if (id === 'categories')
    return many(LAND_CATEGORIES.filter((category) => filters.categories.includes(category.id)).map((category) => category.label), 'Categories')
  if (id === 'assetCategories')
    return `${PICKER_NAME[id]}: ${filters.assetCategories.length ? `${filters.assetCategories.length} selected` : 'All'}`
  if (id === 'maintenance')
    return many(MAINTENANCE_STATUSES.filter((status) => filters.maintenance.includes(status.id)).map((status) => status.label), 'Statuses')
  if (id === 'year') return filters.year === null ? PICKER_NAME[id] : String(filters.year)
  return filters.community === null ? 'Dubai' : (COMMUNITY_BY_ID.get(filters.community)?.name ?? 'Dubai')
}

/** The Calendar pick as a page can answer it: a year outside its own data reads as all of them. */
function yearFor(page: GitexPage, year: number | null) {
  return year === null || (page.years ?? PRICE_YEARS).includes(year) ? year : null
}

/** The box around some communities: west, south, east, north. */
function boundsOf(ids: readonly number[]): [number, number, number, number] | null {
  const boxes = ids.flatMap((id) => {
    const bounds = COMMUNITY_BY_ID.get(id)?.bounds
    return bounds ? [bounds] : []
  })
  if (!boxes.length) return null
  return [
    Math.min(...boxes.map((box) => box[0])),
    Math.min(...boxes.map((box) => box[1])),
    Math.max(...boxes.map((box) => box[2])),
    Math.max(...boxes.map((box) => box[3])),
  ]
}

/** A card's header (padding and title) and a headline figure under it, in px, as the Grid layout's cards set them. */
const CARD_HEAD = 53
const CARD_KPI = 44
/** Room a vertical bar chart needs under its header. */
const VBARS_PLOT = 120

/**
 * Cells a card covers on the Grid layout, as its content needs them at this cell size: KPI cells one, the rest
 * two wide, the summary as tall as its text. Only cards that gain from room may grow into spare cells: the
 * summary (blank under its text), long lists and charts down, horizontal bars across. A KPI cell widens only as
 * a last resort, the wordiest first.
 */
function gridItem(card: EstateCard, columns: number, cell: number, summaryRows = 2): Omit<GridItem, 'id'> {
  const cols = Math.min(card.gridCols ?? (card.span === 'cell' || (card.kind === 'cell' && !card.span) ? 1 : 2), columns)
  const designed = card.height === 2 ? 2 : 1
  const wide = Math.min(columns, cols + 2)
  const rowsFor = (px: number) => Math.max(1, Math.ceil((px + GRID_CELL_GAP) / (cell + GRID_CELL_GAP)))
  const kpi = card.kpi ? CARD_KPI : 0
  if (card.kind === 'summary') return { cols, rows: summaryRows, maxRows: Infinity, growCost: 0.25 }
  if (card.kind === 'cell') return { cols, rows: 1, lastCols: Math.max(cols, 2), lastCost: card.title.length > 40 ? 6 : 8 }
  if (card.kind === 'hbars' && card.scroll) return { cols, rows: 2, maxRows: Infinity }
  if (card.kind === 'hbars') return { cols, rows: rowsFor(CARD_HEAD + kpi + card.bars.length * (card.stacked ? 40 : 26) - 10), maxCols: wide }
  if (card.kind === 'split') return { cols, rows: 1, maxCols: wide }
  if (card.kind === 'stacked' && card.horizontal) return { cols, rows: rowsFor(CARD_HEAD + 28 + card.groups.length * 34), maxCols: wide }
  if (card.kind === 'vbars') {
    const rows = rowsFor(CARD_HEAD + kpi + VBARS_PLOT)
    return { cols, rows, maxRows: Math.max(3, rows) }
  }
  if (card.kind === 'line') return { cols, rows: designed, maxCols: columns, maxRows: Math.max(2, designed) }
  if (card.kind === 'donut' && designed === 2) return { cols, rows: 2, maxRows: 3 }
  return { cols, rows: designed }
}

/** An icon in a card's hover toolbar, named by a tooltip on hover and focus. */
function CardActionButton({
  label,
  ariaLabel,
  active = false,
  menu,
  onClick,
  children,
}: {
  label: string
  ariaLabel: string
  active?: boolean
  menu?: { open: boolean }
  onClick?: (button: HTMLButtonElement) => void
  children: ReactNode
}) {
  const tooltip = useAnchoredTooltip()
  return (
    <>
      <button
        type="button"
        className={`${styles.cardAction} ${styles.cardActionIcon}${active ? ` ${styles.cardActionActive}` : ''}`}
        aria-label={ariaLabel}
        data-card-menu-trigger={menu ? '' : undefined}
        aria-haspopup={menu ? 'menu' : undefined}
        aria-expanded={menu?.open}
        aria-controls={menu?.open ? 'gitex-card-menu' : undefined}
        aria-describedby={tooltip.describedBy}
        onClick={(event) => {
          tooltip.hide()
          onClick?.(event.currentTarget)
        }}
        onMouseEnter={tooltip.show}
        onMouseLeave={tooltip.hide}
        onFocus={tooltip.show}
        onBlur={tooltip.hide}
      >
        {children}
      </button>
      {tooltip.node(label)}
    </>
  )
}

function ColumnsControl<T extends number>({
  label,
  options,
  value,
  onChange,
}: {
  label: string
  options: readonly T[]
  value: T
  onChange: (columns: T) => void
}) {
  return (
    <div className={styles.gridColumnsControl} role="radiogroup" aria-label={label}>
      <GridFour className={styles.gridColumnsIcon} size={18} weight="regular" aria-hidden />
      {options.map((columns) => (
        <button
          key={columns}
          type="button"
          role="radio"
          aria-checked={value === columns}
          aria-label={`${columns} columns`}
          className={`${styles.gridColumnsOption}${value === columns ? ` ${styles.gridColumnsOptionActive}` : ''}`}
          onClick={() => onChange(columns)}
        >
          {columns}
        </button>
      ))}
    </div>
  )
}

type MenuAt = { top: number; left: number }

/** Below the button, or above it when the menu would run off the bottom. */
function menuAt(button: HTMLElement, height: number, alignRight = false, width = MENU_WIDTH): MenuAt {
  const rect = button.getBoundingClientRect()
  const below = rect.bottom + 6
  return {
    top: below + height > window.innerHeight - 8 ? Math.max(8, rect.top - 6 - height) : below,
    left: Math.max(8, Math.min(alignRight ? rect.right - width : rect.left, window.innerWidth - width - 8)),
  }
}

/** Closes a portalled menu on a pointerdown outside it and its trigger, or on Escape. */
function useDismiss(open: boolean, keep: string, close: () => void) {
  const closeRef = useRef(close)
  useEffect(() => {
    closeRef.current = close
  })
  useEffect(() => {
    if (!open) return
    const onPointerDown = (event: PointerEvent) => {
      if ((event.target as Element).closest(keep)) return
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
  }, [open, keep])
}

/** Toggles `value` in a pick list. */
const toggled = <T,>(list: readonly T[], value: T) => (list.includes(value) ? list.filter((item) => item !== value) : [...list, value])

/**
 * A pick list's options with a box each, and Clear, which keeps everything again. With `all`, an All box
 * heads the list instead of Clear: it is ticked while nothing narrows the list, and every option ticked
 * comes back to it.
 */
function CheckMenu<T extends string>({
  label,
  options,
  picked,
  all = false,
  onChange,
}: {
  label: string
  options: readonly { id: T; label: string }[]
  picked: readonly T[]
  all?: boolean
  onChange: (next: T[]) => void
}) {
  const box = (key: string, text: string, checked: boolean, onClick: () => void) => (
    <button
      key={key}
      type="button"
      role="menuitemcheckbox"
      aria-checked={checked}
      className={checked ? styles.storyMenuSelected : undefined}
      onClick={onClick}
    >
      <span className={css.checkBox} data-checked={checked || undefined} aria-hidden>
        {checked ? <Check size={11} weight="bold" /> : null}
      </span>
      {text}
    </button>
  )
  return (
    <>
      {all ? box('all', 'All', picked.length === 0, () => onChange([])) : null}
      {options.map((option) =>
        box(option.id, option.label, picked.includes(option.id), () => {
          const next = toggled(picked, option.id)
          onChange(all && next.length === options.length ? [] : next)
        }),
      )}
      {all ? null : (
        <>
          <span className={css.menuRule} aria-hidden />
          <button
            type="button"
            role="menuitem"
            className={css.menuClear}
            disabled={picked.length === 0}
            aria-label={`Clear ${label}`}
            onClick={() => onChange([])}
          >
            Clear
          </button>
        </>
      )}
    </>
  )
}

/** The Calendar filter: every year of the series, or one of them. */
function YearMenu({
  years,
  year,
  onPick,
}: {
  years: readonly number[]
  year: number | null
  onPick: (year: number | null) => void
}) {
  return (
    <>
      {[null, ...years].map((option) => (
        <button
          key={option ?? 'all'}
          type="button"
          role="menuitemradio"
          aria-checked={year === option}
          className={year === option ? styles.storyMenuSelected : undefined}
          onClick={() => onPick(option)}
        >
          <span className={css.checkBox} data-checked={year === option || undefined} aria-hidden>
            {year === option ? <Check size={11} weight="bold" /> : null}
          </span>
          {option ?? 'All years'}
        </button>
      ))}
    </>
  )
}

/** The Location filter: the emirate, or one of its communities, found by name. */
function LocationMenu({ community, onPick }: { community: number | null; onPick: (id: number | null) => void }) {
  const [tab, setTab] = useState<'emirate' | 'community'>(community === null ? 'emirate' : 'community')
  const [query, setQuery] = useState('')
  const q = query.trim().toLowerCase()
  const listed = useMemo(() => COMMUNITIES.filter((item) => !q || item.name.toLowerCase().includes(q)), [q])
  const item = (key: string, name: string, active: boolean, onClick: () => void, tag?: string) => (
    <button
      key={key}
      type="button"
      role="option"
      aria-selected={active}
      className={`${css.locationItem}${active ? ` ${css.locationItemActive}` : ''}`}
      onClick={onClick}
    >
      <span className={css.locationName}>{name}</span>
      {tag ? <span className={css.locationTag}>{tag}</span> : null}
    </button>
  )
  return (
    <>
      <div className={css.locationTabs} role="tablist" aria-label="Location type">
        {(['emirate', 'community'] as const).map((id) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            className={`${css.locationTab}${tab === id ? ` ${css.locationTabActive}` : ''}`}
            onClick={() => setTab(id)}
          >
            {id === 'emirate' ? 'Emirate' : 'Community'}
          </button>
        ))}
      </div>
      {tab === 'community' ? (
        <label className={css.locationSearch}>
          <MagnifyingGlass size={16} aria-hidden />
          <input value={query} placeholder="Search Dubai" aria-label="Search communities" autoFocus onChange={(event) => setQuery(event.target.value)} />
        </label>
      ) : null}
      <div className={css.locationList} role="listbox" aria-label={tab === 'emirate' ? 'Emirates' : 'Communities'}>
        {tab === 'emirate' ? (
          <>
            {item('all', 'All', false, () => onPick(null))}
            {item('dubai', 'Dubai', community === null, () => onPick(null))}
          </>
        ) : (
          <>
            {q ? null : item('all', 'All', community === null, () => onPick(null))}
            {listed.length === 0 ? <p className={css.locationEmpty}>No communities match “{query.trim()}”</p> : null}
            {listed.map((entry) => item(String(entry.id), entry.name, community === entry.id, () => onPick(entry.id), entry.type))}
          </>
        )}
      </div>
    </>
  )
}

/** A community's figures for the layer its popover was opened from, in the story's modal shell. */
function DetailsModal({ id, group, filters, onClose }: { id: number; group: string; filters: GitexFilters; onClose: () => void }) {
  const details = communityDetails(id, group, filters)
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [onClose])
  if (!details) return null
  return createPortal(
    <div className={editStyles.modalRoot}>
      <button type="button" className={editStyles.modalBackdrop} aria-label="Close community figures" onClick={onClose} />
      <div
        className={`${editStyles.panel} ${editStyles.modal} ${editStyles.cardConfigModal} ${css.detailsModal}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="gitex-details-title"
        dir="ltr"
      >
        <header className={editStyles.header}>
          <div className={editStyles.headerIdentity}>
            <div className={editStyles.headerCopy}>
              <h2 id="gitex-details-title" className={editStyles.title}>
                {details.title}
              </h2>
            </div>
          </div>
          <div className={editStyles.headerActions}>
            <button type="button" className={editStyles.closeBtn} onClick={onClose} aria-label="Close community figures">
              <X size={18} weight="bold" aria-hidden />
            </button>
          </div>
        </header>
        <div className={editStyles.scroll}>
          <section className={`${styles.visualCard} ${cardCss.card} ${css.detailsCard}`}>
            <EstateCardBody card={details.card} />
          </section>
        </div>
      </div>
    </div>,
    document.body,
  )
}

/**
 * A community's deep dive from "Liveability at a Glance": its index and rank over its cards from every
 * page, each the page's own card for that community, laid out on a fixed four-column grid.
 */
function DeepDiveModal({ id, onClose }: { id: number; onClose: () => void }) {
  const dive = useMemo(() => communityDeepDive(id), [id])
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [onClose])
  if (!dive) return null
  return createPortal(
    <div className={editStyles.modalRoot}>
      <button type="button" className={editStyles.modalBackdrop} aria-label="Close deep dive" onClick={onClose} />
      <div
        className={`${editStyles.panel} ${editStyles.modal} ${editStyles.cardConfigModal} ${css.deepDiveModal}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="gitex-deep-dive-title"
        dir="ltr"
      >
        <header className={editStyles.header}>
          <div className={editStyles.headerIdentity}>
            <div className={editStyles.headerCopy}>
              <h2 id="gitex-deep-dive-title" className={editStyles.title}>
                {dive.community.name}
              </h2>
              <p className={css.deepDiveMeta}>
                {dive.community.type} community
                <span aria-hidden> · </span>
                Liveability Index <b>{dive.index.toFixed(1)}</b>
                <span aria-hidden> · </span>
                Ranks <b>{dive.rank}</b> of {dive.of}
              </p>
            </div>
          </div>
          <div className={editStyles.headerActions}>
            <button type="button" className={editStyles.closeBtn} onClick={onClose} aria-label="Close deep dive">
              <X size={18} weight="bold" aria-hidden />
            </button>
          </div>
        </header>
        <div className={editStyles.scroll}>
          <div className={css.deepDiveGrid}>
            {dive.cards.map((card) => (
              <section key={card.id} className={`${cardClass(card)} ${css.deepDiveCard}`} data-card={card.id}>
                <EstateCardBody card={card} />
              </section>
            ))}
          </div>
        </div>
      </div>
    </div>,
    document.body,
  )
}

export function GitexStoryView({
  onBack,
  onAsk,
  agentOpen,
  onCloseAsk,
  onAddToChat,
  onMonitorConfirm,
  entrance,
  mapHidden,
  onMapReady,
  onSlideIndexChange,
}: Props) {
  const story = GITEX_STORY
  const [storyTitle, setStoryTitle] = useState(story.title)
  const [storyDescription, setStoryDescription] = useState(story.description)
  const [presentationSettings, setPresentationSettings] = useState(makePresentationSettings)
  const [autoplaying, setAutoplaying] = useState(false)
  const [slides, setSlides] = useState<StorySlide[]>(() => story.pages.map(toSlide))
  /** The page each slide shows; added and duplicated slides show their source's. */
  const [pageOf, setPageOf] = useState<Record<string, GitexPage>>(() =>
    Object.fromEntries(story.pages.map((page) => [page.id, page])),
  )
  const [filtersBySlide, setFiltersBySlide] = useState<Record<string, StoryFilter[]>>(() =>
    Object.fromEntries(story.pages.map((page) => [page.id, toFilters(page)])),
  )
  /** The picks every page reads. */
  const [picks, setPicks] = useState<GitexFilters>(DEFAULT_FILTERS)
  const [slideIndex, setSlideIndex] = useState(0)
  const [storyMode, setStoryMode] = useState<'view' | 'edit'>('view')
  const [editSection, setEditSection] = useState<StoryEditSection | null>(null)
  const [directSlideEditor, setDirectSlideEditor] = useState(false)
  const [info, setInfo] = useState<{ kind: 'story' | 'slide'; left: number; top: number } | null>(null)
  const [legendOpen, setLegendOpen] = useState(true)
  const [hidden, setHidden] = useState<ReadonlySet<string>>(() => new Set(story.pages.flatMap((page) => page.hidden ?? [])))
  const [shareOpen, setShareOpen] = useState(false)
  const [pageRename, setPageRename] = useState<{ slideId: string; title: string } | null>(null)
  const [layoutBySlide, setLayoutBySlide] = useState<Record<string, ViewLayout>>({})
  const [columnsBySlide, setColumnsBySlide] = useState<Record<string, SidebarColumns>>({})
  const [gridColumnsBySlide, setGridColumnsBySlide] = useState<Record<string, GridColumns>>({})
  const [removedCards, setRemovedCards] = useState<Record<string, string[]>>({})
  /** Cards added from other pages, by `pageId:cardId`; they answer the filters like their own page's. */
  const [addedCards, setAddedCards] = useState<Record<string, string[]>>({})
  const [layerOrder, setLayerOrder] = useState<Record<string, string[]>>({})
  const [layerTitles, setLayerTitles] = useState<Record<string, string>>({})
  const [layerOpacity, setLayerOpacity] = useState<Record<string, number>>({})
  const [draggingLayer, setDraggingLayer] = useState<string | null>(null)
  const [summaryConfigs, setSummaryConfigs] = useState<Record<string, SummaryConfig>>({})
  const [regeneratingSlideId, setRegeneratingSlideId] = useState<string | null>(null)
  const [monitorCard, setMonitorCard] = useState<{ key: string; title: string } | null>(null)
  const [monitors, setMonitors] = useState<Record<string, MonitorConfig>>({})
  const [summaryConfigOpen, setSummaryConfigOpen] = useState(false)
  const [layerConfig, setLayerConfig] = useState<{ group: string; title: string } | null>(null)
  const [details, setDetails] = useState<{ id: number; group: string } | null>(null)
  const [mapStyle, setMapStyle] = useState<BackgroundBasemap>({
    kind: 'basemap',
    id: 'gitex-dm',
    url: GITEX_MAP_STYLE,
    dimension: '3d',
  })
  const [background, setBackground] = useState<StoryBackground>(mapStyle)

  const [storyMenu, setStoryMenu] = useState<MenuAt | null>(null)
  const [slideMenu, setSlideMenu] = useState<MenuAt | null>(null)
  const [layoutMenu, setLayoutMenu] = useState<MenuAt | null>(null)
  const [cardMenu, setCardMenu] = useState<(MenuAt & { card: EstateCard }) | null>(null)
  const [filterMenu, setFilterMenu] = useState<(MenuAt & { filter: StoryFilter }) | null>(null)
  const [pickerMenu, setPickerMenu] = useState<(MenuAt & { picker: GitexPickerId }) | null>(null)
  const [layerMenu, setLayerMenu] = useState<(MenuAt & { group: string; title: string }) | null>(null)

  const mapRef = useRef<GitexMapHandle>(null)
  const titleGroupRef = useRef<HTMLDivElement>(null)
  const rootRef = useRef<HTMLDivElement>(null)
  const gridRef = useRef<HTMLElement>(null)
  const mapCellRef = useRef<HTMLDivElement>(null)
  const [rootSize, setRootSize] = useState({ width: 0, height: 0 })
  const [gridSize, setGridSize] = useState({ width: 0, height: 0 })
  const [clip, setClip] = useState<ClipRect | null>(null)
  /** Rows the summary's text needs on the Grid layout. */
  const [summaryRows, setSummaryRows] = useState(2)

  const activeSlideIndex = Math.min(slideIndex, slides.length - 1)
  const slide = slides[activeSlideIndex]
  const page = pageOf[slide.id]
  /* Every page opens on the default picks: Emirati communities across Dubai, and nothing else narrowed. */
  const [openedPage, setOpenedPage] = useState(page.id)
  /** The card whose communities the map shows on their own, until it is clicked again or the page changes. */
  const [focusCard, setFocusCard] = useState<string | null>(null)
  if (openedPage !== page.id) {
    setOpenedPage(page.id)
    setFocusCard(null)
    setPicks(DEFAULT_FILTERS)
  }
  const filters = filtersBySlide[slide.id] ?? []
  const layout = layoutBySlide[slide.id] ?? (page.board ? 'grid' : 'sidebar')
  const grid = layout === 'grid'
  /** The page's cards fill the grid over the whole map, with no map cell or Map Data. */
  const board = grid && Boolean(page.board)
  const columns = columnsBySlide[slide.id] ?? DEFAULT_SIDEBAR_COLUMNS
  const gridColumns = gridColumnsBySlide[slide.id] ?? DEFAULT_GRID_COLUMNS
  const editing = storyMode === 'edit'
  const removed = removedCards[slide.id]
  const added = addedCards[slide.id]
  /** Every page as the picks show it, so cards added from one page answer them on another. */
  const views = useMemo(
    () => Object.fromEntries(story.pages.map((source) => [source.id, source.view({ ...picks, year: yearFor(source, picks.year) })])),
    [story, picks],
  )
  const pageView = views[page.id]
  const focusIds = focusCard ? pageView.focus?.[focusCard] : undefined
  const mapScene = useMemo(() => {
    if (!focusIds) return pageView.scene
    const keep = new Set(focusIds)
    return { ...pageView.scene, communities: pageView.scene.communities.filter((id) => keep.has(id)) }
  }, [focusIds, pageView.scene])
  const mapFit = useMemo(() => (focusIds?.length ? boundsOf(focusIds) : pageView.fit), [focusIds, pageView.fit])
  const cards = useMemo(() => {
    const extra = (added ?? []).flatMap((key) => {
      const [pageId, cardId] = key.split(':')
      return views[pageId]?.cards.filter((card) => card.id === cardId) ?? []
    })
    const own = new Set(pageView.cards.map((card) => card.id))
    return [...pageView.cards, ...extra.filter((card) => !own.has(card.id))].filter((card) => !removed?.includes(card.id))
  }, [added, pageView, removed, views])
  const pickerCharts = useMemo<StoryEditChart[]>(() => {
    const defaults = story.pages.map((source) => ({ source, view: source.view(DEFAULT_FILTERS) }))
    return defaults.flatMap(({ source, view }) =>
      view.cards
        .filter((card) => card.kind !== 'summary' && card.kind !== 'section' && card.kind !== 'note')
        .map((card) => ({
          id: `${source.id}:${card.id}`,
          title: card.title,
          category: CHART_CATEGORY[card.kind],
          preview: <EstateCardBody card={card} />,
        })),
    )
  }, [story])
  const addCharts = (ids: string[]) => {
    const pickedIds = new Set(ids.map((key) => key.split(':')[1]))
    setRemovedCards((current) => ({ ...current, [slide.id]: (current[slide.id] ?? []).filter((id) => !pickedIds.has(id)) }))
    const present = new Set(cards.map((card) => card.id))
    const fresh = ids.filter((key, index) => !present.has(key.split(':')[1]) && ids.indexOf(key) === index)
    if (fresh.length) setAddedCards((current) => ({ ...current, [slide.id]: [...(current[slide.id] ?? []), ...fresh] }))
  }
  const pageLayers = pageView.layers
  const layers = useMemo(() => {
    const order = layerOrder[slide.id]
    if (!order) return pageLayers
    return order.flatMap((group) => pageLayers.filter((layer) => layer.group === group))
  }, [layerOrder, pageLayers, slide.id])
  /** Layers deleted from Map Data leave the map too. */
  const mapHiddenGroups = useMemo(() => {
    const gone = pageLayers.filter((layer) => !layers.some((item) => item.group === layer.group)).map((layer) => layer.group)
    return gone.length ? new Set([...hidden, ...gone]) : hidden
  }, [hidden, layers, pageLayers])
  const summaryConfig = summaryConfigs[slide.id] ?? defaultSummaryConfig(slide.id)
  const summaryRegenerating = regeneratingSlideId === slide.id
  const canAddToChat = Boolean(onAddToChat)
  const pagesMode = presentationSettings.multiSlide && presentationSettings.pagesMode
  const slidesConfigOpen = editSection === 'slide' && !directSlideEditor
  const flat = mapStyle.dimension === '2d'
  const basemap = background.kind === 'basemap'

  /* —— Grid layout: the dashboard's cells, and the map's own cell in the middle —— */

  const gridCell =
    gridSize.width > 0 ? (gridSize.width - (gridColumns - 1) * GRID_CELL_GAP) / gridColumns : SIDEBAR_CELL
  const gridRowsFit = Math.max(
    2,
    Math.floor((gridSize.height - GRID_INSET_BOTTOM + GRID_CELL_GAP) / (gridCell + GRID_CELL_GAP)),
  )
  const mapColumns = gridColumns >= 8 ? gridColumns / 2 : 2
  /** The map's cell and the cards around it, packed to leave as few rows and holes as they can. */
  const gridPack = useMemo(
    () =>
      grid && !board
        ? packGrid({
            items: cards.map((card) => ({ id: card.id, ...gridItem(card, gridColumns, gridCell, summaryRows) })),
            columns: gridColumns,
            fitRows: gridRowsFit,
            map: { cols: mapColumns, minRows: Math.max(2, gridRowsFit - 1) },
          })
        : null,
    [grid, board, cards, gridColumns, gridCell, gridRowsFit, mapColumns, summaryRows],
  )
  const mapPlace = gridPack?.map
  const gridCellsUsed = gridPack
    ? gridColumns * gridPack.rows - gridPack.holes
    : cards.reduce((sum, card) => {
        const span = gridItem(card, gridColumns, gridCell)
        return sum + span.cols * span.rows
      }, 0)
  const gridRows = gridPack
    ? gridPack.rows + (editing ? 1 : 0)
    : Math.max(gridRowsFit, Math.ceil(gridCellsUsed / gridColumns) + (editing ? 1 : 0))
  const gridEmptyCells = editing ? Math.max(0, gridColumns * gridRows - gridCellsUsed) : 0

  useLayoutEffect(() => {
    const root = rootRef.current
    if (!root) return
    const observer = new ResizeObserver(() => setRootSize({ width: root.offsetWidth, height: root.offsetHeight }))
    observer.observe(root)
    return () => observer.disconnect()
  }, [])

  useLayoutEffect(() => {
    const el = gridRef.current
    if (!grid || !el) return
    const measure = () => {
      const style = getComputedStyle(el)
      setGridSize({
        width: el.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight),
        height: el.clientHeight,
      })
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    return () => observer.disconnect()
  }, [grid, editing, slide.id])

  /* The summary takes one row when its text fits in it. */
  useLayoutEffect(() => {
    const text = gridRef.current?.querySelector<HTMLElement>(`.${css.floatingSummaryText}`)
    if (!grid || board || !text) return
    const measure = () => setSummaryRows(text.offsetHeight + SUMMARY_PAD_Y <= gridCell ? 1 : 2)
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(text)
    return () => observer.disconnect()
  }, [grid, board, gridCell, slide.id, editing])

  /* The map shows through its cell; scrolling the grid carries the window along without easing. */
  useLayoutEffect(() => {
    const cell = mapCellRef.current
    const root = rootRef.current
    const el = gridRef.current
    if (!grid || !cell || !root || !el) {
      setClip(null)
      return
    }
    const read = (instant: boolean) => {
      const box = root.getBoundingClientRect()
      const rect = cell.getBoundingClientRect()
      setClip({ x: rect.left - box.left, y: rect.top - box.top, width: rect.width, height: rect.height, instant })
    }
    read(false)
    const onScroll = () => read(true)
    el.addEventListener('scroll', onScroll, { passive: true })
    return () => el.removeEventListener('scroll', onScroll)
  }, [grid, gridCell, mapPlace?.col, mapPlace?.cols, mapPlace?.rows, rootSize, editing, slide.id])

  const clipX = clip ? Math.round(clip.x) : 0
  const clipY = clip ? Math.round(clip.y) : 0
  const clipW = clip ? Math.round(clip.width) : 0
  const clipH = clip ? Math.round(clip.height) : 0
  const padding = useMemo(() => {
    if (grid && clipW > 0 && rootSize.width > 0) {
      return {
        top: clipY + MAP_CELL_INSET,
        left: clipX + MAP_CELL_INSET,
        right: Math.max(0, rootSize.width - clipX - clipW + MAP_CELL_INSET),
        bottom: Math.max(0, rootSize.height - clipY - clipH + MAP_CELL_INSET),
      }
    }
    return sidebarMapPadding(columns)
  }, [grid, clipX, clipY, clipW, clipH, rootSize.width, rootSize.height, columns])

  useEffect(() => {
    onSlideIndexChange?.(activeSlideIndex)
  }, [onSlideIndexChange, activeSlideIndex])

  useEffect(() => {
    if (!info) return
    const close = (event: PointerEvent) => {
      if (!(event.target as HTMLElement).closest('[data-gitex-info]')) setInfo(null)
    }
    window.addEventListener('pointerdown', close)
    return () => window.removeEventListener('pointerdown', close)
  }, [info])

  useEffect(() => {
    if (!regeneratingSlideId) return
    const timer = window.setTimeout(() => {
      setRegeneratingSlideId(null)
    }, SUMMARY_REGENERATE_MS)
    return () => window.clearTimeout(timer)
  }, [regeneratingSlideId])

  useEffect(() => {
    if (!autoplaying || !presentationSettings.autoplay || pagesMode || !presentationSettings.multiSlide) return
    const timer = window.setInterval(() => setSlideIndex((index) => (index + 1) % slides.length), 4000)
    return () => window.clearInterval(timer)
  }, [autoplaying, pagesMode, presentationSettings.autoplay, presentationSettings.multiSlide, slides.length])

  useDismiss(Boolean(storyMenu), '#gitex-story-menu, [data-story-menu-trigger]', () => setStoryMenu(null))
  useDismiss(Boolean(slideMenu), '#gitex-slide-menu, [data-slide-menu-trigger]', () => setSlideMenu(null))
  useDismiss(Boolean(layoutMenu), '#gitex-layout-menu, [data-layout-menu-trigger]', () => setLayoutMenu(null))
  useDismiss(Boolean(cardMenu), '#gitex-card-menu, [data-card-menu-trigger]', () => setCardMenu(null))
  useDismiss(Boolean(filterMenu), '#gitex-filter-menu, [data-filter-menu-trigger]', () => setFilterMenu(null))
  useDismiss(Boolean(pickerMenu), '#gitex-picker-menu, [data-picker-trigger]', () => setPickerMenu(null))
  useDismiss(Boolean(layerMenu), '#gitex-layer-menu, [data-layer-menu-trigger]', () => setLayerMenu(null))

  const closeMenus = () => {
    setStoryMenu(null)
    setSlideMenu(null)
    setLayoutMenu(null)
    setCardMenu(null)
    setFilterMenu(null)
    setPickerMenu(null)
    setLayerMenu(null)
  }

  const goTo = (index: number) => {
    setSlideIndex(index)
    setInfo(null)
    setPickerMenu(null)
  }

  const toggleInfo = (kind: 'story' | 'slide', button: HTMLElement) => {
    const group = titleGroupRef.current
    if (info?.kind === kind || !group) {
      setInfo(null)
      return
    }
    const bounds = group.getBoundingClientRect()
    const icon = button.getBoundingClientRect()
    const width = Math.min(INFO_POPOVER_W, window.innerWidth - 40)
    const x = Math.max(20, Math.min(icon.left - 8, window.innerWidth - 20 - width))
    setInfo({ kind, left: x - bounds.left, top: icon.bottom - bounds.top + 6 })
  }

  const toggleSection = (section: StoryEditSection) => {
    setDirectSlideEditor(false)
    setEditSection((current) => (current === section ? null : section))
  }

  const toggleGroup = (group: string) =>
    setHidden((current) => {
      const next = new Set(current)
      if (next.has(group)) next.delete(group)
      else next.add(group)
      return next
    })

  const addSlide = (insertAt = slides.length, title?: string) => {
    const id = `${story.id}-slide-${Date.now()}`
    setSlides((items) => [
      ...items.slice(0, insertAt),
      { ...slide, id, title: title ?? `Untitled slide ${items.length + 1}` },
      ...items.slice(insertAt),
    ])
    setPageOf((current) => ({ ...current, [id]: page }))
    setFiltersBySlide((current) => ({ ...current, [id]: filters.map((filter) => ({ ...filter })) }))
    setSlideIndex(insertAt)
  }

  const duplicateSlide = (slideId = slide.id) => {
    const source = slides.find((item) => item.id === slideId) ?? slide
    const id = `${story.id}-slide-${Date.now()}`
    setSlides((items) => [...items, { ...source, id, title: `${source.title} copy` }])
    setPageOf((current) => ({ ...current, [id]: current[source.id] }))
    setFiltersBySlide((current) => ({
      ...current,
      [id]: (current[source.id] ?? []).map((filter) => ({ ...filter })),
    }))
    setLayoutBySlide((current) => (current[source.id] ? { ...current, [id]: current[source.id] } : current))
    setSlideIndex(slides.length)
  }

  const deleteSlide = (slideId: string) => {
    if (slides.length === 1) return
    const deletedIndex = slides.findIndex((item) => item.id === slideId)
    if (deletedIndex === -1) return
    setSlides((items) => items.filter((item) => item.id !== slideId))
    setSlideIndex((current) => (current > deletedIndex ? current - 1 : Math.min(current, slides.length - 2)))
  }

  const commitPageRename = () => {
    if (!pageRename) return
    const title = pageRename.title.trim()
    if (title) setSlides((items) => items.map((item) => (item.id === pageRename.slideId ? { ...item, title } : item)))
    setPageRename(null)
  }

  const removeCard = (cardId: string) =>
    setRemovedCards((current) => ({ ...current, [slide.id]: [...(current[slide.id] ?? []), cardId] }))

  const setLayerGroups = (groups: string[]) => setLayerOrder((current) => ({ ...current, [slide.id]: groups }))
  const moveLayer = (group: string, index: number) => {
    const order = layers.map((layer) => layer.group)
    const rest = order.filter((item) => item !== group)
    const next = [...rest.slice(0, index), group, ...rest.slice(index)]
    if (next.some((item, i) => item !== order[i])) setLayerGroups(next)
  }
  const startLayerDrag = (group: string, event: ReactPointerEvent<HTMLElement>) => {
    if (event.button !== 0) return
    const list = event.currentTarget.closest<HTMLElement>('[data-map-layers]')
    if (!list) return
    event.preventDefault()
    setDraggingLayer(group)
    setLayerMenu(null)
    const onMove = (move: PointerEvent) => {
      const others = [...list.querySelectorAll<HTMLElement>('[data-map-layer]')].filter(
        (item) => item.dataset.mapLayer !== group,
      )
      moveLayer(
        group,
        others.filter((item) => {
          const rect = item.getBoundingClientRect()
          return move.clientY > rect.top + rect.height / 2
        }).length,
      )
    }
    const onEnd = () => {
      setDraggingLayer(null)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onEnd)
      window.removeEventListener('pointercancel', onEnd)
    }
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onEnd)
    window.addEventListener('pointercancel', onEnd)
  }
  const layerTitle = (layer: MapDataLayer) => layerTitles[`${slide.id}:${layer.group}`] ?? layer.title

  const setDimension = (dimension: '2d' | '3d') => {
    setMapStyle((current) => ({ ...current, dimension }))
    setBackground((current) => (current.kind === 'basemap' ? { ...current, dimension } : current))
  }

  const updatePicks = (next: Partial<GitexFilters>) => setPicks((current) => ({ ...current, ...next }))

  /* —— Cards —— */

  const summaryStatusStyle = { '--actions-w': `${cardActionsWidth(canAddToChat ? 2 : 1)}px` } as CSSProperties
  const insightCard = (card: EstateCard) => {
    const summary = card.kind === 'summary'
    const menuOpen = cardMenu?.card.id === card.id
    const focusable = !editing && Boolean(pageView.focus?.[card.id])
    const focused = focusable && focusCard === card.id
    const toggleFocus = () => setFocusCard(focused ? null : card.id)
    const focusProps = focusable
      ? {
          role: 'button',
          tabIndex: 0,
          'aria-pressed': focused,
          title: focused ? 'Show every community on the map' : 'Show these communities on the map',
          onClick: (event: ReactMouseEvent<HTMLElement>) => {
            if (!(event.target as HTMLElement).closest('button')) toggleFocus()
          },
          onKeyDown: (event: ReactKeyboardEvent<HTMLElement>) => {
            if (event.target !== event.currentTarget || (event.key !== 'Enter' && event.key !== ' ')) return
            event.preventDefault()
            toggleFocus()
          },
        }
      : null
    const place = gridPack?.places.get(card.id)
    const span = grid ? gridItem(card, gridColumns, gridCell) : null
    const style = (
      place
        ? { gridColumn: `${place.col + 1} / span ${place.cols}`, gridRow: `${place.row + 1} / span ${place.rows}` }
        : span
          ? { gridColumn: `span ${span.cols}`, gridRow: `span ${span.rows}` }
          : undefined
    ) as CSSProperties | undefined
    return (
      <section
        key={card.id}
        className={[
          summary ? `${css.floatingSummary} ${cardCss.full}` : cardClass(card),
          styles.insightCard,
          focusable ? css.focusable : '',
          focused ? css.focused : '',
        ]
          .filter(Boolean)
          .join(' ')}
        style={style}
        aria-label={summary ? card.title : undefined}
        {...focusProps}
      >
        {summary ? (
          <StorySummaryText
            parts={card.parts}
            typing={summaryRegenerating}
            durationMs={SUMMARY_REGENERATE_MS}
            format={formatCount}
            className={css.floatingSummaryText}
            emphasisClassName={css.floatingSummaryEmphasis}
            typingClassName={styles.summaryTyping}
          />
        ) : (
          <EstateCardBody card={card} />
        )}
        {summary && editing ? (
          <button
            type="button"
            className={styles.summaryStatus}
            style={summaryStatusStyle}
            data-busy={summaryRegenerating || undefined}
            disabled={summaryRegenerating}
            onClick={() => setRegeneratingSlideId(slide.id)}
          >
            <ArrowsClockwise size={14} className={styles.summaryStatusIcon} aria-hidden />
            {summaryRegenerating ? 'Regenerating…' : 'Regenerate'}
          </button>
        ) : null}
        <div
          className={`${styles.cardActions}${menuOpen ? ` ${styles.cardActionsOpen}` : ''}`}
          role="toolbar"
          aria-label={`${card.title} actions`}
          inert
        >
          {canAddToChat ? (
            <CardActionButton
              label="Add to chat"
              ariaLabel={`Add ${card.title} to chat`}
              onClick={(button) => {
                onAddToChat?.(
                  { id: `${slide.id}-${card.id}`, label: card.title } as unknown as ChatComponent,
                  button.getBoundingClientRect(),
                )
                button.blur()
              }}
            >
              <ChatCircleText size={16} aria-hidden />
            </CardActionButton>
          ) : null}
          {summary ? null : (
            <CardActionButton
              label="Monitor this"
              ariaLabel={`Monitor ${card.title}`}
              onClick={() => {
                setCardMenu(null)
                setMonitorCard({ key: `${slide.id}:${card.id}`, title: card.title })
              }}
            >
              <Pulse size={16} weight="regular" aria-hidden />
            </CardActionButton>
          )}
          <CardActionButton
            label="More options"
            ariaLabel={`More options for ${card.title}`}
            active={menuOpen}
            menu={{ open: menuOpen }}
            onClick={(button) => {
              if (menuOpen) return setCardMenu(null)
              closeMenus()
              setCardMenu({ card, ...menuAt(button, CARD_MENU_HEIGHT) })
            }}
          >
            <DotsThreeVertical size={16} weight="bold" aria-hidden />
          </CardActionButton>
        </div>
      </section>
    )
  }

  const usedCells = cards.reduce((sum, card) => sum + cardFootprint(card, columns), 0)
  const emptyCells = editing ? (Math.ceil(usedCells / columns) + EMPTY_GRID_ROWS) * columns - usedCells : 0

  /* —— Header —— */

  const pagesNav = pagesMode ? (
    <nav className={styles.pages} aria-label="Story pages">
      {slides.map((item, index) => {
        const active = index === activeSlideIndex
        const pillClass = `${styles.pagePill}${active ? ` ${styles.pagePillActive}` : ''}`
        if (pageRename?.slideId === item.id) {
          return (
            <span key={item.id} className={pillClass}>
              <input
                className={styles.pageRenameInput}
                aria-label="Page name"
                value={pageRename.title}
                size={Math.max(pageRename.title.length, 6)}
                autoFocus
                onFocus={(event) => event.currentTarget.select()}
                onChange={(event) => setPageRename({ slideId: item.id, title: event.target.value })}
                onBlur={commitPageRename}
                onKeyDown={(event) => {
                  if (event.key === 'Enter') commitPageRename()
                  if (event.key === 'Escape') setPageRename(null)
                }}
              />
            </span>
          )
        }
        return (
          <span key={item.id} className={pillClass}>
            <button
              type="button"
              className={styles.pageSelect}
              aria-current={active ? 'page' : undefined}
              onClick={() => goTo(index)}
            >
              {item.title}
            </button>
            {editing ? (
              <button
                type="button"
                className={`${styles.slideMenuBtn} ${styles.pageMenuBtn}${active && slideMenu ? ` ${styles.slideMenuBtnOpen}` : ''}`}
                aria-label={`${item.title} actions`}
                aria-haspopup="menu"
                aria-expanded={active && Boolean(slideMenu)}
                data-slide-menu-trigger
                onClick={(event) => {
                  if (active && slideMenu) return setSlideMenu(null)
                  closeMenus()
                  setSlideIndex(index)
                  setSlideMenu(menuAt(event.currentTarget, 176))
                }}
              >
                <DotsThreeVertical size={14} weight="bold" aria-hidden />
              </button>
            ) : null}
          </span>
        )
      })}
      {editing ? (
        <button type="button" className={styles.pageAddBtn} onClick={() => addSlide(slides.length, `Page ${slides.length + 1}`)}>
          <Plus size={16} weight="bold" aria-hidden />
          Add Page
        </button>
      ) : (
        <button
          type="button"
          className={styles.infoBtn}
          aria-label="Show page description"
          aria-expanded={info?.kind === 'slide'}
          data-gitex-info
          onClick={(event) => toggleInfo('slide', event.currentTarget)}
        >
          <Info size={22} weight="regular" aria-hidden />
        </button>
      )}
    </nav>
  ) : null

  const filterMenuButton = (filter: StoryFilter) => (
    <button
      type="button"
      className={`${styles.filterMenuBtn}${filterMenu?.filter.id === filter.id ? ` ${styles.filterMenuBtnOpen}` : ''}`}
      data-filter-menu-trigger
      aria-label={`${filter.label} filter options`}
      aria-haspopup="menu"
      aria-expanded={filterMenu?.filter.id === filter.id}
      onClick={(event) => {
        event.stopPropagation()
        if (filterMenu?.filter.id === filter.id) return setFilterMenu(null)
        closeMenus()
        setFilterMenu({ filter, ...menuAt(event.currentTarget, SMALL_MENU_HEIGHT) })
      }}
    >
      <DotsThreeVertical size={16} weight="bold" aria-hidden />
    </button>
  )

  const pickerPill = (filter: StoryFilter & { id: GitexPickerId }) => {
    const id = filter.id
    const open = pickerMenu?.picker === id
    const location = id === 'location'
    const trigger = (
      <button
        key={id}
        type="button"
        className={editing ? css.pickerTrigger : `${styles.filterPill} ${estateCss.pickerPill}`}
        data-picker-trigger
        aria-haspopup={location ? 'dialog' : 'menu'}
        aria-expanded={open}
        aria-label={`${filter.label}: ${pickerLabel(id, picks)}`}
        onClick={(event) => {
          if (open) return setPickerMenu(null)
          closeMenus()
          const height =
            location ? 380 : id === 'assetCategories' ? 340 : id === 'year' ? 330 : id === 'statuses' || id === 'maintenance' ? 260 : 150
          const width = location ? LOCATION_MENU_WIDTH : id === 'maintenance' ? 280 : 220
          setPickerMenu({ picker: id, ...menuAt(event.currentTarget, height, false, width) })
        }}
      >
        {location ? (
          <MapPin size={18} weight="regular" aria-hidden />
        ) : id === 'year' ? (
          <CalendarBlank size={18} weight="regular" aria-hidden />
        ) : (
          <SquaresFour size={18} weight="regular" aria-hidden />
        )}
        <span>{pickerLabel(id, picks)}</span>
        <CaretDown className={`${styles.filterCaret} ${estateCss.pickerCaret}`} size={14} weight="bold" aria-hidden />
      </button>
    )
    if (!editing) return trigger
    return (
      <span key={id} className={`${styles.filterPill} ${styles.filterPillEditing} ${css.pickerEditing}`}>
        {trigger}
        {filterMenuButton(filter)}
      </span>
    )
  }

  const filterRow = (
    <div className={styles.filters}>
      {editing ? (
        <>
          <button
            type="button"
            className={`${styles.filterAddBtn}${editSection === 'filters' ? ` ${styles.filterAddBtnActive}` : ''}`}
            aria-pressed={editSection === 'filters'}
            onClick={() => toggleSection('filters')}
          >
            <Plus size={16} weight="bold" aria-hidden />
            Filters
          </button>
          {filters.length > 0 ? <span className={styles.filterDivider} aria-hidden /> : null}
        </>
      ) : null}
      {filters.map((filter) =>
        isPicker(filter.id) ? (
          pickerPill(filter as StoryFilter & { id: GitexPickerId })
        ) : (
          <span key={filter.id} className={`${styles.filterPill}${editing ? ` ${styles.filterPillEditing}` : ''}`}>
            <SquaresFour size={18} weight="regular" aria-hidden />
            <span>{filter.label}</span>
            {editing ? (
              <>
                <CaretDown className={styles.filterCaret} size={14} weight="bold" aria-hidden />
                {filterMenuButton(filter)}
              </>
            ) : null}
          </span>
        ),
      )}
    </div>
  )

  /* —— Map Data —— */

  const layerAttrs = (layer: MapDataLayer) => (
    <div className={styles.mapLayerAttrs}>
      <div className={styles.mapLayerAttr}>
        {'ramp' in layer.color ? (
          <div className={styles.legendScale}>
            <span>{layer.color.low ?? 'Low'}</span>
            <span
              className={styles.colorRamp}
              style={{ backgroundImage: `linear-gradient(to right, ${layer.color.ramp.join(', ')})` }}
              aria-hidden
            />
            <span>{layer.color.high ?? 'High'}</span>
          </div>
        ) : (
          layer.color.items.map((item) => (
            <div key={item.label} className={styles.legendRow}>
              <span className={`${styles.legendMark} ${estateCss.legendLabel}`}>{item.label}</span>
              <span className={styles.legendMark}>
                {item.count ? <span className={styles.legendCount}>{item.count}</span> : null}
                <EstateLegendGlyph mark={layer.mark} color={item.color} />
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  )

  const mapLayers = (
    <>
      <div className={`${styles.mapLayers} ${estateCss.mapLayers}`} data-map-layers>
        {layers.length === 0 ? <p className={styles.mapLayersEmpty}>No map layers</p> : null}
        {layers.map((layer, index) => {
          const title = layerTitle(layer)
          const off = hidden.has(layer.group)
          const menuOpen = layerMenu?.group === layer.group
          return (
            <section
              key={layer.group}
              className={`${styles.mapLayer}${draggingLayer === layer.group ? ` ${styles.mapLayerDragging}` : ''}`}
              data-map-layer={layer.group}
            >
              <div className={styles.mapLayerHead}>
                {editing ? (
                  <button
                    type="button"
                    className={styles.mapLayerGrip}
                    aria-label={`Reorder ${title}`}
                    onPointerDown={(event) => startLayerDrag(layer.group, event)}
                    onKeyDown={(event) => {
                      const step = event.key === 'ArrowUp' ? -1 : event.key === 'ArrowDown' ? 1 : 0
                      if (!step) return
                      event.preventDefault()
                      moveLayer(layer.group, Math.max(0, Math.min(layers.length - 1, index + step)))
                    }}
                  >
                    <DotsSixVertical size={16} weight="bold" aria-hidden />
                  </button>
                ) : null}
                <p className={styles.mapLayerTitle}>{title}</p>
                <span className={styles.legendActions}>
                  <button
                    type="button"
                    className={`${styles.legendIconBtn}${off ? ` ${styles.legendIconOff}` : ''}`}
                    aria-label={`Toggle ${title}`}
                    aria-pressed={!off}
                    onClick={() => toggleGroup(layer.group)}
                  >
                    {off ? <EyeSlash size={16} weight="regular" aria-hidden /> : <Eye size={16} weight="regular" aria-hidden />}
                  </button>
                  {editing ? (
                    <button
                      type="button"
                      className={`${styles.legendIconBtn}${menuOpen ? ` ${styles.legendIconBtnOpen}` : ''}`}
                      aria-label={`More options for ${title}`}
                      aria-haspopup="menu"
                      aria-expanded={menuOpen}
                      data-layer-menu-trigger
                      onClick={(event) => {
                        if (menuOpen) return setLayerMenu(null)
                        closeMenus()
                        setLayerMenu({ group: layer.group, title, ...menuAt(event.currentTarget, SMALL_MENU_HEIGHT, true) })
                      }}
                    >
                      <DotsThree size={16} weight="bold" aria-hidden />
                    </button>
                  ) : null}
                </span>
              </div>
              {layerAttrs(layer)}
            </section>
          )
        })}
      </div>
      {editing ? (
        <div className={styles.mapDataFooter}>
          <button
            type="button"
            className={`${styles.addMapLayerBtn}${editSection === 'layers' ? ` ${styles.addMapLayerBtnActive}` : ''}`}
            aria-pressed={editSection === 'layers'}
            onClick={() => toggleSection('layers')}
          >
            <Plus size={16} weight="bold" aria-hidden />
            Map layer
          </button>
        </div>
      ) : null}
    </>
  )

  const backgroundTitle =
    background.kind === 'basemap'
      ? 'Map Data'
      : background.kind === 'color'
        ? 'Color Background'
        : background.mediaType === 'video'
          ? 'Video Background'
          : 'Image Background'

  const mapData =
    basemap || editing ? (
      <div className={styles.mapData}>
        {editing ? (
          <div className={`${styles.mapDataHeader} ${styles.mapDataHeaderEdit}`}>
            <span>{backgroundTitle}</span>
            <button
              type="button"
              className={`${styles.mapDataBackgroundBtn}${editSection === 'map' ? ` ${styles.mapDataBackgroundBtnActive}` : ''}`}
              aria-pressed={editSection === 'map'}
              onClick={() => toggleSection('map')}
            >
              <MapTrifold size={16} weight="regular" aria-hidden />
              Background
            </button>
          </div>
        ) : (
          <button
            type="button"
            className={styles.mapDataHeader}
            onClick={() => setLegendOpen((open) => !open)}
            aria-expanded={legendOpen}
          >
            <span>Map Data</span>
            <CaretDown size={18} weight="regular" className={legendOpen ? undefined : styles.caretClosed} aria-hidden />
          </button>
        )}
        {!basemap ? (
          <BackgroundSettings background={background} onChange={setBackground} onReplace={() => toggleSection('map')} />
        ) : legendOpen || editing ? (
          <>
            {editing ? (
              <div className={styles.mapDataProjection}>
                <span>Projection</span>
                <div className={styles.mapDataProjectionControl} role="radiogroup" aria-label="Map projection">
                  {BASEMAP_DIMENSIONS.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      role="radio"
                      aria-checked={mapStyle.dimension === item.id}
                      className={`${styles.mapDataProjectionBtn}${
                        mapStyle.dimension === item.id ? ` ${styles.mapDataProjectionBtnActive}` : ''
                      }`}
                      onClick={() => setDimension(item.id)}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>
            ) : null}
            {mapLayers}
          </>
        ) : null}
      </div>
    ) : null

  const gridMapControls = (
    <MapControls
      className={`${estateCss.controls} ${css.cellControls}`}
      onZoomIn={() => mapRef.current?.zoomBy(1)}
      onZoomOut={() => mapRef.current?.zoomBy(-1)}
      onResetNorth={() => mapRef.current?.resetNorth()}
    />
  )

  /* —— Toolbar —— */

  const askButton = onAsk ? (
    <button
      type="button"
      className={`${styles.askBtn} ${styles.demoLocked}`}
      aria-label={agentOpen ? 'Close the assistant' : 'Ask about this story'}
      aria-disabled
      tabIndex={-1}
      aria-expanded={agentOpen}
      onClick={(event) => {
        if (agentOpen) {
          onCloseAsk?.()
          return
        }
        onAsk({ storyId: story.id, title: storyTitle, pageTitle: slide.title, sourceRect: event.currentTarget.getBoundingClientRect() })
      }}
    >
      <img className={styles.askIcon} src={llumenAssets.launcherOrb} alt="" width={24} height={24} />
    </button>
  ) : null

  const modeSwitch = (
    <div className={`${styles.modeSwitch}${editing ? ` ${styles.modeSwitchEdit}` : ''}`} role="group" aria-label="Story mode">
      <button
        type="button"
        className={`${styles.modeBtn}${editing ? '' : ` ${styles.modeBtnActive}`}`}
        aria-label="View mode"
        aria-pressed={!editing}
        onClick={() => {
          setStoryMode('view')
          setDirectSlideEditor(false)
          setEditSection(null)
          setPageRename(null)
          closeMenus()
          setInfo(null)
        }}
      >
        <Eye size={20} weight="regular" aria-hidden />
      </button>
      <button
        type="button"
        className={`${styles.modeBtn}${editing ? ` ${styles.modeBtnActive}` : ''}`}
        aria-label="Edit mode"
        aria-pressed={editing}
        onClick={() => {
          setStoryMode('edit')
          setInfo(null)
        }}
      >
        <PencilSimple size={20} weight="regular" aria-hidden />
      </button>
      <div className={styles.modeActions} aria-hidden={!editing} inert={!editing}>
        <div className={styles.modeActionsClip}>
          <div className={styles.modeActionsInner}>
            <span className={styles.modeDivider} aria-hidden />
            <button
              type="button"
              className={`${styles.modeAction}${editSection === 'assets' ? ` ${styles.modeActionActive}` : ''}`}
              onClick={() => toggleSection('assets')}
            >
              <Plus size={18} weight="bold" aria-hidden />
              Assets
            </button>
            <button
              type="button"
              className={`${styles.modeAction}${editSection === 'tools' ? ` ${styles.modeActionActive}` : ''}`}
              onClick={() => toggleSection('tools')}
            >
              <Toolbox size={18} weight="regular" aria-hidden />
              Tools
            </button>
          </div>
        </div>
      </div>
    </div>
  )

  const canPrev = activeSlideIndex > 0
  const canNext = activeSlideIndex < slides.length - 1

  return (
    <div
      ref={rootRef}
      className={`${styles.root} ${css.root}`}
      style={{ '--sidebar-columns': columns } as CSSProperties}
      aria-label={`${storyTitle} story`}
      data-entrance={entrance}
      data-map-hidden={mapHidden || undefined}
      data-layout={layout}
      inert={entrance === 'leave' || entrance === 'gone'}
    >
      {grid && !board ? <div className={css.gridBackdrop} aria-hidden /> : null}
      <div className={styles.mapPane}>
        <MapClip rect={clip} duration={0}>
          <GitexMap
            camera={page.camera}
            fit={mapFit}
            scene={mapScene}
            hidden={mapHiddenGroups}
            opacities={layerOpacity}
            padding={padding}
            paddingMs={grid ? 0 : undefined}
            flat={flat}
            styleUrl={mapStyle.url}
            controls={!grid}
            controlsClassName={estateCss.controls}
            onReady={onMapReady}
            onCommunityInfo={(id, group) => setDetails({ id, group })}
            handleRef={mapRef}
          />
        </MapClip>
      </div>
      {board ? <div className={css.boardDim} aria-hidden /> : null}
      {!basemap ? (
        <StoryBackgroundLayer
          background={background}
          onDuration={(duration) =>
            setBackground((current) =>
              current.kind === 'media' && current.duration !== duration ? { ...current, duration } : current,
            )
          }
        />
      ) : null}

      <div className={styles.overlay}>
        <header className={styles.header} dir={presentationSettings.textDirection}>
          <div className={styles.titleRow}>
            <button
              type="button"
              className={styles.backBtn}
              onClick={() => onBack(mapRef.current?.view())}
              aria-label="Back to home"
            >
              <ArrowLeft size={20} weight="regular" aria-hidden />
            </button>
            <div ref={titleGroupRef} className={styles.titleGroup}>
              <div className={styles.storyTitleRow}>
                <h1 className={styles.storyTitle}>{storyTitle}</h1>
                {editing ? (
                  <button
                    type="button"
                    className={`${styles.storyMenuBtn}${storyMenu ? ` ${styles.storyMenuBtnOpen}` : ''}`}
                    aria-label="Story actions"
                    aria-haspopup="menu"
                    aria-expanded={Boolean(storyMenu)}
                    data-story-menu-trigger
                    onClick={(event) => {
                      if (storyMenu) return setStoryMenu(null)
                      closeMenus()
                      setStoryMenu(menuAt(event.currentTarget, 132))
                    }}
                  >
                    <DotsThreeVertical size={16} weight="bold" aria-hidden />
                  </button>
                ) : (
                  <>
                    <button
                      type="button"
                      className={`${styles.infoBtn} ${styles.infoBtnSmall}`}
                      aria-label="Show story description"
                      aria-expanded={info?.kind === 'story'}
                      data-gitex-info
                      onClick={(event) => toggleInfo('story', event.currentTarget)}
                    >
                      <Info size={22} weight="regular" aria-hidden />
                    </button>
                    <button
                      type="button"
                      className={`${styles.infoBtn} ${styles.infoBtnSmall}`}
                      aria-label="Share story"
                      aria-haspopup="dialog"
                      onClick={() => setShareOpen(true)}
                    >
                      <Export size={22} weight="regular" aria-hidden />
                    </button>
                  </>
                )}
              </div>
              {pagesNav ?? (
                <div className={styles.slideTitleRow}>
                  <h2 className={styles.slideTitle}>{slide.title}</h2>
                  {editing ? (
                    <button
                      type="button"
                      className={`${styles.slideMenuBtn}${slideMenu ? ` ${styles.slideMenuBtnOpen}` : ''}`}
                      aria-label="Slide actions"
                      aria-haspopup="menu"
                      aria-expanded={Boolean(slideMenu)}
                      data-slide-menu-trigger
                      onClick={(event) => {
                        if (slideMenu) return setSlideMenu(null)
                        closeMenus()
                        setSlideMenu(menuAt(event.currentTarget, 132))
                      }}
                    >
                      <DotsThreeVertical size={16} weight="bold" aria-hidden />
                    </button>
                  ) : (
                    <button
                      type="button"
                      className={styles.infoBtn}
                      aria-label="Show slide description"
                      aria-expanded={info?.kind === 'slide'}
                      data-gitex-info
                      onClick={(event) => toggleInfo('slide', event.currentTarget)}
                    >
                      <Info size={22} weight="regular" aria-hidden />
                    </button>
                  )}
                </div>
              )}
              {!editing && info ? (
                <div className={styles.infoPopover} style={{ left: info.left, top: info.top }} role="tooltip" data-gitex-info>
                  {(info.kind === 'story' ? storyDescription : slide.finding) || 'No description added.'}
                </div>
              ) : null}
            </div>
          </div>
          <div className={styles.paneBar}>{filterRow}</div>
          <div className={styles.headerRule} aria-hidden />
        </header>

        <div
          className={`${styles.body}${grid ? ` ${styles.bodyGrid}` : ''}`}
          style={
            grid
              ? ({
                  '--grid-inset-x': `${GRID_INSET_X}px`,
                  '--grid-inset-top': `${GRID_INSET_TOP}px`,
                  '--grid-inset-bottom': `${GRID_INSET_BOTTOM}px`,
                } as CSSProperties)
              : undefined
          }
          dir={presentationSettings.textDirection}
        >
          {editing ? (
            <div className={styles.layoutBar}>
              <button
                type="button"
                className={`${styles.layoutBtn}${layoutMenu ? ` ${styles.layoutBtnOpen}` : ''}`}
                aria-label="Layout"
                aria-haspopup="menu"
                aria-expanded={Boolean(layoutMenu)}
                data-layout-menu-trigger
                onClick={(event) => {
                  if (layoutMenu) return setLayoutMenu(null)
                  closeMenus()
                  setLayoutMenu(menuAt(event.currentTarget, 96))
                }}
              >
                <Layout size={18} weight="regular" aria-hidden />
                Layout
                <CaretDown className={styles.layoutBtnCaret} size={14} weight="bold" aria-hidden />
              </button>
              {grid ? (
                <ColumnsControl
                  label="Grid width"
                  options={GRID_COLUMN_OPTIONS}
                  value={gridColumns}
                  onChange={(next) => setGridColumnsBySlide((current) => ({ ...current, [slide.id]: next }))}
                />
              ) : (
                <ColumnsControl
                  label="Sidebar width"
                  options={SIDEBAR_COLUMN_OPTIONS}
                  value={columns}
                  onChange={(next) => setColumnsBySlide((current) => ({ ...current, [slide.id]: next }))}
                />
              )}
            </div>
          ) : null}
          {grid ? (
            <aside
              ref={gridRef}
              key={`${slide.id}-grid`}
              className={`${styles.insight} ${styles.insightLayoutGrid} ${css.dashboard}${editing ? ` ${styles.insightLayoutGridEditing}` : ''}`}
              style={
                {
                  '--grid-columns': gridColumns,
                  '--grid-rows': gridRows,
                  '--grid-cell': `${gridCell}px`,
                  '--grid-gap': `${GRID_CELL_GAP}px`,
                } as CSSProperties
              }
              aria-label="Story insight"
            >
              {mapPlace ? (
                <div
                  ref={mapCellRef}
                  className={css.mapCell}
                  style={{
                    gridColumn: `${mapPlace.col + 1} / span ${mapPlace.cols}`,
                    gridRow: `${mapPlace.row + 1} / span ${mapPlace.rows}`,
                  }}
                >
                  {basemap ? gridMapControls : null}
                  <div className={css.cellMapData}>{mapData}</div>
                </div>
              ) : null}
              {cards.map(insightCard)}
              {Array.from({ length: gridEmptyCells }, (_, index) => (
                <div key={`cell-${index}`} className={styles.gridCell} aria-hidden />
              ))}
            </aside>
          ) : (
            <aside key={slide.id} className={`${styles.insight} ${cardCss.grid}`} aria-label="Story insight">
              {cards.map(insightCard)}
              {Array.from({ length: emptyCells }, (_, index) => (
                <div key={`cell-${index}`} className={styles.gridCell} aria-hidden />
              ))}
            </aside>
          )}
        </div>

        {editSection ? (
          <StoryEditPanel
            section={editSection}
            storyTitle={storyTitle}
            storyDescription={storyDescription}
            presentationSettings={presentationSettings}
            slides={slides}
            activeSlideIndex={activeSlideIndex}
            filters={filters}
            onStoryTitleChange={setStoryTitle}
            onStoryDescriptionChange={setStoryDescription}
            onPresentationSettingsChange={(settings) => {
              setPresentationSettings(settings)
              if (!settings.autoplay || !settings.multiSlide || settings.pagesMode) setAutoplaying(false)
            }}
            onSelectSlide={goTo}
            onSlideChange={(next) => setSlides((items) => items.map((item) => (item.id === next.id ? next : item)))}
            onFiltersChange={(next) => setFiltersBySlide((current) => ({ ...current, [slide.id]: next }))}
            onAddSlide={() => addSlide()}
            onDuplicateSlide={duplicateSlide}
            onDeleteSlide={deleteSlide}
            onDeleteSlides={() => {
              setEditSection(null)
              onBack()
            }}
            directSlideEditor={directSlideEditor}
            onClose={() => {
              setDirectSlideEditor(false)
              setEditSection(null)
            }}
            mapStyleId={mapStyle.id}
            mapDimension={mapStyle.dimension}
            background={background}
            onBackgroundChange={(next) => {
              setBackground(next)
              if (next.kind === 'basemap') setMapStyle(next)
            }}
            charts={pickerCharts}
            onAddCharts={addCharts}
            onAddMapLayer={() => setLayerGroups(pageLayers.map((layer) => layer.group))}
          />
        ) : null}

        {grid ? null : <div className={styles.mapStack}>{mapData}</div>}

        <div className={styles.lowerNav} aria-label="Story navigation">
          {askButton}
          {presentationSettings.multiSlide && !presentationSettings.pagesMode ? (
            <div className={styles.navCluster}>
              {presentationSettings.autoplay ? (
                <button
                  type="button"
                  className={styles.navArrow}
                  aria-label={autoplaying ? 'Pause autoplay' : 'Start autoplay'}
                  aria-pressed={autoplaying}
                  onClick={() => setAutoplaying((playing) => !playing)}
                >
                  {autoplaying ? <Pause size={18} weight="fill" aria-hidden /> : <Play size={18} weight="fill" aria-hidden />}
                </button>
              ) : null}
              <button
                type="button"
                className={styles.navArrow}
                aria-label="Previous slide"
                disabled={!canPrev}
                onClick={() => canPrev && goTo(activeSlideIndex - 1)}
              >
                <ArrowLeft size={20} weight="regular" aria-hidden />
              </button>
              <button
                type="button"
                className={`${styles.navCount}${slidesConfigOpen ? ` ${styles.navCountActive}` : ''}`}
                aria-label={`Slide ${activeSlideIndex + 1} of ${slides.length}, open slides configuration`}
                aria-haspopup="dialog"
                aria-expanded={slidesConfigOpen}
                onClick={() => {
                  setDirectSlideEditor(false)
                  setEditSection(slidesConfigOpen ? null : 'slide')
                }}
              >
                <List size={16} weight="regular" aria-hidden />
                {activeSlideIndex + 1}/{slides.length}
              </button>
              {editing ? (
                <button
                  type="button"
                  className={`${styles.navCount} ${styles.navAddSlide}`}
                  aria-label="Add slide"
                  title="Add slide"
                  onClick={() => addSlide(activeSlideIndex + 1)}
                >
                  <Plus size={16} weight="bold" aria-hidden />
                </button>
              ) : null}
              <button
                type="button"
                className={styles.navArrow}
                aria-label="Next slide"
                disabled={!canNext}
                onClick={() => canNext && goTo(activeSlideIndex + 1)}
              >
                <ArrowRight size={20} weight="regular" aria-hidden />
              </button>
            </div>
          ) : null}
          {modeSwitch}
        </div>
      </div>

      {storyMenu
        ? createPortal(
            <div id="gitex-story-menu" className={styles.storyMenu} role="menu" aria-label="Story actions" style={storyMenu}>
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setDirectSlideEditor(false)
                  setEditSection('story')
                  setStoryMenu(null)
                }}
              >
                <GearSix size={16} weight="regular" aria-hidden />
                Configure
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setStoryMenu(null)
                  setShareOpen(true)
                }}
              >
                <Export size={16} weight="regular" aria-hidden />
                Share story
              </button>
              <button
                type="button"
                role="menuitem"
                className={styles.storyMenuDanger}
                onClick={() => {
                  setStoryMenu(null)
                  setEditSection(null)
                  onBack()
                }}
              >
                <Trash size={16} weight="regular" aria-hidden />
                Delete story
              </button>
            </div>,
            document.body,
          )
        : null}
      {slideMenu
        ? createPortal(
            <div id="gitex-slide-menu" className={styles.storyMenu} role="menu" aria-label="Slide actions" style={slideMenu}>
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setDirectSlideEditor(true)
                  setEditSection('slide')
                  setSlideMenu(null)
                }}
              >
                <GearSix size={16} weight="regular" aria-hidden />
                Configure
              </button>
              {pagesNav ? (
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setPageRename({ slideId: slide.id, title: slide.title })
                    setSlideMenu(null)
                  }}
                >
                  <PencilSimple size={16} weight="regular" aria-hidden />
                  Rename page
                </button>
              ) : null}
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  duplicateSlide()
                  setSlideMenu(null)
                }}
              >
                <Copy size={16} weight="regular" aria-hidden />
                Duplicate slide
              </button>
              <button
                type="button"
                role="menuitem"
                className={styles.storyMenuDanger}
                disabled={slides.length === 1}
                onClick={() => {
                  deleteSlide(slide.id)
                  setSlideMenu(null)
                  setDirectSlideEditor(false)
                  setEditSection(null)
                }}
              >
                <Trash size={16} weight="regular" aria-hidden />
                Delete slide
              </button>
            </div>,
            document.body,
          )
        : null}
      {layoutMenu
        ? createPortal(
            <div
              id="gitex-layout-menu"
              className={`${styles.storyMenu} ${styles.layoutMenu}`}
              role="menu"
              aria-label="Layout"
              style={layoutMenu}
            >
              {VIEW_LAYOUTS.map((option) => {
                const checked = layout === option.id
                const Icon = option.icon
                return (
                  <button
                    key={option.id}
                    type="button"
                    role="menuitemradio"
                    aria-checked={checked}
                    className={checked ? styles.storyMenuSelected : undefined}
                    onClick={() => {
                      setLayoutBySlide((current) => ({ ...current, [slide.id]: option.id }))
                      setLayoutMenu(null)
                    }}
                  >
                    <Icon size={16} weight="regular" aria-hidden />
                    {option.label}
                    {checked ? <Check className={styles.storyMenuCheck} size={14} weight="bold" aria-hidden /> : null}
                  </button>
                )
              })}
            </div>,
            document.body,
          )
        : null}
      {cardMenu
        ? createPortal(
            <div id="gitex-card-menu" className={styles.storyMenu} role="menu" aria-label="Card actions" style={{ top: cardMenu.top, left: cardMenu.left }}>
              <button
                type="button"
                role="menuitem"
                disabled={cardMenu.card.kind !== 'summary'}
                onClick={() => {
                  setCardMenu(null)
                  setSummaryConfigOpen(true)
                }}
              >
                <GearSix size={16} weight="regular" aria-hidden />
                Configure
              </button>
              <button
                type="button"
                role="menuitem"
                className={styles.storyMenuDanger}
                onClick={() => {
                  removeCard(cardMenu.card.id)
                  setCardMenu(null)
                }}
              >
                <Trash size={16} weight="regular" aria-hidden />
                Remove
              </button>
            </div>,
            document.body,
          )
        : null}
      {filterMenu
        ? createPortal(
            <div
              id="gitex-filter-menu"
              className={styles.storyMenu}
              role="menu"
              aria-label={`${filterMenu.filter.label} filter`}
              style={{ top: filterMenu.top, left: filterMenu.left }}
            >
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setFilterMenu(null)
                  setDirectSlideEditor(false)
                  setEditSection('filters')
                }}
              >
                <GearSix size={16} weight="regular" aria-hidden />
                Configure
              </button>
              <button
                type="button"
                role="menuitem"
                className={styles.storyMenuDanger}
                onClick={() => {
                  const id = filterMenu.filter.id
                  setFiltersBySlide((current) => ({ ...current, [slide.id]: filters.filter((item) => item.id !== id) }))
                  setFilterMenu(null)
                }}
              >
                <Trash size={16} weight="regular" aria-hidden />
                Remove
              </button>
            </div>,
            document.body,
          )
        : null}
      {pickerMenu
        ? createPortal(
            <div
              id="gitex-picker-menu"
              className={`${styles.storyMenu} ${styles.layoutMenu} ${estateCss.pickerMenu} ${
                pickerMenu.picker === 'location'
                  ? css.locationMenu
                  : `${css.checkMenu}${pickerMenu.picker === 'assetCategories' ? ` ${css.checkMenuLong}` : ''}`
              }`}
              role={pickerMenu.picker === 'location' ? 'dialog' : 'menu'}
              aria-label={PICKER_NAME[pickerMenu.picker]}
              style={{ top: pickerMenu.top, left: pickerMenu.left }}
            >
              {pickerMenu.picker === 'types' ? (
                <CheckMenu
                  label="community types"
                  options={COMMUNITY_TYPES.map((type) => ({ id: type, label: type }))}
                  picked={picks.types}
                  onChange={(types) => updatePicks({ types })}
                />
              ) : pickerMenu.picker === 'statuses' ? (
                <CheckMenu label="statuses" options={BUILDING_STATUSES} picked={picks.statuses} onChange={(statuses) => updatePicks({ statuses })} />
              ) : pickerMenu.picker === 'categories' ? (
                <CheckMenu
                  label="categories"
                  options={LAND_CATEGORIES}
                  picked={picks.categories}
                  onChange={(categories) => updatePicks({ categories })}
                />
              ) : pickerMenu.picker === 'assetCategories' ? (
                <CheckMenu
                  label="asset categories"
                  options={ASSET_CATEGORIES}
                  picked={picks.assetCategories}
                  all
                  onChange={(assetCategories) => updatePicks({ assetCategories })}
                />
              ) : pickerMenu.picker === 'year' ? (
                <YearMenu
                  years={page.years ?? PRICE_YEARS}
                  year={picks.year}
                  onPick={(year) => {
                    updatePicks({ year })
                    setPickerMenu(null)
                  }}
                />
              ) : pickerMenu.picker === 'maintenance' ? (
                <CheckMenu
                  label="maintenance statuses"
                  options={MAINTENANCE_STATUSES}
                  picked={picks.maintenance}
                  onChange={(maintenance) => updatePicks({ maintenance })}
                />
              ) : (
                <LocationMenu
                  community={picks.community}
                  onPick={(community) => {
                    updatePicks({ community })
                    setPickerMenu(null)
                  }}
                />
              )}
            </div>,
            document.body,
          )
        : null}
      {layerMenu
        ? createPortal(
            <div id="gitex-layer-menu" className={styles.storyMenu} role="menu" aria-label="Map layer actions" style={{ top: layerMenu.top, left: layerMenu.left }}>
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  setLayerConfig({ group: layerMenu.group, title: layerMenu.title })
                  setLayerMenu(null)
                }}
              >
                <GearSix size={16} weight="regular" aria-hidden />
                Configure
              </button>
              <button
                type="button"
                role="menuitem"
                className={styles.storyMenuDanger}
                onClick={() => {
                  setLayerGroups(layers.map((layer) => layer.group).filter((group) => group !== layerMenu.group))
                  setLayerMenu(null)
                }}
              >
                <Trash size={16} weight="regular" aria-hidden />
                Delete
              </button>
            </div>,
            document.body,
          )
        : null}

      {summaryConfigOpen ? (
        <StorySummaryConfigModal
          key={`${slide.id}-summary`}
          initial={summaryConfig}
          slides={slides}
          currentSlideId={slide.id}
          onSave={(config) => {
            setSummaryConfigs((current) => ({ ...current, [slide.id]: config }))
            if (config.autoRegenerate) setRegeneratingSlideId(slide.id)
            setSummaryConfigOpen(false)
          }}
          onClose={() => setSummaryConfigOpen(false)}
        />
      ) : null}
      {layerConfig ? (
        <StoryLayerConfigModal
          key={layerConfig.group}
          initial={{ title: layerConfig.title, opacity: layerOpacity[layerConfig.group] ?? 1 }}
          onSave={(config) => {
            setLayerTitles((current) => ({ ...current, [`${slide.id}:${layerConfig.group}`]: config.title }))
            setLayerOpacity((current) => ({ ...current, [layerConfig.group]: config.opacity }))
            setLayerConfig(null)
          }}
          onClose={() => setLayerConfig(null)}
        />
      ) : null}
      {monitorCard ? (
        <StoryMonitorModal
          key={monitorCard.key}
          cardTitle={monitorCard.title}
          initial={monitors[monitorCard.key] ?? defaultMonitorConfig()}
          onConfirm={(config) => {
            setMonitors((current) => ({ ...current, [monitorCard.key]: config }))
            setMonitorCard(null)
            onMonitorConfirm?.(
              monitorWorkflowProposal(`monitor-${monitorCard.key}-${Date.now()}`, monitorCard.title, config),
              monitorPrompt(monitorCard.title, config),
            )
          }}
          onClose={() => setMonitorCard(null)}
        />
      ) : null}
      {details?.group === LAYER_GROUP.glance ? (
        <DeepDiveModal key={details.id} id={details.id} onClose={() => setDetails(null)} />
      ) : details ? (
        <DetailsModal
          key={`${details.id}-${details.group}`}
          id={details.id}
          group={details.group}
          filters={picks}
          onClose={() => setDetails(null)}
        />
      ) : null}
      <ShareModal
        open={shareOpen}
        title={`Share “${storyTitle}”`}
        note="Recipients get a link to this story, with its pages, filters and map views. Your edits reach them as you make them."
        onClose={() => setShareOpen(false)}
      />
    </div>
  )
}