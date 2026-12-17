import { createPortal } from 'react-dom'
import { landingAssets } from './landingAssets'
import type { LandingLoaderPhase } from './useLandingLoader'
import styles from './LandingLoader.module.css'

/**
 * The landing page's loading screen: the Llumen mark over the page's ground. Only the landing uses it; it is not part
 * of the design system.
 */
export function LandingLoader({ phase = 'loading', onDismiss }: { phase?: LandingLoaderPhase; onDismiss?: () => void }) {
  return createPortal(
    <div
      className={styles.root}
      data-leaving={phase === 'leaving'}
      data-demo-loading={phase === 'loading' ? '' : undefined}
      role="status"
      aria-label="Loading"
      onClick={onDismiss}
    >
      <picture>
        <source media="(prefers-reduced-motion: reduce)" srcSet={landingAssets.loadingMarkStill} />
        <img className={styles.mark} src={landingAssets.loadingMark} alt="" width={64} height={64} draggable={false} />
      </picture>
    </div>,
    document.body,
  )
}
