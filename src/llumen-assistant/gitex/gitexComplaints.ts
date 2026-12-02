/**
 * The GITEX story's resident endorsement: complaints to DM about each community, and the Voice of Customer
 * across every channel. Al Barsha First, which DM's slide opens on, carries DM's figures from September 2021
 * to November 2026, a busier record than most; every other community's complaints scale with its residents
 * (labourers aside, whose camps DM's complaints rarely come from) and fall away into the outer districts, and spread over the same
 * categories with a seeded lean, so they hold from load to load. The Voice of Customer is Dubai's as a whole.
 */
import { COMMUNITIES, type Community } from './gitexCommunities'
import { COMMUNITY_BY_ID, COMMUNITY_STATS, between, seeded, shareOut, type GitexFilters } from './gitexStats'

export const PINNED_COMMUNITY = 373 // Al Barsha First
export const COMPLAINT_YEARS = [2021, 2022, 2023, 2024, 2025, 2026] as const

const DAY_MS = 86_400_000
const FIRST_DAY = Date.UTC(2021, 8, 1)
const LAST_DAY = Date.UTC(2026, 10, 30)
const DAYS = Array.from({ length: (LAST_DAY - FIRST_DAY) / DAY_MS + 1 }, (_, i) => new Date(FIRST_DAY + i * DAY_MS))
const MONTHS = Array.from({ length: 63 }, (_, i) => new Date(Date.UTC(2021, 8 + i, 1)))
const monthLabel = (date: Date) => `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, '0')}`

/** DM's labels, as its systems record them. */
export const DEPARTMENTS = [
  'إدارة التحصيل المالي والإيرادات',
  'إدارة عمليات معالجة مياه الصرف الصحي',
  'إدارة مشاريع الصرف الصحي والري',
  'إدارة الحدائق والمشاتل والمرافق الترفيهية',
  'إدارات أخرى',
]
export const CATEGORIES = [
  'تصحيح رسوم السكن',
  'إزالة الروائح الكريهة',
  'صيانة المرافق - المقاعد - السلامة - رجال الأمن',
  'مشاريع الصرف الصحي - تصريف مياه الأمطار في المنطقة',
  'خدمات أخرى',
]
export const CHANNELS = ['الموقع الإلكتروني', 'روبوت المحادثة', 'مركز الاتصال', 'CRM']
export const STATUSES = ['مغلقة', 'قيد المعالجة', 'تم التحويل']
export const SLA_STATUSES = ['ضمن المدة', 'قيد المعالجة', 'تجاوز المدة']
export const RECURRING = [
  'إزالة الروائح الكريهة',
  'صيانة المواقف - الممرات - المقاعد - السلامة - رجال الأمن',
  'حالة الطرق',
  'صيانة المرافق في الحديقة',
  'صيانة الألعاب ومرافق الأطفال في الحديقة',
  'اعتراض على الإجراءات المتخذة',
]
export const LOCATIONS = ['الحديقة العامة', 'المسجد', 'الشوارع الداخلية', 'المنطقة التجارية', 'المدارس', 'المجمعات السكنية']

/** DM's figures for Al Barsha First over the whole period. */
const PINNED = {
  total: 918,
  days: 2,
  departments: [480, 282, 37, 26, 93],
  categories: [462, 312, 23, 17, 104],
  channels: [906, 6, 4, 2],
  statuses: [759, 158, 1],
  sla: [915, 1, 2],
  recurring: [65, 5, 4, 4, 3, 2],
  locations: [60, 21, 14, 10, 7, 5],
}

export type CommunityComplaints = typeof PINNED

/** The urban core, Downtown and Deira; the rate halves about every 12 km beyond the nearer one. */
const CORES: [number, number][] = [
  [55.274, 25.197],
  [55.31, 25.27],
]
const HALVING_KM = 12
const KM_PER_DEGREE = 111

const kmToCore = ([lng, lat]: [number, number]) =>
  Math.min(...CORES.map(([x, y]) => Math.hypot((lng - x) * Math.cos((lat * Math.PI) / 180), lat - y) * KM_PER_DEGREE))
const urban = (community: Community) => 0.5 ** (kmToCore(community.center) / HALVING_KM)

/** Al Barsha First's spike: a batch of housing-fee corrections filed on one day in October 2026. */
const SPIKE_DAY = Math.round((Date.UTC(2026, 9, 14) - FIRST_DAY) / DAY_MS)
const SPIKE = 140

