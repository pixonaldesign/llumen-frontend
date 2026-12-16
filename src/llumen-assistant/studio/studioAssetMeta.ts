import { STUDIO_ASSETS, STUDIO_MEMBERS, ageMinutes, type StudioAsset, type StudioPage } from './studioData'

export type Go = (page: StudioPage | 'home') => void

export const ASSET_STATUSES = ['Active', 'Pending Review', 'Inactive'] as const
export type AssetStatus = (typeof ASSET_STATUSES)[number]

export const ASSET_CATEGORIES = [...new Set(STUDIO_ASSETS.map((asset) => asset.category))]

/** A colour per category, for the dots that stand in for it in lists and filters. */
export const CATEGORY_COLOR: Record<string, string> = {
  Emissions: 'var(--data-categorical-green-600)',
  Safety: 'var(--data-categorical-rose-500)',
  Groundwater: 'var(--data-categorical-turquoise-600)',
  Biodiversity: 'var(--data-refract-yellow-400)',
  'Net-Zero': 'var(--data-categorical-green-300)',
  Monitoring: 'var(--brand-600)',
  'Water Quality': 'var(--data-refract-yellow-200)',
  Energy: 'var(--data-refract-violet-300)',
  Traffic: 'var(--data-categorical-pink-500)',
  Mobility: 'var(--data-refract-teal-400)',
  Operations: 'var(--foreground-warning)',
  Analytics: 'var(--data-categorical-blue-400)',
  Environment: 'var(--data-categorical-orange-300)',
  'Real Estate': 'var(--data-refract-violet-400)',
}

export const STATUS_COLOR: Record<string, string> = {
  Active: 'var(--foreground-positive)',
  'Pending Review': 'var(--foreground-warning)',
  Inactive: 'var(--foreground-muted)',
}

export const OWNERS = STUDIO_MEMBERS.filter((member) => member.role !== 'Viewer')

export function ownerOf(asset: StudioAsset) {
  return OWNERS[STUDIO_ASSETS.indexOf(asset) % OWNERS.length]
}

export function initials(name: string) {
  return name
    .split(' ')
    .map((part) => part[0])
    .join('')
}

export function byRecent(a: StudioAsset, b: StudioAsset) {
  return ageMinutes(a.updated) - ageMinutes(b.updated)
}
