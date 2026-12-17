import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from 'react'
import {
  ArrowLeft,
  ArrowRight,
} from '@phosphor-icons/react'
import { BOARD_CELL, ROOMY_BOARD_CELL, boardColumnsFor } from './assetBoardLayout'
import { paletteFromPixels } from './mapPalette'
import { BriefingAssetBoard } from './BriefingAssetBoard'
import { DEFAULT_BOARD_ORDER } from './briefingAssetData'
import { FEED_STOPS, type FeedStop } from './briefingFindings'
import { BriefingIntro } from './BriefingIntro'
import { BriefingMap, type BriefingMapEnter } from './BriefingMap'
import { BriefingTour, type TourStep } from './BriefingTour'
import { BRIEFING_PLACES, HOME_PLACE, type BriefingPlace } from './briefingMapPlaces'
import { landingAssets } from './landingAssets'
import { PlatformSettings } from './platformSettingsView'
import { TOP_BAR_BRAND } from './topBarBrand'
import { bySpace } from '../demoSpace'
import { STORY_CAMERA_PADDING } from '../story/storyMapStyle'
import { storySceneAt } from '../story/storyDemoScenes'
import { ESTATE_PLACES, ESTATE_STORIES } from '../realEstate/estateScenario'
import { EMPTY_SCENE } from '../realEstate/estateMapLayers'
import type { LandingTellMeMorePayload } from './LandingHomeDefault'
import { LandingTopBar, type TopBarView } from './LandingTopBar'
import {
  DEFAULT_FINDINGS_STYLE,
  DEFAULT_STUDIO_SHADER,
  DEFAULT_STUDIO_STYLE,
  type FindingsStyle,
  type StudioAskBar,
  type StudioShader,
  type StudioStyle,
  type TopBarVariant,
} from '../prototypeChrome'
import home from './LandingHome.module.css'
import styles from './BriefingLanding.module.css'
import { FeedCarousel, FindingBody } from './BriefingFeed'
import { GREETING_NAME } from './briefingCopy'
import { AgentsSection, AppsSection, AssetsAppsView, AssetsPanel, AssetsSheet } from './BriefingAssetsPanel'

const AssetsPickerModal = lazy(() =>
  import('../story/StoryAssetsPicker').then((module) => ({ default: module.AssetsPickerModal })),
)
const StudioView = lazy(() => import('../studio/StudioView').then((module) => ({ default: module.StudioView })))

/** Page scroll past which the Assets section counts as open and the composer leaves the centre. */
const ASSETS_OPEN_PX = 8

/** Findings style 6's slide between the findings and Assets and Apps; keep in step with --side-slide. */
/** An element's top in the page from layout alone, so a finding still sliding in reads where it settles. */
function layoutTop(el: HTMLElement) {
  let top = 0
  for (let node: HTMLElement | null = el; node; node = node.offsetParent as HTMLElement | null) top += node.offsetTop
  return top
}

type StoryOpening = { place: BriefingPlace; enter: BriefingMapEnter }

/** A story opens on its first scene, framed clear of its insight column. */
const STORY_OPENINGS: Record<string, StoryOpening> = Object.fromEntries(
  Object.values(ESTATE_STORIES).map((story) => [
    story.id,
    {
      place: { ...ESTATE_PLACES[story.place], scene: story.pages[0].scene },
      enter: { camera: story.pages[0].camera, padding: STORY_CAMERA_PADDING },
    },
  ]),
)
/** The column stories share the story map's first scene, over Abu Dhabi. */
const COLUMN_STORY_OPENING: StoryOpening = {
  place: BRIEFING_PLACES['abu-dhabi'],
  enter: { camera: storySceneAt(0).camera, padding: STORY_CAMERA_PADDING },
}
const storyOpeningFor = (storyId: string) => STORY_OPENINGS[storyId] ?? COLUMN_STORY_OPENING

/**
 * Dubai Municipality's Briefing opens on the DM Mind introduction and a guided tour after it, under a top
 * bar of just the two logos, which brings the introduction back.
 */
const BRIEFING_INTRO = bySpace({ llumen: false, dm: true, madagascar: false })
const PARTNER_LOGO = bySpace({
  llumen: undefined,
  dm: { src: landingAssets.dmLogo, alt: 'Dubai Municipality' },
  madagascar: undefined,
})

/** The introduction's map: Dubai from the Palm to Downtown, no scene on it. */
const INTRO_PLACE: BriefingPlace = {
  ...ESTATE_PLACES.barsha,
  camera: { center: [55.235, 25.14], zoom: 10.5, pitch: 48, bearing: -18 },
  scene: EMPTY_SCENE,
}
/** The modal waits for the map's first frames on load, and for it to start zooming out on the way back. */
const INTRO_FIRST_DELAY_MS = 350
const INTRO_RETURN_DELAY_MS = 900
/**
 * Entering the platform: the modal dissolves as the map flies into the first finding, which fades in as
 * the flight lands (1500ms in, BriefingLanding.module.css), then Command Board slides in from the right (2100ms).
 * The tour starts once both have settled.
 */
const INTRO_ENTER_MS = 3400
/**
 * Past the introduction in this tab: a reload, or a page remounted on the way back from a story, skips it. Kept in
 * sessionStorage so a demo replay, which restores the take's storage, starts past it like the take did.
 */
const INTRO_SEEN_KEY = 'llumen.briefingIntroSeen'

function readIntroSeen() {
  try {
    return window.sessionStorage.getItem(INTRO_SEEN_KEY) === '1'
  } catch {
    return false
  }
}

function markIntroSeen() {
  try {
    window.sessionStorage.setItem(INTRO_SEEN_KEY, '1')
  } catch {
    /* private mode */
  }
}

