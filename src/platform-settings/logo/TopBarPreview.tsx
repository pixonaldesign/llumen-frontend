import { useLayoutEffect, useRef, useState } from 'react'
import { LandingTopBar } from '../../llumen-assistant/landing/LandingTopBar'
import { TOP_BAR_BRAND } from '../../llumen-assistant/landing/topBarBrand'
import { LogoPreviewContext, type OrganizationLogo } from '../../organization-logo/logoStore'
import dusk from '../assets/dusk.jpg'
import styles from './TopBarPreview.module.css'

/**
 * The widths the bar is laid out at before it is scaled to fit: the narrowest that fits everything on it, and a phone's.
 * A space with its own title on the bar needs more room for it.
 */
const DESKTOP_WIDTH = TOP_BAR_BRAND ? 1260 : 800
const PHONE_WIDTH = 390
/** Where the bar's own styles switch to their phone layout. */
const PHONE_QUERY = '(max-width: 640px)'

/** The app's own top bar, showing a logo that isn't saved yet, on a gradient as the Help screenshots are. */
export function TopBarPreview({ logo }: { logo: OrganizationLogo }) {
  const screen = useRef<HTMLDivElement>(null)
  const [layout, setLayout] = useState<{ width: number; scale: number } | null>(null)

  useLayoutEffect(() => {
    const node = screen.current
    if (!node) return
    const measure = () => {
      const width = window.matchMedia(PHONE_QUERY).matches ? PHONE_WIDTH : DESKTOP_WIDTH
      setLayout({ width, scale: node.clientWidth / width })
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  return (
    <div className={styles.plate} style={{ backgroundImage: `url(${dusk})` }} role="img" aria-label="Preview of the top bar with this logo">
      <div ref={screen} className={styles.screen} inert>
        {layout ? (
          <div className={styles.bar} style={{ width: layout.width, zoom: layout.scale }}>
            <LogoPreviewContext value={logo}>
              <LandingTopBar variant="studio" workspaceInLogo showWorkspace={false} briefingTab view="briefing" brand={TOP_BAR_BRAND} />
            </LogoPreviewContext>
          </div>
        ) : null}
      </div>
    </div>
  )
}
