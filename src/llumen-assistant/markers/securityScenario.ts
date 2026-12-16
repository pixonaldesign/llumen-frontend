/**
 * Proactive Security (UC-02): the risk map and patrol plan for Olaya, Riyadh, on a Riyadh Season night. One
 * page, built to compare marker designs on its risk areas. Every value is an illustrative example.
 */
import { offsetKm, type LngLat } from '../realEstate/estateGeo'
import type { EstateMapScene, EstateTower } from '../realEstate/estateMapLayers'
import type { EstateCamera, EstatePlace, EstateStory } from '../realEstate/estateTypes'
import { RISK_BANDS, RISK_MARKERS } from './riskAreas'

export const SECURITY_STORY_ID = 'proactive-security'

const FORECAST = '#ff3358'
const LAST_YEAR = '#2fe0c0'
const NOW = '#ff3358'
const RECOMMENDED = '#6f8199'
const ACCENT = '#f5c542'

/** The view was framed on a map 1106 px tall; a taller or shorter one zooms to keep the same framing. */
const FRAMED_ZOOM = 15.111
const FRAMED_HEIGHT = 1106

const CAMERA: EstateCamera = {
  center: [46.676885, 24.694683],
  zoom: FRAMED_ZOOM + (typeof window === 'undefined' ? 0 : Math.log2(Math.max(500, window.innerHeight) / FRAMED_HEIGHT)),
  pitch: 74.45,
  bearing: -28.74,
}

/** The Briefing turns around the southern zones, far enough out that all five stay above the finding. */
const BRIEFING_CAMERA: EstateCamera = { center: [46.6805, 24.6995], zoom: 13.7, pitch: 62, bearing: -28.74 }

type Zone = { id: string; name: string; at: LngLat; now: number; next: number; risk: number; why: string }

const ZONES: Zone[] = [
  { id: 'Z1', name: 'Kingdom Centre & Olaya North', at: [46.67455, 24.7149], now: 3, next: 6, risk: 100, why: 'Event crowds 20-23h, retail peak' },
  { id: 'Z2', name: 'Tahlia St corridor', at: [46.68585, 24.69895], now: 2, next: 2, risk: 46, why: 'Night-time disorder peaks 22-01h' },
  { id: 'Z3', name: 'King Fahd Rd crossings (Faisaliah)', at: [46.6815, 24.69295], now: 1, next: 2, risk: 69, why: 'Pedestrians crossing the expressway 20-22h' },
  { id: 'Z4', name: 'Olaya South · malls', at: [46.68457, 24.69037], now: 2, next: 2, risk: 44, why: 'Drop-off congestion, petty theft' },
  { id: 'Z5', name: 'Olaya St central · junctions', at: [46.6791, 24.7042], now: 2, next: 1, risk: 27, why: 'Traffic incidents, illegal U-turns' },
]

/** Patrol change per zone, as Map Data's second layer reads it. */
const PATROL_STEPS = [
  { from: '-5', color: '#9aa5b8' },
  { from: '0', color: '#2fe0c0' },
  { from: '1', color: '#ff3358' },
]
const patrolColor = (change: number) => PATROL_STEPS[change < 0 ? 0 : change === 0 ? 1 : 2].color
const signed = (change: number) => (change > 0 ? `+${change}` : String(change))

const POST_M = 0.03
const POSTS: EstateTower[] = ZONES.map((zone) => ({
  id: `patrol-${zone.id}`,
  featureId: -1,
  at: zone.at,
  heightM: 46,
  color: patrolColor(zone.next - zone.now),
  state: 'select',
  footprint: [
    [-POST_M, -POST_M],
    [POST_M, -POST_M],
    [POST_M, POST_M],
    [-POST_M, POST_M],
  ].map(([east, north]) => offsetKm(zone.at, east, north)),
  label: false,
  title: zone.name,
  text: '',
  tip: {
    title: `${zone.id} · ${zone.name}`,
    rows: [
      ['Patrols now', String(zone.now)],
      ['Recommended', String(zone.next)],
      ['Change', signed(zone.next - zone.now)],
    ],
  },
  group: 'patrols',
}))

const SCENE: EstateMapScene = {
  towers: POSTS,
  heat: [],
  heatRadiusM: 220,
  heatRamp: ['#5a2fc7', '#f6f2ff'],
  markers: RISK_MARKERS,
}