/** Al Barsha First's complaints by day: a few a week, rising over the years, and the spike. */
const DAILY: number[] = (() => {
  const random = seeded(918_2021)
  const daily = shareOut(
    PINNED.total - SPIKE,
    DAYS.map((_, i) => (0.25 + (1.5 * i) / DAYS.length) * random() ** 2),
  )
  daily[SPIKE_DAY] += SPIKE
  return daily
})()
/** Days a citywide batch of housing-fee corrections landed on DM, and its size; Al Barsha First's own carries 2026. */
const CITY_SPIKES: [string, number][] = [
  ['2021-11-22', 70],
  ['2022-03-15', 95],
  ['2023-06-07', 110],
  ['2024-02-19', 120],
  ['2025-04-16', 150],
  ['2025-09-24', 85],
]
/** At the end of the period, a quiet day across every other community stays under this. */
const CITY_PEAK = 15
/** Every other community's complaints by day, together: a quiet rise, busier in summer and a little quieter on Fridays, and the batches. */
const OTHERS_SERIES: number[] = (() => {
  const random = seeded(110_2021)
  const season = (day: Date) => 1 + 0.08 * Math.sin((2 * Math.PI * (day.getUTCMonth() - 3)) / 12)
  const series = DAYS.map(
    (day, i) =>
      ((CITY_PEAK * (0.25 + (1.5 * i) / DAYS.length)) / 1.75) *
      season(day) *
      between(random, 0.93, 1.07) *
      (day.getUTCDay() === 5 ? 0.85 : 1),
  )
  for (const [label, size] of CITY_SPIKES) series[Math.round((Date.parse(label) - FIRST_DAY) / DAY_MS)] += size
  return series
})()
const OTHERS_TOTAL = OTHERS_SERIES.reduce((acc, value) => acc + value, 0)
const OTHERS_DAILY = OTHERS_SERIES.map((value) => value / OTHERS_TOTAL)

const yearOf = (index: number) => DAYS[index].getUTCFullYear()
const yearShares = (daily: number[]): Record<number, number> => {
  const total = daily.reduce((acc, value) => acc + value, 0)
  return Object.fromEntries(
    COMPLAINT_YEARS.map((year) => [year, daily.reduce((acc, value, i) => acc + (yearOf(i) === year ? value : 0), 0) / total]),
  )
}
/** The share of the period's complaints in each year, for Al Barsha First and for everyone else. */
const PINNED_YEAR_SHARE = yearShares(DAILY)
const OTHERS_YEAR_SHARE = yearShares(OTHERS_DAILY)

const lean = (random: () => number, base: number[]) => base.map((value) => value * between(random, 0.7, 1.3))

function build(): Map<number, CommunityComplaints> {
  const residentsOf = (id: number) => {
    const stats = COMMUNITY_STATS.get(id)
    return stats ? stats.population - stats.labor : 0
  }
  const pinnedResidents = residentsOf(PINNED_COMMUNITY) || 1
  const pinnedUrban = urban(COMMUNITY_BY_ID.get(PINNED_COMMUNITY)!)
  const others = COMMUNITIES.filter((community) => community.id !== PINNED_COMMUNITY).map((community) => {
    const random = seeded(community.id * 104_729 + 11)
    const residents = Math.max(residentsOf(community.id), 1_000)
    const size = (residents / pinnedResidents) ** 0.8 * (urban(community) / pinnedUrban)
    return { community, random, size: size * between(random, 0.6, 1.4) }
  })
  const scale = OTHERS_TOTAL / others.reduce((acc, { size }) => acc + size, 0)
  return new Map([
    [PINNED_COMMUNITY, PINNED],
    ...others.map(({ community, random, size }): [number, CommunityComplaints] => {
      const total = Math.max(1, Math.round(size * scale))
      const breached = Math.round(total * between(random, 0, 0.012))
      const pending = Math.round(total * between(random, 0, 0.01))
      return [
        community.id,
        {
          total,
          days: between(random, 1.2, 4.5),
          departments: shareOut(total, lean(random, PINNED.departments)),
          categories: shareOut(total, lean(random, PINNED.categories)),
          channels: shareOut(total, lean(random, PINNED.channels)),
          statuses: shareOut(total, lean(random, PINNED.statuses)),
          sla: [total - breached - pending, pending, breached],
          recurring: shareOut(Math.round(total * between(random, 0.05, 0.12)), lean(random, PINNED.recurring)),
          locations: shareOut(Math.round(total * between(random, 0.08, 0.16)), lean(random, PINNED.locations)),
        },
      ]
    }),
  ])
}

export const COMMUNITY_COMPLAINTS: ReadonlyMap<number, CommunityComplaints> = build()

/* —— Voice of Customer: Dubai's, by month and channel —— */

const VOC_TOTAL = 883_828
export const VOC_CHANNELS = ['Contact Centre', 'Mobile APP', 'Centres', 'Other channels']
const VOC_BY_CHANNEL = [666_119, 167_665, 47_567, 2_477]
const INQUIRIES_TOTAL = 2_949_104
export const INQUIRY_TYPES = ['رسوم السكن', 'تصاريح البناء', 'الصحة العامة', 'إدارة النفايات', 'الحدائق والمرافق']
const INQUIRY_WEIGHTS = [34, 24, 18, 14, 10]

