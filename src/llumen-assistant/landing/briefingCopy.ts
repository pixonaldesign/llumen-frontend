/** Copy shared across the Briefing page and its panels. */
import { bySpace } from '../demoSpace'

/** One read-out across every asset in the grid; numbers match briefingAssetData. */
export type SummaryPart = { text: string; highlight?: boolean }

/** What is happening now, in two lines at most. */
/** Who the briefing greets: the head of state is addressed by title in the Madagascar space. */
export const GREETING_NAME = bySpace({ llumen: 'Omar', dm: 'Omar', madagascar: 'Your Excellency' })
