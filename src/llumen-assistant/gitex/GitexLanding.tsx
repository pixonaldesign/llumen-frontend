/**
 * The GITEX landing: a dashboard of assets around Dubai's map, with the apps down the right and the
 * quality-of-life network down the left. The map is
 * the Urban Development story's first page, shown through its cell; the first app's View opens that story.
 */
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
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
import { GitexMap } from './GitexMap'
import { GITEX_APPS, GITEX_LANDING_ASSETS } from './gitexLandingData'
import { DENSITY_RAMP } from './gitexMapLayers'
import { GitexNetworkCard } from './GitexNetworkCard'
import { DEFAULT_FILTERS } from './gitexStats'
import { GITEX_STORY } from './gitexStory'
import { sidebarMapPadding } from './gitexStoryLayout'
import { MapClip, type ClipRect } from './MapClip'
import styles from './GitexLanding.module.css'

const PARTNER_LOGOS = [
  { src: landingAssets.dmLogo, alt: 'Dubai Municipality' },
  { src: landingAssets.dmMindLogoWhite, alt: 'DM Mind', height: 24 },
]
const CARD_STAGGER_MS = 70
/** Matches the asset cards' corners. */
const CELL_RADIUS = 20
/** Room the camera keeps inside the cell: its title above, its legend below. */
const CELL_PAD = { top: 56, right: 20, bottom: 56, left: 20 }
/** The cell the page camera was framed in (1440×900); smaller cells zoom out to keep the same view. */
const REFERENCE_CELL = { width: 684, height: 556 }
const NO_GROUPS: ReadonlySet<string> = new Set()

const PAGE = GITEX_STORY.pages[0]

export type GitexLandingProps = {
  topBar: TopBarVariant
  onOpenStory?: (storyId: string) => void
}

export function GitexLanding({ topBar, onOpenStory }: GitexLandingProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const mainRef = useRef<HTMLDivElement>(null)
  const cellRef = useRef<HTMLDivElement>(null)
  const [cell, setCell] = useState<ClipRect | null>(null)
  const [size, setSize] = useState({ width: 0, height: 0 })
  const [play, setPlay] = useState(false)
  const [menuFor, setMenuFor] = useAppMenu()

  const view = useMemo(() => PAGE.view(DEFAULT_FILTERS), [])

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
          : { x: rect.left - box.left, y: rect.top - box.top, width: rect.width, height: rect.height, instant: true },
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

  const padding = useMemo(() => {
    if (!cell || !size.width) return sidebarMapPadding()
    return {
      top: Math.max(0, cell.y + CELL_PAD.top),
      left: Math.max(0, cell.x + CELL_PAD.left),
      right: Math.max(0, size.width - cell.x - cell.width + CELL_PAD.right),
      bottom: Math.max(0, size.height - cell.y - cell.height + CELL_PAD.bottom),
    }
  }, [cell, size])

  const zoomOffset = useMemo(() => {
    if (!cell) return 0
    const across = (cell.width - CELL_PAD.left - CELL_PAD.right) / (REFERENCE_CELL.width - CELL_PAD.left - CELL_PAD.right)
    const down = (cell.height - CELL_PAD.top - CELL_PAD.bottom) / (REFERENCE_CELL.height - CELL_PAD.top - CELL_PAD.bottom)
    const offset = Math.log2(Math.max(0.1, Math.min(across, down)))
    return Math.round(Math.min(0, Math.max(-2, offset)) * 100) / 100
  }, [cell])

  let order = 0
  const asset = (item: BriefingAsset, legend = true) => (
    <div key={item.id} className={styles.cell}>
      <AssetCard asset={item} play={play} delay={order++ * CARD_STAGGER_MS} legend={legend} />
    </div>
  )

  return (
    <div ref={rootRef} className={styles.root}>
      <MapClip rect={cell} radius={CELL_RADIUS} className={styles.mapClip}>
        <GitexMap
          camera={PAGE.camera}
          scene={view.scene}
          hidden={NO_GROUPS}
          padding={padding}
          zoomOffset={zoomOffset}
          paddingMs={0}
          controls={false}
        />
      </MapClip>
      <header className={`${home.nav} ${styles.bar}`}>
        <LandingTopBar
          variant={topBar}
          workspaceInLogo
          showWorkspace={false}
          studioButton={false}
          partnerLogos={PARTNER_LOGOS}
        />
      </header>
      <div ref={mainRef} className={styles.main}>
        <h1 className={`${home.greeting} ${styles.greeting}`}>Good morning, Your Excellency</h1>
        <div className={styles.dashboard}>
          <div className={styles.side}>
            {GITEX_LANDING_ASSETS.side.map((item) => asset(item))}
            <div className={`${styles.cell} ${styles.network}`}>
              <GitexNetworkCard play={play} delay={order++ * CARD_STAGGER_MS} />
            </div>
          </div>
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
                    onView={app.storyId ? () => onOpenStory?.(app.storyId!) : undefined}
                  />
                </div>
              )
            })}
            {GITEX_LANDING_ASSETS.apps.map((item) => asset(item))}
          </div>
        </div>
      </div>
    </div>
  )
}