const TOUR_STEPS: readonly TourStep[] = [
  {
    target: '[data-tour="view"]',
    title: 'View the full story',
    body: 'Open the story behind a finding: the map, the evidence and how the problem developed, step by step.',
    side: 'bottom',
  },
  {
    target: '[data-tour="simulate"]',
    title: 'Simulate recommended actions',
    body: 'Try the actions DM Mind recommends and see their effect on the map before committing crews or budget.',
    side: 'bottom',
  },
  {
    target: '[data-tour="vote"]',
    title: 'Like or dislike a finding',
    body: 'Like a finding and DM Mind brings up more stories like it in your briefings. Dislike it and you will see fewer like it.',
    side: 'bottom',
  },
  {
    target: '[data-tour="board"]',
    title: 'Command Board',
    body: 'Your live KPIs and charts across Dubai. Open it to arrange, add and explore the numbers that matter to you.',
    side: 'left',
  },
]
const FIRST_STORY = FEED_STOPS.find((stop) => stop.storyId)?.storyId ?? ''
/** BriefingMap's flight (2200ms) plus slack. */
const STORY_FLIGHT_FALLBACK_MS = 3200
const SIDE_SLIDE_MS = 900
const SIDE_SLIDE_EASE = 'cubic-bezier(0.65, 0, 0.35, 1)'
/** Scrolling a scrolled modal grid back to the top before it closes: quicker for short distances. */
const REWIND_MIN_MS = 280
const REWIND_MAX_MS = 640
const REWIND_MS_PER_PX = 0.35
/** The Assets summary beside the grid never gets narrower than this; the grid drops a column first. */
const SIDE_INTRO_MIN = 480
/** Findings style 8's grid is a narrow column down the modal's right, and its edge peek one down the page's. */
const FLOATING_BOARD_COLUMNS = 2
/**
 * The edge peek shows, at full size, as many whole cards down the grid's first column as fit above the
 * composer (never fewer than this many), centred in that room.
 */
const PEEK_CARDS_MIN = 1
/**
 * Findings style 8's peek always brings three cards, and fills the rest of its room with any card that
 * starts at least FLOATING_PEEK_PARTIAL px above where the modal ends, cut off there.
 */
const FLOATING_PEEK_CARDS_MIN = 3
const FLOATING_PEEK_PARTIAL = 96
/** The edge peek's room ends this far above the composer, unless the style 8 modal sets its edge (--side-modal-under). */
const PEEK_COMPOSER_GAP = 28

/** The Agents section is hidden for now; Apps follows Assets directly. */
const SHOW_AGENTS = false

/**
 * Assets play their entrance once their top passes this share of the page, and reset only once
 * scrolled back below the other; visiting Agents keeps them played.
 */
const ASSETS_PLAY_AT = 0.45
const ASSETS_RESET_AT = 0.8
/** One finding fades out over this long before the next fades in (CSS .bubbleBody repeats it). */
const FINDING_FADE_MS = 320
/**
 * How far past the finding's content (category to actions) the pointer still holds autoplay, in px.
 * `reach` is how far above the actions it always extends, so a finding without a card holds over the same map.
 */
const HOLD_ZONE = { x: 70, top: 220, bottom: 144, reach: 666 }

/** Dense enough that a scroll, slide or scale reports the moment the map stops filling the viewport. */
const MAP_FILL_THRESHOLDS = Array.from({ length: 101 }, (_, i) => i / 100)

/** One-section glide; longer jumps (Home, End) take up to the max. */
const PAGE_GLIDE_MS = 900
const PAGE_GLIDE_MAX_MS = 1400
/** Wheel travel that starts a glide, and the quiet gap that ends a gesture (trackpad inertia included). */
const WHEEL_STEP_PX = 24
const WHEEL_GESTURE_GAP_MS = 160

function easeInOutCubic(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2
}

/** True when an element between target and page can still scroll in the wheel's direction. */
function innerScrolls(target: Element, page: Element, deltaY: number) {
  for (let el: Element | null = target; el && el !== page; el = el.parentElement) {
    const { overflowY } = getComputedStyle(el)
    if (!/(auto|scroll|overlay)/.test(overflowY) || el.scrollHeight <= el.clientHeight + 1) continue
    if (deltaY > 0 && el.scrollTop + el.clientHeight < el.scrollHeight - 1) return true
    if (deltaY < 0 && el.scrollTop > 0) return true
  }
  return false
}

export type BriefingLandingProps = {
  topBar: TopBarVariant
  onTellMeMore?: (item: LandingTellMeMorePayload) => void
  onOpenStory?: (storyId: string) => void
  /**
   * A finding's View button has started flying the map into the story's opening view. With this set,
   * the story is opened by the parent (under this page) rather than through `onOpenStory`.
   */
  onStoryFlight?: (storyId: string) => void
  /** The map has reached the story's opening view. */
  onStoryArrive?: () => void
  /**
   * The story is mounted over this page with its map hidden (`cover`), so this map stands in for it
   * until the story map has loaded and fades in over it (`fade`).
   */
  storyHandoff?: 'cover' | 'fade'
  /**
   * Back from a story. The map (still on the story's opening view) snaps to this camera and flies home
   * to the findings, and the page's chrome returns.
   */
  storyRelease?: BriefingMapEnter | 'home' | null
  /**
   * Back from a story: `hold` mounts this page under the story with its map on the story's camera
   * (`from`) and its chrome hidden; `fly` flies the map back to the findings as the chrome returns.
   */
  storyReturn?: { from: BriefingMapEnter; phase: 'hold' | 'fly' } | null
  /** The held map's first load (BriefingMap `onReady`), so the story can dissolve onto it. */
  onStoryReturnReady?: (stage: 'loaded' | 'painted') => void
  reserveComposer?: boolean
  /**
   * Fires on every scroll frame with how far Assets has scrolled in (0 at rest, 1 once it reaches the
   * top bar), so the composer can follow the scroll from the centre to the bottom.
   */
  onAssetsProgress?: (progress: number) => void
  /** Fires with true on every scroll event of the Briefing page, and false once it ends (snap included). */
  onScrollActivity?: (scrolling: boolean) => void
  /** Lays out the findings stage only; the composer dock follows it through the same value. */
  findingsStyle?: FindingsStyle
  /** Which Studio experience the Studio view shows. */
  studioStyle?: StudioStyle
  studioShader?: StudioShader
  /** An alert aurora holds the middle of the findings stage: the greeting and finding step aside, and the carousel waits. */
  alert?: boolean
  /** A toast finding shown in the finding's place until it is dismissed; the carousel waits underneath. */
  findingToast?: ReactNode
  /** The top bar's Briefing / Studio switch; the Studio covers the page under the bar. Uncontrolled when unset. */
  view?: TopBarView
  onViewChange?: (view: TopBarView) => void
  /** Where the Studio page under the bar wants this page's AI bar docked over it, or null. */
  onStudioAskBarChange?: (bar: StudioAskBar | null) => void
  /** Something full-screen sits over the page: the map holds still underneath. */
  covered?: boolean
  /** The loading screen covers the page: the map's columns, the carousel and the introduction wait for it to lift. */
  loading?: boolean
  /** The Briefing map's first load (BriefingMap `onReady`). */
  onMapReady?: (stage: 'loaded' | 'painted') => void
  /** Whether the opaque map fills the viewport, hiding whatever is painted beneath the page. */
  onMapFillsView?: (fills: boolean) => void
}