/** A trickle until DM's channels joined up in December 2024, then the full volume. */
const VOC_MONTHLY: number[] = (() => {
  const random = seeded(883_828)
  const launch = MONTHS.findIndex((month) => monthLabel(month) === '2024-12')
  const after = [38, 42, 45, 40, 38, 44, 41, 36, 33, 35, 38, 34, 31, 30, 32, 35, 33, 30, 28, 31, 33, 32, 30, 31, 30]
  const weights = MONTHS.map((_, i) => (i < launch ? between(random, 0.2, 0.5) : after[i - launch]))
  return shareOut(VOC_TOTAL, weights)
})()

const vocShare = (year: number | null) =>
  year === null ? 1 : MONTHS.reduce((acc, month, i) => acc + (month.getUTCFullYear() === year ? VOC_MONTHLY[i] : 0), 0) / VOC_TOTAL

/* —— Aggregates —— */

const sum = (rows: number[][]) => rows[0].map((_, i) => rows.reduce((acc, row) => acc + row[i], 0))
const scaled = (values: number[], share: number) => shareOut(Math.round(values.reduce((a, b) => a + b, 0) * share), values)

export type ComplaintAggregate = {
  communities: Community[]
  total: number
  /** Average resolution time, in days. */
  days: number
  departments: number[]
  categories: number[]
  channels: number[]
  statuses: number[]
  sla: number[]
  /** The share resolved within SLA or still inside it, %. */
  compliance: number
  recurring: number[]
  /** Complaints by location: the picked community's places, or Dubai's busiest communities. */
  locations: { label: string; value: number }[]
  daily: { label: string; value: number }[]
  voc: { total: number; channels: number[]; monthly: { label: string; value: number }[] }
  inquiries: { total: number; types: number[] }
}

export function complaintAggregate(filters: GitexFilters): ComplaintAggregate {
  const picked = filters.community !== null ? COMMUNITY_BY_ID.get(filters.community) : undefined
  const communities = picked ? [picked] : COMMUNITIES
  const rows = communities.map((community) => COMMUNITY_COMPLAINTS.get(community.id)!)
  const shareOf = (id: number) =>
    filters.year === null ? 1 : ((id === PINNED_COMMUNITY ? PINNED_YEAR_SHARE : OTHERS_YEAR_SHARE)[filters.year] ?? 0)
  const pinnedRow = communities.findIndex((community) => community.id === PINNED_COMMUNITY)
  const otherRows = rows.filter((_, i) => i !== pinnedRow)
  const pick = (key: Exclude<keyof CommunityComplaints, 'total' | 'days'>) => {
    const parts = otherRows.length ? [scaled(sum(otherRows.map((row) => row[key])), shareOf(-1))] : []
    if (pinnedRow >= 0) parts.push(scaled(PINNED[key], shareOf(PINNED_COMMUNITY)))
    return sum(parts)
  }
  const categories = pick('categories')
  const total = categories.reduce((acc, value) => acc + value, 0)
  const sla = pick('sla')
  const slaTotal = sla.reduce((acc, value) => acc + value, 0)
  const allTotal = rows.reduce((acc, row) => acc + row.total, 0)
  const locations = picked
    ? pick('locations').map((value, i) => ({ label: LOCATIONS[i], value }))
    : communities
        .map((community, i) => ({ label: community.name, value: Math.round(rows[i].total * shareOf(community.id)) }))
        .sort((a, b) => b.value - a.value)
        .slice(0, LOCATIONS.length)
  const pinnedIn = pinnedRow >= 0
  const others = allTotal - (pinnedIn ? PINNED.total : 0)
  const days = DAYS.map((day, i) => ({ day, i })).filter(({ day }) => filters.year === null || day.getUTCFullYear() === filters.year)
  const voc = vocShare(filters.year)
  const months = MONTHS.map((month, i) => ({ month, i })).filter(({ month }) => filters.year === null || month.getUTCFullYear() === filters.year)
  return {
    communities,
    total,
    days: rows.reduce((acc, row) => acc + row.days * row.total, 0) / (allTotal || 1),
    departments: pick('departments'),
    categories,
    channels: pick('channels'),
    statuses: pick('statuses'),
    sla,
    compliance: slaTotal ? ((slaTotal - sla[2]) / slaTotal) * 100 : 100,
    recurring: pick('recurring'),
    locations,
    daily: days.map(({ day, i }) => ({
      label: day.toISOString().slice(0, 10),
      value: (pinnedIn ? DAILY[i] : 0) + others * OTHERS_DAILY[i],
    })),
    voc: {
      total: Math.round(VOC_TOTAL * voc),
      channels: scaled(VOC_BY_CHANNEL, voc),
      monthly: months.map(({ month, i }) => ({ label: monthLabel(month), value: VOC_MONTHLY[i] })),
    },
    inquiries: { total: Math.round(INQUIRIES_TOTAL * voc), types: shareOut(Math.round(INQUIRIES_TOTAL * voc), INQUIRY_WEIGHTS) },
  }
}
