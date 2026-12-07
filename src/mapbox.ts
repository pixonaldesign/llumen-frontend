/**
 * The Mapbox account every map in the app loads from: one token and one style, so a fresh clone
 * renders maps with no setup.
 *
 * The token is a public (`pk.`) token. It ships in the browser bundle by design, so it lives in the
 * source; keep it URL-restricted in the Mapbox dashboard. `VITE_MAPBOX_TOKEN` (for example in a
 * gitignored `.env.local`) overrides it for anyone who wants their own account.
 */
export const MAPBOX_TOKEN: string =
  import.meta.env.VITE_MAPBOX_TOKEN ||
  'pk.eyJ1IjoicGl4b25hbCIsImEiOiJjbHJocDZvY2cwMXAzMm1zMWZnZDhxNngxIn0.PcC8G5xFaPmXUGOY2h2tmw'

/** The base map style for every map in the app. */
export const MAPBOX_STYLE = 'mapbox://styles/pixonal/cmu15yibh003r01r16sdc7t05'