export function BriefingLanding({
  topBar,
  onTellMeMore,
  onOpenStory,
  onStoryFlight,
  onStoryArrive,
  storyHandoff,
  storyRelease = null,
  storyReturn = null,
  onStoryReturnReady,
  reserveComposer = true,
  onAssetsProgress,
  onScrollActivity,
  findingsStyle = DEFAULT_FINDINGS_STYLE,
  studioStyle = DEFAULT_STUDIO_STYLE,
  studioShader,
  alert = false,
  findingToast = null,
  view: viewProp,
  onViewChange,
  onStudioAskBarChange,
  covered = false,
  loading = false,
  onMapReady,
  onMapFillsView,
}: BriefingLandingProps) {
  const [ownView, setOwnView] = useState<TopBarView>('briefing')
  const view = viewProp ?? ownView
  const inStudio = view === 'studio'
  const inSettings = view === 'settings'
  /** Another view covers the Briefing, which stays mounted under it. */
  const behind = inStudio || inSettings
  const changeView = (next: TopBarView) => {
    if (viewProp === undefined) setOwnView(next)
    onViewChange?.(next)
  }
  const [active, setActive] = useState(0)
  /** The introduction over the zoomed-out map; `entering` while it hands over to the findings. */
  const [intro, setIntro] = useState<'shown' | 'entering' | null>(() =>
    !BRIEFING_INTRO || readIntroSeen() || storyReturn || storyRelease ? null : 'shown',
  )
  /** Remounts the introduction each time the logo brings it back, so it opens on its first view. */
  const [introEpoch, setIntroEpoch] = useState(0)
  const [touring, setTouring] = useState(false)
  const introTimerRef = useRef(0)
  /** The story whose opening view the map is flying to; the page's chrome steps aside meanwhile. */
  const [storyFlight, setStoryFlight] = useState<string | null>(null)
  if (storyRelease && storyFlight) setStoryFlight(null)
  /** The story last opened: the map holds its opening view while the page comes back from it. */
  const [lastStory, setLastStory] = useState(FIRST_STORY)
  const storyOpening = storyOpeningFor(storyFlight ?? lastStory)
  const arrivedRef = useRef(false)
  const [assetsOpen, setAssetsOpen] = useState(false)
  /** Findings style 8 is style 6 with Assets and Apps as a modal over the map instead of a slide past it. */
  const floating = findingsStyle === 8
  /** Findings styles 6 and 8 have no lower sections: Assets and Apps come in from the right instead. */
  const sideways = findingsStyle === 6 || floating
  const [sideAssets, setSideAssets] = useState(false)
  const [addingAsset, setAddingAsset] = useState(false)
  const closeAddAsset = useCallback(() => setAddingAsset(false), [])
  const sideViewRef = useRef<HTMLElement>(null)
  /** Where each asset sits on the Assets grid; dragging a card reorders it, and the edge peek follows. */
  const [boardOrder, setBoardOrder] = useState<readonly string[]>(DEFAULT_BOARD_ORDER)
  const [boardColumns, setBoardColumns] = useState<number>()
  /** The room the edge peek has above the composer, in px; the grid brings in the same cards when it docks. */
  const [peekRoom, setPeekRoom] = useState(0)
  const peekEdge = useMemo(
    () =>
      floating
        ? { room: peekRoom, min: FLOATING_PEEK_CARDS_MIN, partial: FLOATING_PEEK_PARTIAL }
        : { room: peekRoom, min: PEEK_CARDS_MIN },
    [peekRoom, floating],
  )
  const samplerRef = useRef<(() => Promise<ImageData | null>) | null>(null)
  const onMapSampler = useCallback((sample: (() => Promise<ImageData | null>) | null) => {
    samplerRef.current = sample
  }, [])
  /** Findings style 7 keeps Assets in a panel beside the findings; expanding it covers them with Assets and Apps. */
  const paneled = findingsStyle === 7
  const [panelOpen, setPanelOpen] = useState(false)
  const away = (sideways && sideAssets) || (paneled && panelOpen)
  /** Styles 6 and 7 have no lower sections to scroll to. */
  const lowerless = sideways || paneled
  /** Previous and next sit beside the dots instead of at the stage's edges. */
  const dotArrows = findingsStyle === 5 || lowerless
  /** The asset stack has flown into the grid's column: the grid's own cards take over and the rest follow. */
  const [landed, setLanded] = useState(false)
  const peekRef = useRef<HTMLDivElement>(null)
  const peekFadeRef = useRef<HTMLDivElement>(null)
  const sideGridRef = useRef<HTMLDivElement>(null)
  const flightRef = useRef<Animation | null>(null)
  const rewindRef = useRef(0)
  const [votes, setVotes] = useState<Record<string, 'up' | 'down' | null>>({})
  const rootRef = useRef<HTMLDivElement>(null)
  const pageRef = useRef<HTMLDivElement>(null)
  const lowerRef = useRef<HTMLDivElement>(null)
  /** The first section after Assets: Agents, or Apps while Agents is hidden. */
  const afterAssetsRef = useRef<HTMLElement>(null)
  const [assetsPlay, setAssetsPlay] = useState(false)
  const mapRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = mapRef.current
    if (!el || !onMapFillsView) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        const view = entry.rootBounds
        const seen = entry.intersectionRect
        onMapFillsView(view !== null && seen.width >= view.width - 1 && seen.height >= view.height - 1)
      },
      { threshold: MAP_FILL_THRESHOLDS },
    )
    observer.observe(el)
    return () => {
      observer.disconnect()
      onMapFillsView(false)
    }
  }, [onMapFillsView])
  const barRef = useRef<HTMLElement | null>(null)
  const progressRef = useRef(onAssetsProgress)
  const scrollActivityRef = useRef(onScrollActivity)
  const [autoplay] = useState(() => !window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  /** The pointer (or keyboard focus) is on the finding: autoplay holds until it leaves. */
  const [held, setHeld] = useState(false)

  const stop = FEED_STOPS[active]

  /** Style 8 with a chart on top: where the chart starts, so the map turns its scene above it. */
  const charted = floating && Boolean(stop.chart)
  /**
   * Each finding's last chart top, for while the previous finding is still on screen: the map flies as
   * soon as the finding changes, so it frames clear of a chart that hasn't been laid out yet.
   */
  const chartTopsRef = useRef(new Map<string, number>())
  const readChartTop = useCallback(() => {
    const mapEl = mapRef.current
    const chart = mapEl?.parentElement?.querySelector<HTMLElement>(
      `[data-chart="true"][data-stop="${stop.id}"] > :first-child`,
    )
    const tops = chartTopsRef.current
    if (!mapEl || !chart) return tops.get(stop.id) ?? [...tops.values()].at(-1) ?? null
    const top = Math.round(layoutTop(chart) - layoutTop(mapEl))
    tops.set(stop.id, top)
    return top
  }, [stop.id])
  const [chartCheck, setChartCheck] = useState(0)
  useEffect(() => {
    const stage = mapRef.current?.parentElement
    if (!charted || !stage) return
    const recheck = () => setChartCheck((count) => count + 1)
    /* In case the finding is laid out late, as on a fresh load behind the page's intro. */
    const settle = [400, 1200, 3000].map((delay) => window.setTimeout(recheck, delay))
    const observer = new ResizeObserver(recheck)
    observer.observe(stage)
    return () => {
      settle.forEach((timer) => window.clearTimeout(timer))
      observer.disconnect()
    }
  }, [charted, stop.id])

  const returnHeld = storyReturn?.phase === 'hold'
  /** The map is flying into the story, or holding that view underneath it. */
  const opening = storyFlight !== null && !storyRelease && !returnHeld
  const mapPlace = useMemo(() => {
    if (opening || returnHeld) return storyOpening.place
    if (intro === 'shown') return INTRO_PLACE
    for (let index = active; index >= 0; index -= 1) {
      const place = FEED_STOPS[index].place
      if (place) return BRIEFING_PLACES[place]
    }
    return HOME_PLACE
  }, [active, opening, returnHeld, storyOpening, intro])

  const enterStory = useCallback(
    (storyId: string) => {
      if (storyFlight) return
      setLastStory(storyId)
      if (!onStoryFlight || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        onOpenStory?.(storyId)
        return
      }
      arrivedRef.current = false
      setStoryFlight(storyId)
      onStoryFlight(storyId)
    },
    [onOpenStory, onStoryFlight, storyFlight],
  )

  const arriveAtStory = useCallback(() => {
    if (!storyFlight || arrivedRef.current) return
    arrivedRef.current = true
    onStoryArrive?.()
  }, [onStoryArrive, storyFlight])

  /** Lands the flight even if the map never reports its arrival (no token, or the flight was cut short). */
  useEffect(() => {
    if (!storyFlight) return
    const timer = window.setTimeout(arriveAtStory, STORY_FLIGHT_FALLBACK_MS)
    return () => window.clearTimeout(timer)
  }, [storyFlight, arriveAtStory])

  const syncPage = useCallback(() => {
    const page = pageRef.current
    if (!page) return
    const top = page.scrollTop
    const open = top > ASSETS_OPEN_PX
    setAssetsOpen((current) => (current === open ? current : open))
    const lower = lowerRef.current
    const next = afterAssetsRef.current
    if (!lower || !next) {
      rootRef.current?.style.setProperty('--assets-t', '0')
      return
    }
    const height = page.clientHeight
    const bar = barRef.current?.offsetHeight ?? 0
    const assetsEnd = lower.offsetTop + next.offsetTop - height
    const blendFrom = Math.max(lower.offsetTop - bar, assetsEnd)
    const blendTo = lower.offsetTop + next.offsetTop
    const blend = Math.min(1, Math.max(0, (top - blendFrom) / Math.max(1, blendTo - blendFrom)))
    rootRef.current?.style.setProperty('--agents-t', blend.toFixed(3))
    const reveal = Math.min(1, Math.max(0, top / Math.max(1, lower.offsetTop - bar)))
    rootRef.current?.style.setProperty('--assets-t', reveal.toFixed(3))
    progressRef.current?.(reveal)
    const assetsTop = lower.offsetTop - top
    setAssetsPlay((current) => {
      if (assetsTop > height * ASSETS_RESET_AT) return false
      if (assetsTop < height * ASSETS_PLAY_AT) return true
      return current
    })
  }, [])

  const stepFeed = useCallback((delta: number) => {
    setActive((index) => (index + delta + FEED_STOPS.length) % FEED_STOPS.length)
  }, [])

  useEffect(() => {
    progressRef.current = onAssetsProgress
    scrollActivityRef.current = onScrollActivity
  }, [onAssetsProgress, onScrollActivity])

  useEffect(() => () => progressRef.current?.(0), [])

  const pagingRef = useRef({ frame: 0, to: null as number | null, locked: false, lastWheel: 0, wheel: 0 })

  /** Section tops: the findings, Assets under the bar, then every later section by its bottom edge. */
  const sectionStops = useCallback(() => {
    const page = pageRef.current
    const lower = lowerRef.current
    if (!page || !lower) return [0]
    const max = page.scrollHeight - page.clientHeight
    const stops = [0, lower.offsetTop - (barRef.current?.offsetHeight ?? 0)]
    for (let section = afterAssetsRef.current as Element | null; section; section = section.nextElementSibling) {
      if (!(section instanceof HTMLElement)) continue
      stops.push(lower.offsetTop + section.offsetTop + section.offsetHeight - page.clientHeight)
    }
    return stops
      .map((stop) => Math.min(max, Math.max(0, stop)))
      .sort((a, b) => a - b)
      .filter((stop, index, all) => index === 0 || stop - all[index - 1] > 2)
  }, [])

  const glideTo = useCallback((target: number) => {
    const page = pageRef.current
    if (!page) return
    const paging = pagingRef.current
    window.cancelAnimationFrame(paging.frame)
    const from = page.scrollTop
    const distance = target - from
    if (Math.abs(distance) < 1 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      page.scrollTop = target
      paging.to = null
      return
    }
    const pages = Math.abs(distance) / Math.max(1, page.clientHeight)
    const duration = Math.min(PAGE_GLIDE_MAX_MS, PAGE_GLIDE_MS + (pages - 1) * 260)
    const start = performance.now()
    paging.to = target
    scrollActivityRef.current?.(true)
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration)
      page.scrollTop = from + distance * easeInOutCubic(t)
      if (t < 1) {
        paging.frame = window.requestAnimationFrame(tick)
        return
      }
      paging.to = null
      scrollActivityRef.current?.(false)
    }
    paging.frame = window.requestAnimationFrame(tick)
  }, [])

  const stepSection = useCallback(
    (direction: 1 | -1) => {
      const page = pageRef.current
      if (!page) return
      const stops = sectionStops()
      const from = pagingRef.current.to ?? page.scrollTop
      const next =
        direction > 0 ? stops.find((stop) => stop > from + 2) : [...stops].reverse().find((stop) => stop < from - 2)
      if (next !== undefined) glideTo(next)
    },
    [glideTo, sectionStops],
  )

  /** After a touch drag or scrollbar drag, glide to the nearest section. */
  const settlePage = useCallback(() => {
    const page = pageRef.current
    if (!page || pagingRef.current.to !== null) return
    const top = page.scrollTop
    const nearest = sectionStops().reduce((best, stop) => (Math.abs(stop - top) < Math.abs(best - top) ? stop : best))
    if (Math.abs(nearest - top) > 2) glideTo(nearest)
  }, [glideTo, sectionStops])

  useEffect(() => {
    const paging = pagingRef.current
    return () => window.cancelAnimationFrame(paging.frame)
  }, [])

  const showAssets = useCallback(() => {
    const lower = lowerRef.current
    if (lower) glideTo(lower.offsetTop - (barRef.current?.offsetHeight ?? 0))
  }, [glideTo])

  /*
   * Wheels page between sections with an eased glide (one gesture, one section), except where an inner
   * scroller (the Assets grid) can still move. Keep wheels away from the map (it would zoom) unless it
   * is a pinch.
   */
  useEffect(() => {
    const root = rootRef.current
    const page = pageRef.current
    if (!root || !page) return
    const onWheel = (event: WheelEvent) => {
      const target = event.target instanceof Element ? event.target : null
      if (target && barRef.current?.contains(target)) return
      // Surfaces that zoom or pan on the wheel themselves, such as the Studio's context graph.
      if (target?.closest('[data-own-wheel]')) return
      if (event.ctrlKey && target && mapRef.current?.contains(target)) return
      event.stopPropagation()
      if (event.ctrlKey || !target || !page.contains(target) || innerScrolls(target, page, event.deltaY)) return
      event.preventDefault()
      const paging = pagingRef.current
      const now = performance.now()
      const gap = now - paging.lastWheel
      paging.lastWheel = now
      if (paging.to !== null) return
      if (gap > WHEEL_GESTURE_GAP_MS) {
        paging.locked = false
        paging.wheel = 0
      }
      if (paging.locked) return
      paging.wheel += event.deltaY * (event.deltaMode === 1 ? 16 : 1)
      if (Math.abs(paging.wheel) < WHEEL_STEP_PX) return
      paging.locked = true
      stepSection(paging.wheel > 0 ? 1 : -1)
      paging.wheel = 0
    }
    root.addEventListener('wheel', onWheel, { capture: true, passive: false })
    return () => root.removeEventListener('wheel', onWheel, { capture: true })
  }, [stepSection])

  useEffect(() => {
    const page = pageRef.current
    if (!page) return
    const onKey = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.altKey || event.metaKey || event.ctrlKey) return
      const target = event.target instanceof HTMLElement ? event.target : null
      const onPage = !target || target === document.body || page.contains(target)
      if (!onPage || target?.isContentEditable || target?.closest('input, textarea, select')) return
      if (event.key === ' ' && target && target !== document.body && target.closest('button, a')) return
      const keys: Record<string, 1 | -1 | 'first' | 'last'> = {
        ArrowDown: 1,
        PageDown: 1,
        ArrowUp: -1,
        PageUp: -1,
        Home: 'first',
        End: 'last',
        ' ': event.shiftKey ? -1 : 1,
      }
      const move = keys[event.key]
      if (move === undefined) return
      event.preventDefault()
      if (move === 'first' || move === 'last') {
        const stops = sectionStops()
        glideTo(move === 'first' ? stops[0] : stops[stops.length - 1])
      } else stepSection(move)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [glideTo, sectionStops, stepSection])

  const [frame, setFrame] = useState<{ bar: number; page: number } | null>(null)
  useLayoutEffect(() => {
    const bar = barRef.current
    const page = pageRef.current
    if (!bar || !page) return
    const measure = () => {
      const next = { bar: bar.offsetHeight, page: page.clientHeight }
      setFrame((current) => (current?.bar === next.bar && current.page === next.page ? current : next))
    }
    measure()
    const resize = new ResizeObserver(measure)
    resize.observe(bar)
    resize.observe(page)
    return () => resize.disconnect()
  }, [])

  useEffect(() => {
    syncPage()
  }, [frame, findingsStyle, syncPage])

  /** Without lower sections the page leaves its findings only while Assets and Apps cover them. */
  useEffect(() => {
    if (lowerless) progressRef.current?.(away ? 1 : 0)
  }, [lowerless, away])

  /**
   * The Assets grid's column hugs its cards and the summary takes the rest, so the cards come from the
   * view's width less the summary's minimum, the paddings and the gap between them.
   */
  useLayoutEffect(() => {
    const grid = sideGridRef.current
    const view = sideViewRef.current
    if (!grid || !view) return
    const wrap = grid.firstElementChild
    const measure = () => {
      /* Style 8's grid pads its end less the scrollbar's gutter, to match the modal's start padding. */
      const gutter = floating ? grid.offsetWidth - grid.clientWidth : 0
      if (floating) view.style.setProperty('--side-gutter', `${gutter}px`)
      const box = getComputedStyle(view)
      const inset = wrap ? parseFloat(getComputedStyle(wrap).paddingInlineEnd || '0') : 0
      const room =
        view.clientWidth -
        parseFloat(box.paddingInlineStart || '0') -
        parseFloat(box.columnGap || '0') -
        SIDE_INTRO_MIN -
        inset -
        gutter
      const fit = boardColumnsFor(room, floating ? ROOMY_BOARD_CELL : BOARD_CELL)
      setBoardColumns(floating ? Math.min(FLOATING_BOARD_COLUMNS, fit) : fit)
    }
    measure()
    const resize = new ResizeObserver(measure)
    resize.observe(view)
    if (wrap) resize.observe(wrap)
    return () => resize.disconnect()
  }, [sideways, floating])

  /**
   * Sizes the edge peek to the Assets grid, so the flight between them only moves it, and finds its room
   * above the composer, where its whole cards sit centred (--peek-shift). The modal's peek stays level
   * with its grid instead, so opening it only slides the cards across.
   */
  useLayoutEffect(() => {
    const peek = peekRef.current
    const grid = sideGridRef.current
    const view = sideViewRef.current
    const board = grid?.querySelector<HTMLElement>('[data-asset-board]')
    const stack = peek?.querySelector<HTMLElement>('[data-asset-board]')
    if (!peek || !grid || !view || !board || !stack) return
    const fit = () => {
      const slot = board.getBoundingClientRect()
      const box = view.getBoundingClientRect()
      const top = slot.top - box.top + view.offsetTop + grid.scrollTop
      peek.style.setProperty('--peek-top', `${top}px`)
      peek.style.setProperty('--peek-w', `${slot.width}px`)
      const vars = getComputedStyle(peek)
      const modalUnder = parseFloat(vars.getPropertyValue('--side-modal-under'))
      const under = Number.isNaN(modalUnder)
        ? (parseFloat(vars.getPropertyValue('--side-composer')) || 0) + PEEK_COMPOSER_GAP
        : modalUnder
      const height = peek.offsetParent?.clientHeight ?? window.innerHeight
      const room = Math.max(0, height - top - under)
      setPeekRoom(room)
      peek.style.setProperty('--peek-room', `${room}px`)
      const shift = floating ? 0 : Math.max(0, (room - stack.offsetHeight) / 2)
      peek.style.setProperty('--peek-shift', `${shift}px`)
      const fade = peekFadeRef.current
      if (fade) {
        fade.style.setProperty('--peek-edge', `${top + shift + room}px`)
        fade.style.setProperty('--peek-w', `${slot.width}px`)
      }
    }
    fit()
    const resize = new ResizeObserver(fit)
    resize.observe(grid)
    resize.observe(board)
    resize.observe(stack)
    return () => resize.disconnect()
  }, [sideways, floating])

  /**
   * Flies the asset stack into the grid (or back out) while the stage and the view slide past. Opening
   * tints the Assets view with the map it slides in over, as the map looks right now.
   */
  const flyBoard = useCallback((open: boolean) => {
    if (open) {
      samplerRef.current?.().then((pixels) => {
        const palette = pixels && paletteFromPixels(pixels)
        const view = sideViewRef.current
        if (!palette || !view) return
        view.style.setProperty('--side-bg-top', palette.top)
        view.style.setProperty('--side-bg-bottom', palette.bottom)
        view.style.setProperty('--side-bg-accent', palette.accent)
      })
    }
    setSideAssets(open)
    setLanded(false)
    const current = flightRef.current
    if (current?.playState === 'running') {
      current.reverse()
      current.onfinish = open ? () => setLanded(true) : () => current.cancel()
      return
    }
    current?.cancel()
    const peek = peekRef.current
    const grid = sideGridRef.current
    const board = grid?.querySelector<HTMLElement>('[data-asset-board]')
    const view = sideViewRef.current
    if (open && grid) grid.scrollTop = 0
    if (!peek || !grid || !board || !view || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      if (open) setLanded(true)
      return
    }
    const slot = board.getBoundingClientRect()
    const box = view.getBoundingClientRect()
    const x = slot.left - box.left + view.offsetLeft - peek.offsetLeft
    const y = slot.top - box.top + view.offsetTop - peek.offsetTop
    const docked = `translate(${x}px, ${y}px)`
    const flight = peek.animate(
      open ? [{ transform: 'none' }, { transform: docked }] : [{ transform: docked }, { transform: 'none' }],
      { duration: SIDE_SLIDE_MS, easing: SIDE_SLIDE_EASE, fill: 'forwards' },
    )
    flight.onfinish = open ? () => setLanded(true) : () => flight.cancel()
    flightRef.current = flight
  }, [])

  /** Closing a scrolled grid scrolls it back to its first cards first, so the stack flies out from the top. */
  const flyAssets = useCallback(
    (open: boolean) => {
      window.cancelAnimationFrame(rewindRef.current)
      const grid = sideGridRef.current
      if (open || !grid || grid.scrollTop <= 0) {
        flyBoard(open)
        return
      }
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        grid.scrollTop = 0
        flyBoard(false)
        return
      }
      const from = grid.scrollTop
      const duration = Math.min(REWIND_MAX_MS, Math.max(REWIND_MIN_MS, from * REWIND_MS_PER_PX))
      const start = performance.now()
      const step = (now: number) => {
        const t = Math.min(1, (now - start) / duration)
        grid.scrollTop = from * (1 - easeInOutCubic(t))
        if (t < 1) rewindRef.current = window.requestAnimationFrame(step)
        else flyBoard(false)
      }
      rewindRef.current = window.requestAnimationFrame(step)
    },
    [flyBoard],
  )

  useEffect(
    () => () => {
      window.cancelAnimationFrame(rewindRef.current)
      flightRef.current?.cancel()
    },
    [],
  )

  /** Escape leaves the modal, unless the Add Assets picker is over it. */
  useEffect(() => {
    if (!floating || !sideAssets || addingAsset) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || event.defaultPrevented) return
      flyAssets(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [floating, sideAssets, addingAsset, flyAssets])

  const enterPlatform = useCallback(() => {
    markIntroSeen()
    setIntro('entering')
    window.clearTimeout(introTimerRef.current)
    introTimerRef.current = window.setTimeout(() => {
      setIntro(null)
      setTouring(true)
    }, INTRO_ENTER_MS)
  }, [])

  /** The logo: the page steps aside and the map zooms out to Dubai under the introduction. */
  const showIntro = useCallback(() => {
    if (intro === 'shown') return
    window.clearTimeout(introTimerRef.current)
    setTouring(false)
    if (sideAssets) flyAssets(false)
    setIntroEpoch((epoch) => epoch + 1)
    setIntro('shown')
  }, [intro, sideAssets, flyAssets])

  useEffect(() => () => window.clearTimeout(introTimerRef.current), [])

  const introShown = intro === 'shown'
  const blurred = !stop.place || !!findingToast
  const mapBlurred = blurred && !opening && !returnHeld && !introShown
  const storyState = storyRelease
    ? 'back'
    : storyFlight
      ? (storyHandoff ?? 'flight')
      : storyReturn
        ? returnHeld
          ? 'return'
          : 'back'
        : undefined

  return (
    <div
      ref={rootRef}
      className={styles.root}
      data-findings-style={findingsStyle}
      data-alert={alert}
      data-story={storyState}
      data-intro={intro ?? undefined}
      inert={opening || returnHeld}
      style={{
        ['--feed-pad' as string]: reserveComposer ? '106px' : '48px',
        ...(frame
          ? {
              ['--briefing-bar-h' as string]: `${frame.bar}px`,
              ['--briefing-page-h' as string]: `${frame.page}px`,
            }
          : null),
      }}
    >
      <header ref={barRef} className={`${home.nav} ${styles.bar}`}>
        <LandingTopBar
          variant={topBar}
          workspaceInLogo
          showWorkspace={false}
          briefingTab
          view={view}
          onViewChange={changeView}
          partnerLogo={PARTNER_LOGO}
          brand={TOP_BAR_BRAND}
          logoOnly={BRIEFING_INTRO && !inSettings}
          onLogoClick={BRIEFING_INTRO ? showIntro : undefined}
        />
      </header>
      {inStudio ? (
        <Suspense fallback={null}>
          <StudioView scenario={studioStyle} shader={studioShader} onAskBarChange={onStudioAskBarChange} />
        </Suspense>
      ) : null}
      {inSettings ? (
        <Suspense fallback={null}>
          <PlatformSettings shader={studioShader ?? DEFAULT_STUDIO_SHADER} />
        </Suspense>
      ) : null}
      <div
        ref={pageRef}
        className={styles.page}
        inert={behind}
        onScroll={() => {
          syncPage()
          onScrollActivity?.(true)
        }}
        onScrollEnd={() => {
          if (pagingRef.current.to !== null) return
          onScrollActivity?.(false)
          settlePage()
        }}
      >
        <div className={styles.stage} data-away={away} inert={away || introShown}>
          <div ref={mapRef} className={`${styles.map}${mapBlurred ? ` ${styles.mapBlur}` : ''}`} aria-hidden>
            <BriefingMap
              place={mapPlace}
              blank={mapBlurred || loading}
              focusRight={findingsStyle === 2 || findingsStyle === 5}
              focusLow={findingsStyle === 8}
              chartTop={charted ? readChartTop : null}
              chartCheck={chartCheck}
              enter={opening ? storyOpening.enter : null}
              onArrive={arriveAtStory}
              align={storyRelease && storyRelease !== 'home' ? storyRelease : null}
              start={returnHeld ? storyReturn.from : null}
              onReady={storyReturn ? onStoryReturnReady : onMapReady}
              onSampler={onMapSampler}
              paused={behind || covered}
            />
          </div>
          <div className={styles.scrim} aria-hidden />
          <div className={styles.fadeBlur} aria-hidden />
          <div className={styles.sidePanel} aria-hidden />
          <ConversationalBubble
            stop={stop}
            findingsStyle={findingsStyle}
            frozen={assetsOpen || away || storyState !== undefined || introShown}
            vote={votes[stop.id] ?? null}
            onVote={(value) =>
              setVotes((prev) => ({
                ...prev,
                [stop.id]: prev[stop.id] === value ? null : value,
              }))
            }
            onTellMeMore={onTellMeMore}
            onOpenStory={enterStory}
            toast={findingToast}
            onHoldChange={setHeld}
            controls={
              <FeedCarousel
                count={FEED_STOPS.length}
                active={active}
                running={
                  autoplay &&
                  !behind &&
                  !covered &&
                  !loading &&
                  /* Command Board, in every style (style 8's modal too), freezes the finding under it, so
                     closing the board returns to the finding that was there when it opened. */
                  !held &&
                  !away &&
                  !assetsOpen &&
                  !alert &&
                  !findingToast &&
                  !opening &&
                  !storyRelease &&
                  !storyReturn &&
                  !intro &&
                  !touring
                }
                onSelect={setActive}
                onStep={stepFeed}
                arrows={dotArrows}
              />
            }
          />
          {dotArrows ? null : (
            <>
              <button
                type="button"
                className={`${styles.edgeArrow} ${styles.edgeArrowPrevious}`}
                aria-label="Previous finding"
                onClick={() => stepFeed(-1)}
              >
                <ArrowLeft size={20} weight="regular" aria-hidden />
              </button>
              <button
                type="button"
                className={`${styles.edgeArrow} ${styles.edgeArrowNext}`}
                aria-label="Next finding"
                onClick={() => stepFeed(1)}
              >
                <ArrowRight size={20} weight="regular" aria-hidden />
              </button>
            </>
          )}
        </div>
        {sideways ? (
          <>
            {floating ? (
              <div className={styles.sideScrim} data-shown={away} aria-hidden onClick={() => flyAssets(false)} />
            ) : null}
            <AssetsAppsView
              shown={away}
              landed={landed}
              viewRef={sideViewRef}
              gridRef={sideGridRef}
              order={boardOrder}
              columns={boardColumns}
              roomy={floating}
              edge={peekEdge}
              onReorder={setBoardOrder}
              onBack={() => flyAssets(false)}
              onOpenApp={(storyId) => {
                flyAssets(false)
                enterStory(storyId)
              }}
              tools={floating ? { onAddAssets: () => setAddingAsset(true) } : undefined}
            />
            {addingAsset ? (
              <Suspense fallback={null}>
                <AssetsPickerModal onClose={closeAddAsset} />
              </Suspense>
            ) : null}
            <div
              ref={peekRef}
              className={styles.assetPeek}
              data-away={away}
              data-landed={away && landed}
              data-tour="board"
              inert={away || introShown}
              role="button"
              tabIndex={0}
              aria-label="Open Assets and Apps"
              onClick={() => flyAssets(true)}
              onKeyDown={(event) => {
                if (event.key !== 'Enter' && event.key !== ' ') return
                event.preventDefault()
                flyAssets(true)
              }}
            >
              <BriefingAssetBoard order={boardOrder} columns={boardColumns} roomy={floating} edge={peekEdge} preview />
            </div>
            <div ref={peekFadeRef} className={styles.peekFade} data-away={away} aria-hidden>
              <span />
              <span />
              <span />
            </div>
          </>
        ) : paneled ? (
          <AssetsPanel open={panelOpen} onToggle={() => setPanelOpen((value) => !value)} />
        ) : (
          <div ref={lowerRef} className={styles.lower}>
            <div className={styles.lowerBg} aria-hidden />
            <AssetsSheet open={assetsOpen} play={assetsPlay} onOpen={showAssets} />
            {SHOW_AGENTS ? <AgentsSection sectionRef={afterAssetsRef} /> : null}
            <AppsSection sectionRef={SHOW_AGENTS ? undefined : afterAssetsRef} />
          </div>
        )}
      </div>
      {intro !== null || introEpoch > 0 ? (
        <BriefingIntro
          key={introEpoch}
          shown={introShown && !inSettings && !loading}
          delay={introEpoch > 0 ? INTRO_RETURN_DELAY_MS : INTRO_FIRST_DELAY_MS}
          onEnter={enterPlatform}
        />
      ) : null}
      {touring ? <BriefingTour rootRef={rootRef} steps={TOUR_STEPS} onClose={() => setTouring(false)} /> : null}
    </div>
  )
}

