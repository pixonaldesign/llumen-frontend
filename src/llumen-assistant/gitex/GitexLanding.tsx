/**
 * The GITEX landing: a dashboard of assets around Dubai's map, with the apps down the right. The map is
 * the Urban Development story's first page, shown through its cell; the first app's View opens that
 * story by opening the cell out to the whole screen while everything else steps aside, so the story
 * arrives over the very map it starts on. Back from the story, the map closes into its cell again.
 */
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { MapTrifold } from '@phosphor-icons/react'
import { AppAssetCard } from '../landing/BriefingAssetBoard'
import { AssetCard } from '../landing/BriefingAssets'
import assetStyles from '../landing/BriefingAssets.module.css'
import { useAppMenu } from '../landing/briefingAppData'
import type { BriefingAsset } from '../landing/briefingAssetData'
import { landingAssets } from '../landing/landingAssets'
import { LandingTopBar } from '../landing/LandingTopBar'
import home from '../landing/LandingHome.module.css'
import type { TopBarVariant } from '../prototypeChrome'
import type { StoryMapView } from '../story/StoryMap'
import { GitexMap, type GitexMapHandle } from './GitexMap'
import { GITEX_APPS, GITEX_LANDING_ASSETS } from './gitexLandingData'
import { DENSITY_RAMP } from './gitexMapLayers'
import { DEFAULT_FILTERS } from './gitexStats'
import { GITEX_STORY } from './gitexStory'
import { sidebarMapPadding } from './gitexStoryLayout'
import { MapClip, type ClipRect } from './MapClip'
import styles from './GitexLanding.module.css'

const PARTNER_LOGO = { src: landingAssets.dmLogo, alt: 'Dubai Municipality' }
const CARD_STAGGER_MS = 70
/** The cell opening out to the whole screen (MapClip). */
const OPEN_MS = 760
/** The map flying home into its cell, back from the story; keep in step with STORY_RETURN_MS. */
const RETURN_MS = 1400
/** Matches the asset cards' corners. */
const CELL_RADIUS = 20
/** Room the camera keeps inside the cell: its title above, its legend below. */
const CELL_PAD = { top: 56, right: 20, bottom: 56, left: 20 }
/** The cell the page camera was framed in (1440×900); smaller cells zoom out to keep the same view. */
const REFERENCE_CELL = { width: 684, height: 556 }
const NO_GROUPS: ReadonlySet<string> = new Set()

const PAGE = GITEX_STORY.pages[0]

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

export type GitexLandingProps = {
  topBar: TopBarVariant
  onOpenStory?: (storyId: string) => void
  /** The first app's View has started opening the map out. With this set, the parent opens the story. */
  onStoryFlight?: (storyId: string) => void
  /** The map fills the screen on the story's opening view. */
  onStoryArrive?: () => void
  /** The story is mounted over this page with its map hidden (`cover`), then fading in over this one (`fade`). */
  storyHandoff?: 'cover' | 'fade'
  /** Back from a story: the map takes over from the story's camera and closes into its cell. */
  storyRelease?: StoryMapView | 'home' | null
  /** Whether the opaque map fills the viewport, hiding whatever is painted beneath the page. */
  onMapFillsView?: (fills: boolean) => void
}