export const SECURITY_PLACE: EstatePlace = { id: 'olaya', camera: BRIEFING_CAMERA, scene: SCENE }

export const SECURITY_STORY: EstateStory = {
  id: SECURITY_STORY_ID,
  title: 'Riyadh · Olaya',
  description: 'Where incidents are likely before Riyadh Season, hour by hour, and where patrols should stand.',
  place: 'olaya',
  pages: [
    {
      id: 'security-risk',
      title: 'Proactive Security · risk before the season (UC-02)',
      finding: 'Predicted risk by area at the night’s peak hour, with the patrol deployment the model recommends for it.',
      camera: CAMERA,
      scene: SCENE,
      filters: ['Riyadh Season', '22:00'],
      columns: 2,
      cards: [
        {
          id: 'summary',
          kind: 'summary',
          title: 'Executive Summary',
          accent: ACCENT,
          parts: [
            'At ',
            { em: ['22:00'] },
            ' in Riyadh Season, Olaya is forecast to reach ',
            { em: ['35.1 incidents'] },
            ', the night’s peak. The model recommends repositioning 4 of 14 patrols, led by Z1 at ',
            { em: ['100% risk'] },
            ', increasing from 3 to 6 patrols.',
          ],
        },
        { id: 'expected', kind: 'cell', title: 'Expected incidents · selected hour', value: '35.1', note: 'Riyadh Season · 22:00', noteColor: ACCENT },
        { id: 'peak', kind: 'cell', title: 'Peak hour · expected incidents', value: '35.1', note: 'peak at 22:00', noteColor: ACCENT },
        { id: 'reposition', kind: 'cell', title: 'Patrols to reposition', value: '4', note: 'of 14 available · 22:00', noteColor: ACCENT },
        { id: 'top-zone', kind: 'cell', title: 'Top zone · risk %', value: '100', note: 'Z1 · Kingdom Centre', noteColor: ACCENT },
        {
          id: 'hourly',
          kind: 'line',
          title: 'Predicted incidents per hour · tonight',
          height: 2,
          x: ['16:00', '18:00', '20:00', '22:00', '00:00', '02:00', '04:00'],
          yLabels: ['35', '30', '25', '20', '15', '10', '5', '0'],
          yMax: 35.5,
          layered: true,
          series: [
            { name: 'Forecast', color: FORECAST, points: [10.7, 14.2, 18.1, 23, 28.6, 33.6, 35.1, 32, 23.2, 16, 9.4, 5.2, 3.1] },
            { name: 'Same period last year', color: LAST_YEAR, points: [8.8, 13.4, 15.8, 16.6, 20.2, 28.4, 33, 27.6, 16.4, 11.4, 8, 4.8, 2.6] },
          ],
        },
        {
          id: 'patrols',
          kind: 'grouped',
          title: 'Patrols per zone · now vs recommended',
          height: 2,
          legend: ['Now', 'Recommended'],
          colors: [NOW, RECOMMENDED],
          groups: ZONES.map((zone) => ({ label: zone.id, values: [zone.now, zone.next] })),
        },
        {
          id: 'deployment',
          kind: 'table',
          title: 'Recommended deployment · reasons',
          wrapLast: true,
          columns: ['Zone', 'Now', 'Rec.', 'Change', 'Risk %', 'Why'],
          rows: ZONES.map((zone) => ({
            cells: [
              `${zone.id} · ${zone.name}`,
              String(zone.now),
              String(zone.next),
              signed(zone.next - zone.now),
              String(zone.risk),
              zone.why,
            ],
          })),
        },
        {
          id: 'method',
          kind: 'note',
          title: 'The model recommends; the commander decides',
          text: 'Predictive models trained on years of incidents, 911 calls and crowd data produce an hourly risk map per area and a patrol deployment weeks before the season. The zone commander approves or edits; field alerts go to the secure mobile app.',
        },
      ],
      layers: [
        {
          group: 'risk',
          title: 'Olaya · predicted risk by area (UC-02)',
          mark: 'point',
          color: { steps: RISK_BANDS.map((band) => ({ from: String(band.from), color: band.color })) },
        },
        {
          group: 'patrols',
          title: 'Olaya · recommended patrol deployment',
          mark: 'area',
          color: { steps: PATROL_STEPS },
        },
      ],
    },
  ],
}
