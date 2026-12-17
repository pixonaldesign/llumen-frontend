import { STORY_MAP_STYLE } from './storyMapStyle'

const previews = import.meta.glob<string>('./lumen/*.webp', { eager: true, import: 'default' })

// North-up globe at 13° E, 0° N, zoom 3.16. Crop 598 × 412 at y=114 from a 598 × 1940 render.
function basemapPreview(slug: string) {
  return previews['./lumen/' + slug + '.webp']
}

export const BASEMAP_GROUPS = ['Light', 'Dark'] as const
export type BasemapGroup = typeof BASEMAP_GROUPS[number]

export type BasemapOption = {
  id: string
  name: string
  description: string
  image: string
  url: string
  group: BasemapGroup
}

// Group by palette, independently of the light preset used to illuminate the map.
function preset(name: string, group: BasemapGroup, styleId: string, description: string) {
  const slug = name.replaceAll(' ', '-')
  return {
    id: 'lumen-' + slug.toLowerCase(),
    name,
    description,
    group,
    url: 'mapbox://styles/pixonal/' + styleId,
    image: basemapPreview('Lumen-' + slug),
  }
}

export const LUMEN_PRESETS = [
  preset('Celadon', 'Light', 'c5yfu9x73zavl5xb4h3ubirpi', 'Best for tracing coastal routes'),
  preset('Porcelain', 'Light', 'cvhrfk8k9qrtpm2uxax1uvcys', 'Best for mapping dense clusters of points'),
  preset('Limestone', 'Light', 'ce0xnh19r830c12kegy8rnecz', 'Best for comparing service areas'),
  preset('Terracotta', 'Light', 'coh0yd11eqrb1921eh3d8botc', 'Best for planning transit routes'),
  preset('Mulberry Lagoon', 'Dark', 'cukz6zqr1chyz12r8hha4ukcy', 'Best for comparing waterfront sites'),
  preset('Petrol Indigo', 'Dark', 'c885whohtqxht8v96gd6sf4nq', 'Best for tracking shipping routes'),
  preset('Carbon', 'Dark', 'c1jm3cqe2e4q6umt3vpuaa8k5', 'Best for activity heatmaps'),
  preset('Mulberry', 'Dark', 'cyzopf19v9f5k8xqem1x7aqgr', 'Best for highlighting priority sites'),
  preset('Petrol', 'Dark', 'chvvq0rv6r61pz9sa9t5vonj2', 'Best for showing traffic congestion'),
  preset('Slate', 'Dark', 'cao1u99on7pm3egbfeuebpdfj', 'Best for comparing multiple data layers'),
]

export const BASEMAP_PRESETS: BasemapOption[] = [
  {
    id: 'aimsun-teal',
    group: 'Dark',
    name: 'Dark Teal',
    description: 'Best for citywide overviews',
    url: STORY_MAP_STYLE,
    image: basemapPreview('PXNL'),
  },
  ...LUMEN_PRESETS,
]