export function GitexLanding({
  topBar,
  onOpenStory,
  onStoryFlight,
  onStoryArrive,
  storyHandoff,
  storyRelease = null,
  onMapFillsView,
}: GitexLandingProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const mainRef = useRef<HTMLDivElement>(null)
  const cellRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<GitexMapHandle>(null)
  const [cell, setCell] = useState<ClipRect | null>(null)
  const [size, setSize] = useState({ width: 0, height: 0 })
  const [flight, setFlight] = useState<string | null>(null)
  if (storyRelease && flight) setFlight(null)
  const [play, setPlay] = useState(false)
  const [menuFor, setMenuFor] = useAppMenu()

  const view = useMemo(() => PAGE.view(DEFAULT_FILTERS), [])
  const mapOpen = flight !== null

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => setPlay(true))
    return () => window.cancelAnimationFrame(frame)
  }, [])

  /* Where the cell sits on the page: the window the map shows through. */
  useLayoutEffect(() => {
    const root = rootRef.current
    const main = mainRef.current
    const el = cellRef.current
    if (!root || !main || !el) return
    const measure = () => {
      const box = root.getBoundingClientRect()
      const rect = el.getBoundingClientRect()
      setSize((current) =>
        current.width === box.width && current.height === box.height ? current : { width: box.width, height: box.height },
      )
      setCell((current) =>
        current &&
        current.x === rect.left - box.left &&
        current.y === rect.top - box.top &&
        current.width === rect.width &&
        current.height === rect.height
          ? current
          : { x: rect.left - box.left, y: rect.top - box.top, width: rect.width, height: rect.height },
      )
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(root)
    observer.observe(el)
    main.addEventListener('scroll', measure, { passive: true })
    return () => {
      observer.disconnect()
      main.removeEventListener('scroll', measure)
    }
  }, [])

  /* Opening out and closing back glide; resizing and scrolling move the window straight there. */
  const clip = useMemo<ClipRect | null>(
    () => (mapOpen || !cell ? null : { ...cell, instant: !storyRelease }),
    [mapOpen, cell, storyRelease],
  )

  const padding = useMemo(() => {
    if (mapOpen || !cell || !size.width) return sidebarMapPadding()
    return {
      top: Math.max(0, cell.y + CELL_PAD.top),
      left: Math.max(0, cell.x + CELL_PAD.left),
      right: Math.max(0, size.width - cell.x - cell.width + CELL_PAD.right),
      bottom: Math.max(0, size.height - cell.y - cell.height + CELL_PAD.bottom),
    }
  }, [mapOpen, cell, size])

  const zoomOffset = useMemo(() => {
    if (mapOpen || !cell) return 0
    const across = (cell.width - CELL_PAD.left - CELL_PAD.right) / (REFERENCE_CELL.width - CELL_PAD.left - CELL_PAD.right)
    const down = (cell.height - CELL_PAD.top - CELL_PAD.bottom) / (REFERENCE_CELL.height - CELL_PAD.top - CELL_PAD.bottom)
    const offset = Math.log2(Math.max(0.1, Math.min(across, down)))
    return Math.round(Math.min(0, Math.max(-2, offset)) * 100) / 100
  }, [mapOpen, cell])

  const enterStory = useCallback(
    (storyId: string) => {
      if (flight) return
      if (!onStoryFlight || reducedMotion()) {
        onOpenStory?.(storyId)
        return
      }
      setMenuFor(null)
      setFlight(storyId)
      onStoryFlight(storyId)
    },
    [flight, onOpenStory, onStoryFlight, setMenuFor],
  )

  /* However the cell's map was panned or zoomed, it opens out onto the story's own camera. */
  useEffect(() => {
    if (!flight) return
    mapRef.current?.returnFrom(undefined, OPEN_MS)
    const timer = window.setTimeout(() => onStoryArrive?.(), OPEN_MS)
    return () => window.clearTimeout(timer)
  }, [flight, onStoryArrive])

  /* Back from the story: pick up its camera, then fly home into the cell. */
  useEffect(() => {
    if (!storyRelease) return
    mapRef.current?.returnFrom(storyRelease === 'home' ? undefined : storyRelease, RETURN_MS)
  }, [storyRelease])

  useEffect(() => {
    onMapFillsView?.(mapOpen)
  }, [mapOpen, onMapFillsView])
  useEffect(() => () => onMapFillsView?.(false), [onMapFillsView])

  const storyState = storyRelease ? 'back' : flight ? (storyHandoff ?? 'flight') : undefined

  let order = 0
  const asset = (item: BriefingAsset, legend = true) => (
    <div key={item.id} className={styles.cell}>
      <AssetCard asset={item} play={play} delay={order++ * CARD_STAGGER_MS} legend={legend} />
    </div>
  )

  return (
    <div ref={rootRef} className={styles.root} data-story={storyState} inert={mapOpen}>
      <MapClip rect={clip} radius={CELL_RADIUS} duration={storyRelease ? RETURN_MS : OPEN_MS} className={styles.mapClip}>
        <GitexMap
          camera={PAGE.camera}
          scene={view.scene}
          hidden={NO_GROUPS}
          padding={padding}
          zoomOffset={zoomOffset}
          paddingMs={storyState ? undefined : 0}
          controls={false}
          handleRef={mapRef}
        />
      </MapClip>
      <header className={`${home.nav} ${styles.bar}`}>
        <LandingTopBar variant={topBar} workspaceInLogo showWorkspace={false} partnerLogo={PARTNER_LOGO} />
      </header>
      <div ref={mainRef} className={styles.main}>
        <h1 className={`${home.greeting} ${styles.greeting}`}>Good morning, Your Excellency</h1>
        <div className={styles.dashboard}>
          <div className={styles.side}>{GITEX_LANDING_ASSETS.side.map((item) => asset(item))}</div>
          <div className={styles.corner}>{GITEX_LANDING_ASSETS.corner.map((item) => asset(item, false))}</div>
          <section ref={cellRef} className={styles.mapCell} aria-label={`Map: ${PAGE.title}`}>
            <header className={styles.mapHead}>
              <span className={assetStyles.category}>
                <MapTrifold size={13} weight="regular" aria-hidden />
                Map
              </span>
              <h2 className={assetStyles.cardTitle}>{PAGE.title}</h2>
            </header>
            <div className={styles.legend}>
              <span className={styles.legendTitle}>{view.scene.metric.title}</span>
              <span className={styles.ramp} style={{ background: `linear-gradient(90deg, ${DENSITY_RAMP.join(', ')})` }} />
              <span className={styles.rampLabels}>
                <span>Low</span>
                <span>High</span>
              </span>
            </div>
          </section>
          <div className={styles.under}>{GITEX_LANDING_ASSETS.under.map((item) => asset(item))}</div>
          <div className={styles.apps}>
            {GITEX_APPS.map((app) => {
              const open = menuFor === app.id
              return (
                <div key={app.id} className={styles.cell}>
                  <AppAssetCard
                    app={app}
                    layout="wide"
                    menuOpen={open}
                    onToggleMenu={() => setMenuFor(open ? null : app.id)}
                    onView={app.storyId ? () => enterStory(app.storyId!) : undefined}
                  />
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}
