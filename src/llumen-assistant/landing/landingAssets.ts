/** Vendored Figma assets under public/llumen-assets/landing (not MCP URLs). */
const b = `${import.meta.env.BASE_URL.replace(/\/$/, '')}/llumen-assets/landing`

export const landingAssets = {
  logoMark: `${b}/llumen-logo.png`,
  /** The 3D mark's 4 s loop for the landing's loading screen, and its first frame for reduced motion. */
  loadingMark: `${b}/loading-mark.webp`,
  loadingMarkStill: `${b}/loading-mark-still.webp`,
  /** Dubai Municipality's logo, in white, for the top bar beside the Llumen mark. */
  dmLogo: `${b}/dm-logo.png`,
  /** The DM Mind event mark, teal and orange on transparent, for the introduction. */
  dmMindLogo: `${b}/dm-mind-logo.png`,
  wordmark: `${b}/llumen-wordmark.svg`,
  /** Madagascar's flag, 3:2, for the Madagascar space's top bar in place of the Llumen mark. */
  madagascarFlag: `${b}/madagascar-flag.svg`,
  userBtn: `${b}/user-btn.png`,
  slideMap: `${b}/slide-map.png`,
  recMapA: `${b}/rec-map-a.png`,
  recMapB: `${b}/rec-map-b.png`,
  recMapC: `${b}/rec-map-c.png`,
  recMapD: `${b}/rec-map-d.png`,
  recThumbA: `${b}/rec-thumb-a.png`,
  recThumbB: `${b}/rec-thumb-b.png`,
  recThumbC: `${b}/rec-thumb-c.png`,
  recThumbD: `${b}/rec-thumb-d.png`,
  /** Figma Stories grid thumbs (node 1740:15946) */
  storyThumbMapBase: `${b}/story-thumb-map-base.webp`,
  storyThumbMapMarkers: `${b}/story-thumb-map-markers.webp`,
  /** Card/story alpha mask (node 1791:26707) — identical to story-mask.svg */
  storyThumbMask: `${b}/story-mask.svg`,
  storyThumbChartBase: `${b}/story-thumb-chart-base.webp`,
  storyThumbChartBars: `${b}/story-thumb-chart-bars.webp`,
  storyThumbBars: `${b}/story-thumb-bars.jpg`,
  assetLayerPermit: `${b}/asset-layer-permit.png`,
  assetLayerTerrain: `${b}/asset-layer-terrain.png`,
  assetLayerPins: `${b}/asset-layer-pins.png`,
  assetLayerHeat: `${b}/asset-layer-heat.png`,
  mapStyleAimsunTeal: `${b}/map-style-aimsun-teal.jpg`,
  mapStyleAimsunBase: `${b}/map-style-aimsun-base.png`,
  mapStyleAimsunDefault: `${b}/map-style-aimsun-default.png`,
  mapStyleAimsunLight: `${b}/map-style-aimsun-light.jpg`,
  mapStyleDubaiDarkBlue: `${b}/map-style-dubai-dark-blue.png`,
  mapStyleItc: `${b}/map-style-itc.jpg`,
} as const

/** Thumbnail variants from the Figma Stories grid — keep story copy separate. */
export type StoryThumbVariant = 'map' | 'chart' | 'satellite' | 'bars'

export function storyThumbLayers(variant: StoryThumbVariant): {
  image: string
  overlay?: string
} {
  switch (variant) {
    case 'map':
      return {
        image: landingAssets.storyThumbMapBase,
        overlay: landingAssets.storyThumbMapMarkers,
      }
    case 'chart':
      return {
        image: landingAssets.storyThumbChartBase,
        overlay: landingAssets.storyThumbChartBars,
      }
    case 'satellite':
      return { image: landingAssets.storyThumbChartBase }
    case 'bars':
      return { image: landingAssets.storyThumbBars }
  }
}
