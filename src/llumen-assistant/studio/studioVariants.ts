import { lazy } from 'react'

/*
 * Studio UX 2–8 are prototypes picked from the Command-K palette (or ?studio=), so each loads on its own instead of
 * with the default Studio. Opening the palette fetches them, so switching never waits on the network.
 */
const loadExperiences = () => import('./studioExperiences')
const loadCanvas = () => import('./studioCanvas')
const loadHome = () => import('./studioHome')

export const loadStudioVariants = () => Promise.all([loadExperiences(), loadCanvas(), loadHome()])

export const HomeHub = lazy(() => loadExperiences().then((m) => ({ default: m.HomeHub })))
export const InspectorAssets = lazy(() => loadExperiences().then((m) => ({ default: m.InspectorAssets })))
export const BentoAssets = lazy(() => loadExperiences().then((m) => ({ default: m.BentoAssets })))
export const BoardAssets = lazy(() => loadExperiences().then((m) => ({ default: m.BoardAssets })))
export const GalleryAssets = lazy(() => loadExperiences().then((m) => ({ default: m.GalleryAssets })))
export const CanvasAssets = lazy(() => loadCanvas().then((m) => ({ default: m.CanvasAssets })))
export const CommandPalette = lazy(() => loadCanvas().then((m) => ({ default: m.CommandPalette })))
export const RichHome = lazy(() => loadHome().then((m) => ({ default: m.RichHome })))
