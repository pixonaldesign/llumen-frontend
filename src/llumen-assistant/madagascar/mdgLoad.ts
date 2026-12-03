/** The Madagascar space's data, its own chunk, fetched only when Madagascar is the space. */
import { DEMO_SPACE } from '../demoSpace'

export const MDG = DEMO_SPACE === 'madagascar' ? await import('./mdgSpace') : null
