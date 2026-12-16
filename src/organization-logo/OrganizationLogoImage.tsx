import { SHAPE_RATIO, logoPlacement } from './logoFraming'
import type { OrganizationLogo } from './logoStore'
import styles from './OrganizationLogoImage.module.css'

/** The logo's height in the top bar, the same as a partner's logo there. */
export const TOP_BAR_LOGO_HEIGHT = 30

/**
 * The organization logo in its frame. Every place that shows it uses this, at its own height: the framing is
 * relative, so the crop is the same in all of them. Always an <img>, so an uploaded SVG can't run anything.
 */
export function OrganizationLogoImage({
  logo,
  height,
  alt = '',
}: {
  logo: Pick<OrganizationLogo, 'src' | 'size' | 'framing'>
  height: number
  alt?: string
}) {
  return (
    <span className={styles.frame} style={{ width: height * SHAPE_RATIO[logo.framing.shape], height }}>
      {logo.src ? (
        <img src={logo.src} alt={alt} draggable={false} style={logoPlacement(logo.framing, logo.size)} />
      ) : null}
    </span>
  )
}