function ConversationalBubble({
  stop,
  findingsStyle,
  frozen,
  vote,
  onVote,
  onTellMeMore,
  onOpenStory,
  controls,
  toast,
  onHoldChange,
}: {
  stop: FeedStop
  findingsStyle: FindingsStyle
  /**
   * Stops following the composer, so the bubble scrolls away with the stage while the composer docks,
   * or holds its place while a story is over the page and the composer belongs to it.
   */
  frozen: boolean
  vote: 'up' | 'down' | null
  onVote: (value: 'up' | 'down') => void
  onTellMeMore?: (item: LandingTellMeMorePayload) => void
  onOpenStory?: (storyId: string) => void
  controls: ReactNode
  /** Replaces the carousel and finding while it is up; they stay mounted underneath so nothing re-measures. */
  toast: ReactNode
  /** True while the mouse is in HOLD_ZONE around the finding and controls, or keyboard focus is inside. */
  onHoldChange: (held: boolean) => void
}) {
  const innerRef = useRef<HTMLDivElement>(null)
  const chatDockRef = useRef<HTMLDivElement>(null)
  const holdRef = useRef(onHoldChange)
  useLayoutEffect(() => {
    holdRef.current = onHoldChange
  })

  // The dock is click-through so the map stays interactive, so hover is a hit test against its content's box.
  useEffect(() => {
    const dock = chatDockRef.current
    if (!dock) return
    let hovered = false
    let focused = false
    let held = false
    const sync = () => {
      if (held === (hovered || focused)) return
      held = hovered || focused
      holdRef.current(held)
    }
    const move = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return
      let top = Infinity
      let right = -Infinity
      let bottom = -Infinity
      let left = Infinity
      for (const child of dock.children) {
        const rect = child.getBoundingClientRect()
        if (rect.width === 0 || rect.height === 0 || getComputedStyle(child).visibility === 'hidden') continue
        top = Math.min(top, rect.top)
        right = Math.max(right, rect.right)
        bottom = Math.max(bottom, rect.bottom)
        left = Math.min(left, rect.left)
      }
      hovered =
        event.clientX >= left - HOLD_ZONE.x &&
        event.clientX <= right + HOLD_ZONE.x &&
        event.clientY >= Math.min(top - HOLD_ZONE.top, bottom - HOLD_ZONE.reach) &&
        event.clientY <= bottom + HOLD_ZONE.bottom
      sync()
    }
    const leave = () => {
      hovered = false
      sync()
    }
    const focusIn = (event: FocusEvent) => {
      focused = event.target instanceof Element && event.target.matches(':focus-visible')
      sync()
    }
    const focusOut = (event: FocusEvent) => {
      if (event.relatedTarget instanceof Node && dock.contains(event.relatedTarget)) return
      focused = false
      sync()
    }
    window.addEventListener('pointermove', move, { passive: true })
    document.documentElement.addEventListener('pointerleave', leave)
    dock.addEventListener('focusin', focusIn)
    dock.addEventListener('focusout', focusOut)
    return () => {
      window.removeEventListener('pointermove', move)
      document.documentElement.removeEventListener('pointerleave', leave)
      dock.removeEventListener('focusin', focusIn)
      dock.removeEventListener('focusout', focusOut)
      if (held) holdRef.current(false)
    }
  }, [])
  const [shown, setShown] = useState(stop)
  const [height, setHeight] = useState<number | null>(null)
  const [fading, setFading] = useState(false)
  const [dock, setDock] = useState<{ top: number; under: number; height: number } | null>(null)
  useEffect(() => {
    if (frozen) return
    const hub = document.querySelector('[data-lc-hub-chat]')
    const box = hub?.querySelector('form[data-stage]')
    if (!box) return
    let frame = 0
    let follow = 0
    const place = () => {
      const rect = box.getBoundingClientRect()
      if (rect.height === 0) return
      const next = {
        top: window.innerHeight - rect.top,
        under: window.innerHeight - rect.bottom,
        height: rect.height,
      }
      setDock((current) =>
        current?.top === next.top && current.under === next.under && current.height === next.height ? current : next,
      )
    }
    const track = () => {
      window.cancelAnimationFrame(frame)
      let frames = 0
      const tick = () => {
        if (follow !== followId) return
        place()
        frames += 1
        if (frames < 30) frame = window.requestAnimationFrame(tick)
      }
      frame = window.requestAnimationFrame(tick)
    }
    let followId = 0
    const startFollow = () => {
      followId += 1
      follow = followId
      track()
    }
    place()
    startFollow()
    const resize = new ResizeObserver(place)
    resize.observe(box)
    const stage = new MutationObserver(startFollow)
    stage.observe(box, { attributes: true, attributeFilter: ['data-stage'] })
    window.addEventListener('resize', place)
    return () => {
      followId += 1
      window.cancelAnimationFrame(frame)
      resize.disconnect()
      stage.disconnect()
      window.removeEventListener('resize', place)
    }
  }, [frozen, findingsStyle])

  useEffect(() => {
    if (stop.id === shown.id) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduce) {
      setShown(stop)
      return
    }
    setFading(true)
    const timer = window.setTimeout(() => {
      setShown(stop)
      setFading(false)
    }, FINDING_FADE_MS)
    return () => window.clearTimeout(timer)
  }, [shown.id, stop])

  useLayoutEffect(() => {
    const inner = innerRef.current
    if (!inner) return
    const sync = (next: number) => setHeight((current) => (current === next ? current : next))
    sync(inner.offsetHeight)
    // Rounded up: `offsetHeight` rounds down, and the bottom-aligned body would lose its top sub-pixel to the clip.
    const resize = new ResizeObserver(([entry]) => sync(Math.ceil(entry.borderBoxSize[0].blockSize)))
    resize.observe(inner)
    return () => resize.disconnect()
  }, [])

  const askGreeting = findingsStyle === 2 || findingsStyle === 3 || findingsStyle === 4 || findingsStyle === 5
  const navAbove = findingsStyle === 5

  return (
    <div
      className={styles.dockLayer}
      style={
        dock
          ? ({
              ['--dock-top' as string]: `${dock.top}px`,
              ['--dock-under' as string]: `${dock.under}px`,
              ['--dock-h' as string]: `${dock.height}px`,
            } as CSSProperties)
          : undefined
      }
    >
      {askGreeting ? (
        <p className={styles.askGreeting}>
          Good morning, {GREETING_NAME},
          <br />
          {findingsStyle === 4 ? 'what would you like to explore today?' : 'how can I help you today?'}
        </p>
      ) : null}
      <div ref={chatDockRef} className={styles.chatDock} data-toast={toast ? 'true' : undefined}>
        {navAbove ? <div className={styles.findingNav}>{controls}</div> : null}
        <div className={styles.findingRow}>
          <div className={styles.bubble} style={height != null ? { height } : undefined}>
            <div ref={innerRef} className={`${styles.bubbleBody}${fading ? ` ${styles.bubbleFade}` : ''}`}>
              <FindingBody
                stop={shown}
                vote={vote}
                onVote={onVote}
                onTellMeMore={onTellMeMore}
                onOpenStory={onOpenStory}
              />
            </div>
          </div>
          {navAbove ? null : <div className={styles.findingControls}>{controls}</div>}
        </div>
        {toast ? <div className={styles.toastSlot}>{toast}</div> : null}
      </div>
    </div>
  )
}
