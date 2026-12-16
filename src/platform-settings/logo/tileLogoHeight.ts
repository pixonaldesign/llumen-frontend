import { SHAPE_RATIO, type LogoFraming } from '../../organization-logo/logoFraming'

/** How tall the framed logo is in the settings tile. A wide frame is shorter, so the tile fits the column. */
export const tileLogoHeight = ({ framing }: { framing: LogoFraming }) => (SHAPE_RATIO[framing.shape] > 1 ? 72 : 102)
