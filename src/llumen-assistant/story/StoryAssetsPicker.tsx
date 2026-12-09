/** The story editor's asset picker: map layers, charts, the AI asset and filters, with its modal. */
import { useEffect, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { Buildings, CalendarBlank, ChartLine, FunnelSimple, GenderIntersex, MagnifyingGlass, MapPin, Sparkle, SquaresFour, Student } from '@phosphor-icons/react'
import { landingAssets } from '../landing/landingAssets'
import { StoryChartPreview } from './StoryCharts'
import { STORY_CHARTS } from './storyChartData'
import type { StoryFilter } from './storyDemoData'
import styles from './StoryEditPanel.module.css'

const ASSET_CAPTION = 'Real-Time Permit, EIA & Environmental Risk Intelligence'

const MAP_LAYERS = [
  {
    id: 'layer-permit',
    title: ASSET_CAPTION,
    category: 'Traffic',
    image: landingAssets.assetLayerPermit,
  },
  {
    id: 'layer-terrain',
    title: ASSET_CAPTION,
    category: 'Weather',
    image: landingAssets.assetLayerTerrain,
  },
  {
    id: 'layer-pins',
    title: ASSET_CAPTION,
    category: 'Operations',
    image: landingAssets.assetLayerPins,
  },
  {
    id: 'layer-heat',
    title: 'Corridor Heat Concentration',
    category: 'Weather',
    image: landingAssets.assetLayerHeat,
    /** The STORY_SCENES map whose columns and disks this layer draws. */
    sceneIndex: 1,
  },
] as const

export type StoryMapLayerPick = { sceneIndex: number; title: string }

export type StoryEditChart = { id: string; title: string; category: string; preview: ReactNode }

const DEFAULT_CHARTS: StoryEditChart[] = STORY_CHARTS.map((chart) => ({
  ...chart,
  preview: <StoryChartPreview id={chart.id} />,
}))

const AI_ASSET = {
  id: 'ai-asset',
  title: 'AI Asset',
  detail: 'Generate a component with AI',
} as const

const ASSET_TABS = [
  {
    id: 'layers',
    label: 'Map Layers',
    icon: MapPin,
    all: 'All Map Layers',
    categories: ['Traffic', 'Weather', 'Sales', 'Operations'],
    placeholder: 'Search map layers..',
  },
  {
    id: 'charts',
    label: 'Charts',
    icon: ChartLine,
    all: 'All Charts',
    categories: ['Trends', 'Comparison', 'Distribution'],
    placeholder: 'Search charts..',
  },
  {
    id: 'filters',
    label: 'Filters',
    icon: FunnelSimple,
    all: 'All Filters',
    categories: ['Location', 'Time', 'Demographics'],
    placeholder: 'Search filters..',
  },
] as const

type AssetTabId = (typeof ASSET_TABS)[number]['id']

const FILTER_CATEGORY: Record<string, string> = {
  loc: 'Location',
  year: 'Time',
  ssi: 'Demographics',
  type: 'Demographics',
  gender: 'Demographics',
  level: 'Demographics',
}

const FILTER_DETAILS: Record<string, string> = {
  loc: 'Limits the slide to stations and districts in the selected region.',
  year: 'Shows readings from the selected academic year.',
  ssi: 'Filters schools by their School Sustainability Index score.',
  type: 'Filters by school type, such as public, private or charter.',
  gender: 'Filters by school gender: boys, girls or mixed.',
  level: 'Filters by school level, from kindergarten to secondary.',
}

const FILTER_CATALOG = [
  {
    id: 'filter-airports',
    label: 'Airports',
    category: 'Location',
    icon: 'calendar',
    detail: 'Focuses the map on airport zones and their surroundings.',
  },
  {
    id: 'filter-aqi-timeseries',
    label: 'AQI Timeseries',
    category: 'Time',
    icon: 'calendar',
    detail: 'Steps through air quality readings over time.',
  },
  {
    id: 'filter-area',
    label: 'Area',
    category: 'Location',
    icon: 'pin',
    detail: 'Limits results to a drawn or named area on the map.',
  },
  {
    id: 'filter-calendar-timeseries',
    label: 'CalendarTimeSeries',
    category: 'Time',
    icon: 'calendar',
    detail: 'Picks dates from a calendar to build a time series.',
  },
  {
    id: 'filter-channel',
    label: 'Channel',
    category: 'Demographics',
    icon: 'grid',
    detail: 'Splits results by data source or reporting channel.',
  },
  {
    id: 'filter-comparison',
    label: 'Comparison',
    category: 'Demographics',
    icon: 'grid',
    detail: 'Compares two groups side by side, such as districts.',
  },
  {
    id: 'filter-custom3-time',
    label: 'Custom3Time',
    category: 'Time',
    icon: 'calendar',
    detail: 'Sets three custom time windows to compare.',
  },
  {
    id: 'filter-date',
    label: 'Date',
    category: 'Time',
    icon: 'calendar',
    detail: 'Limits results to a single date or a date range.',
  },
  {
    id: 'filter-day',
    label: 'Day',
    category: 'Time',
    icon: 'calendar',
    detail: 'Filters results by day of the week.',
  },
] as const

function matchesFilter(label: string, detail: string, query: string) {
  return label.toLowerCase().includes(query) || detail.toLowerCase().includes(query)
}

type FilterIcon = (typeof FILTER_CATALOG)[number]['icon'] | 'buildings' | 'gender' | 'student'

const STORY_FILTER_ICON: Record<string, FilterIcon> = {
  loc: 'pin',
  year: 'calendar',
  ssi: 'grid',
  type: 'buildings',
  gender: 'gender',
  level: 'student',
}

function FilterGlyph({ icon }: { icon: FilterIcon }) {
  if (icon === 'pin') return <MapPin size={28} weight="regular" aria-hidden />
  if (icon === 'grid') return <SquaresFour size={28} weight="regular" aria-hidden />
  if (icon === 'buildings') return <Buildings size={28} weight="regular" aria-hidden />
  if (icon === 'gender') return <GenderIntersex size={28} weight="regular" aria-hidden />
  if (icon === 'student') return <Student size={28} weight="regular" aria-hidden />
  return <CalendarBlank size={28} weight="regular" aria-hidden />
}

function AiAssetCard() {
  return (
    <article className={`${styles.assetCard} ${styles.aiAssetCard}`} aria-label={AI_ASSET.title}>
      <span className={styles.assetCardClip}>
        <span className={styles.aiAssetPreview}>
          <span className={styles.aiAssetIcon} aria-hidden>
            <Sparkle size={22} weight="fill" />
          </span>
          <span className={styles.aiAssetTitle}>{AI_ASSET.title}</span>
          <span className={styles.aiAssetDetail}>{AI_ASSET.detail}</span>
        </span>
      </span>
    </article>
  )
}

const NO_FILTERS: StoryFilter[] = []

/** The Add Assets picker on its own, on its charts (Command Board's Add → Asset). */
export function AssetsPickerModal({
  onClose,
  onAddCharts,
}: {
  onClose: () => void
  onAddCharts?: (chartIds: string[]) => void
}) {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      event.preventDefault()
      onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [onClose])

  return createPortal(
    <div className={styles.modalRoot}>
      <button type="button" className={styles.modalBackdrop} aria-label="Close Add Assets" onClick={onClose} />
      <div
        id="story-edit-modal"
        className={`${styles.panel} ${styles.modal} ${styles.assetsModal}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="story-edit-modal-title"
        dir="ltr"
      >
        <AssetsPicker
          filters={NO_FILTERS}
          onFiltersChange={() => {}}
          onAddCharts={onAddCharts}
          onClose={onClose}
          chartsOnly
        />
      </div>
    </div>,
    document.body,
  )
}

export function AssetsPicker({
  filters,
  onFiltersChange,
  onAddCharts,
  charts = DEFAULT_CHARTS,
  onAddMapLayer,
  onClose,
  chartsOnly = false,
  filtersOnly = false,
  layersOnly = false,
}: {
  filters: StoryFilter[]
  onFiltersChange: (filters: StoryFilter[]) => void
  onAddCharts?: (chartIds: string[]) => void
  charts?: StoryEditChart[]
  onAddMapLayer?: (layer: StoryMapLayerPick) => void
  onClose: () => void
  chartsOnly?: boolean
  filtersOnly?: boolean
  layersOnly?: boolean
}) {
  const [tab, setTab] = useState<AssetTabId>(filtersOnly ? 'filters' : chartsOnly ? 'charts' : 'layers')
  const [category, setCategory] = useState(
    filtersOnly ? 'All Filters' : chartsOnly ? 'All Charts' : 'All Map Layers',
  )
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState<string[]>([])
  const activeTab = ASSET_TABS.find((item) => item.id === tab) ?? ASSET_TABS[0]
  const normalizedQuery = query.trim().toLowerCase()

  const layerItems = MAP_LAYERS.filter(
    (item) =>
      (category === 'All Map Layers' || item.category === category) &&
      item.title.toLowerCase().includes(normalizedQuery),
  )
  const chartItems = charts.filter(
    (item) =>
      (category === 'All Charts' || item.category === category) &&
      item.title.toLowerCase().includes(normalizedQuery),
  )
  const filterItems = filters.filter((item) => {
    const itemCategory = FILTER_CATEGORY[item.id] ?? 'Location'
    return (
      (category === 'All Filters' || itemCategory === category) &&
      matchesFilter(item.label, FILTER_DETAILS[item.id] ?? '', normalizedQuery)
    )
  })
  const catalogFilterItems = FILTER_CATALOG.filter(
    (item) =>
      !filters.some((filter) => filter.label === item.label) &&
      (category === 'All Filters' || item.category === category) &&
      matchesFilter(item.label, item.detail, normalizedQuery),
  )
  const visibleItems = tab === 'layers' ? layerItems : tab === 'charts' ? chartItems : filterItems
  const showAiAsset =
    tab === 'charts' &&
    category === 'All Charts' &&
    matchesFilter(AI_ASSET.title, AI_ASSET.detail, normalizedQuery)

  const selectedItems = selected.flatMap((id) => {
    const layer = MAP_LAYERS.find((item) => item.id === id)
    if (layer) return [{ id, title: layer.category }]
    const chart = charts.find((item) => item.id === id)
    if (chart) return [{ id, title: chart.title }]
    const filter = filters.find((item) => item.id === id)
    if (filter) return [{ id, title: filter.label }]
    const catalog = FILTER_CATALOG.find((item) => item.id === id)
    return catalog ? [{ id, title: catalog.label }] : []
  })

  const toggleSelected = (id: string) => {
    setSelected((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id],
    )
  }

  const chooseTab = (next: AssetTabId) => {
    const nextTab = ASSET_TABS.find((item) => item.id === next) ?? ASSET_TABS[0]
    setTab(next)
    setCategory(nextTab.all)
    setQuery('')
  }

  return (
    <>
      <header className={styles.assetsHeader}>
        <h2 id="story-edit-modal-title" className={styles.assetsTitle}>
          Add {filtersOnly ? 'Filters' : layersOnly ? 'Map Layer' : 'Assets'}
        </h2>
        {filtersOnly || layersOnly || chartsOnly ? null : (
        <div className={styles.assetsTabs} role="tablist" aria-label="Asset types">
          {ASSET_TABS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              role="tab"
              className={`${styles.assetsTab}${tab === id ? ` ${styles.assetsTabActive}` : ''}`}
              aria-selected={tab === id}
              onClick={() => chooseTab(id)}
            >
              <Icon size={20} weight="regular" aria-hidden />
              {label}
            </button>
          ))}
        </div>
        )}
        <div className={styles.assetsHeaderEnd}>
          <label className={styles.assetsSearch}>
            <MagnifyingGlass size={20} aria-hidden />
            <input
              value={query}
              placeholder={activeTab.placeholder}
              onChange={(event) => setQuery(event.target.value)}
            />
          </label>
        </div>
      </header>
      <div className={styles.assetsBody}>
        <nav className={styles.assetsNav} aria-label="Asset categories">
          {[activeTab.all, ...activeTab.categories].map((name) => (
            <button
              key={name}
              type="button"
              className={`${styles.assetsNavBtn}${category === name ? ` ${styles.assetsNavBtnActive}` : ''}`}
              aria-pressed={category === name}
              onClick={() => setCategory(name)}
            >
              {name}
            </button>
          ))}
        </nav>
        <div className={styles.assetsStage}>
          <div className={styles.assetsGrid}>
            {tab === 'filters' ? (
              filterItems.length + catalogFilterItems.length === 0 ? (
              <p className={styles.assetsEmpty}>No assets match.</p>
            ) : (
              <>
              {filterItems.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className={`${styles.assetFilter}${
                      selected.includes(item.id) ? ` ${styles.assetFilterSelected}` : ''
                    }`}
                    aria-pressed={selected.includes(item.id)}
                    onClick={() => toggleSelected(item.id)}
                  >
                    <span className={styles.assetFilterIcon}>
                      <FilterGlyph icon={STORY_FILTER_ICON[item.id] ?? 'grid'} />
                    </span>
                    <span className={styles.assetFilterText}>
                      <span className={styles.assetFilterLabel}>{item.label}</span>
                      {FILTER_DETAILS[item.id] ? (
                        <span className={styles.assetFilterDetail}>{FILTER_DETAILS[item.id]}</span>
                      ) : null}
                    </span>
                  </button>
                ))}
              {catalogFilterItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={`${styles.assetFilter}${
                    selected.includes(item.id) ? ` ${styles.assetFilterSelected}` : ''
                  }`}
                  aria-pressed={selected.includes(item.id)}
                  onClick={() => toggleSelected(item.id)}
                >
                  <span className={styles.assetFilterIcon}>
                    <FilterGlyph icon={item.icon} />
                  </span>
                  <span className={styles.assetFilterText}>
                    <span className={styles.assetFilterLabel}>{item.label}</span>
                    <span className={styles.assetFilterDetail}>{item.detail}</span>
                  </span>
                </button>
              ))}
              </>
            )
            ) : visibleItems.length === 0 && !showAiAsset ? (
              <p className={styles.assetsEmpty}>No assets match.</p>
            ) : (
              <>
                {(tab === 'layers' ? layerItems : chartItems).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className={`${styles.assetCard}${tab === 'charts' ? ` ${styles.assetChartCard}` : ''}${
                      selected.includes(item.id) ? ` ${styles.assetCardSelected}` : ''
                    }`}
                    aria-pressed={selected.includes(item.id)}
                    onClick={() => toggleSelected(item.id)}
                  >
                    <span className={styles.assetCardClip}>
                      {tab === 'charts' ? (
                        <span className={styles.assetChartPreview}>
                          {'preview' in item ? item.preview : null}
                        </span>
                      ) : (
                        <>
                          <span className={styles.assetCardImage}>
                            <img src={'image' in item ? item.image : ''} alt="" />
                          </span>
                          <span className={styles.assetCardTitle}>{item.title}</span>
                        </>
                      )}
                    </span>
                  </button>
                ))}
                {showAiAsset ? <AiAssetCard /> : null}
              </>
            )}
          </div>
        </div>
        <aside className={styles.assetsSelected} aria-label="Selected assets">
          <p className={styles.assetsSelectedTitle}>Selected</p>
          {selectedItems.length === 0 ? (
            <p className={styles.assetsSelectedEmpty}>
              {filtersOnly
                ? 'No filter selected'
                : layersOnly
                  ? 'No layer selected'
                  : chartsOnly
                    ? 'No chart selected'
                    : 'No asset selected'}
            </p>
          ) : (
            <div className={styles.assetsSelectedList}>
              {selectedItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={styles.assetsSelectedItem}
                  onClick={() => toggleSelected(item.id)}
                >
                  {item.title}
                </button>
              ))}
            </div>
          )}
        </aside>
      </div>
      <footer className={styles.assetsFooter}>
        <p className={styles.assetsHint}>You can add components by drag and drop, or select multiple.</p>
        <div className={styles.assetsFooterActions}>
          <button type="button" className={styles.secondaryBtn} onClick={onClose}>
            Cancel
          </button>
          <button
            type="button"
            className={styles.assetsNext}
            onClick={() => {
              const selectedFilters = filters.filter((item) => selected.includes(item.id))
              const catalogAdditions = FILTER_CATALOG.filter(
                (item) =>
                  selected.includes(item.id) && !filters.some((filter) => filter.label === item.label),
              ).map((item) => ({ id: item.id, label: item.label, removable: true }))
              if (selectedFilters.length > 0) {
                onFiltersChange([...selectedFilters, ...catalogAdditions])
              } else if (catalogAdditions.length > 0) {
                onFiltersChange([...filters, ...catalogAdditions])
              }
              const selectedCharts = charts.filter((item) => selected.includes(item.id)).map(
                (item) => item.id,
              )
              if (selectedCharts.length > 0) onAddCharts?.(selectedCharts)
              const drawnLayer = MAP_LAYERS.find((item) => selected.includes(item.id) && 'sceneIndex' in item)
              if (drawnLayer && 'sceneIndex' in drawnLayer) {
                onAddMapLayer?.({ sceneIndex: drawnLayer.sceneIndex, title: drawnLayer.title })
              }
              onClose()
            }}
          >
            Add selected
          </button>
        </div>
      </footer>
    </>
  )
}
