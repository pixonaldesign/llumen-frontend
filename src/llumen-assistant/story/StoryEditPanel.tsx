import { useCallback, useEffect, useRef, useState, type ComponentType, type CSSProperties, } from 'react'
import { createPortal } from 'react-dom'
import {
  ArrowLeft,
  CaretDown,
  AppWindow,
  ChartLine,
  Circle,
  ClockCountdown,
  Copy,
  Globe,
  Image as ImageIcon,
  MagnifyingGlass,
  Minus,
  Slideshow,
  Table,
  TextT,
  Timer,
  Trash,
  VideoCamera,
  WaveSine,
  X,
} from '@phosphor-icons/react'
import {
  type BasemapDimension,
  type StoryBackground,
} from './storyBackground'
import type { StoryFilter, StorySlide } from './storyDemoData'
import styles from './StoryEditPanel.module.css'
import { AssetsPicker, type StoryEditChart, type StoryMapLayerPick } from './StoryAssetsPicker'
import { BackgroundPicker, SlideEditor, SlidesOverview } from './StorySlideEditor'

export type StoryEditSection = 'story' | 'slide' | 'assets' | 'map' | 'tools' | 'filters' | 'layers'

export type StoryEditPanelProps = {
  storyTitle: string
  storyDescription: string
  presentationSettings: StoryPresentationSettings
  slides: StorySlide[]
  activeSlideIndex: number
  filters: StoryFilter[]
  onStoryTitleChange: (value: string) => void
  onStoryDescriptionChange: (value: string) => void
  onPresentationSettingsChange: (settings: StoryPresentationSettings) => void
  onSelectSlide: (index: number) => void
  onSlideChange: (slide: StorySlide) => void
  onFiltersChange: (filters: StoryFilter[]) => void
  onAddSlide: () => void
  onDuplicateSlide: (slideId?: string) => void
  onDeleteSlide: (slideId: string) => void
  onDeleteSlides: () => void
  onClose: () => void
  /** Opens the slide editor directly, with no return to the slides list. */
  directSlideEditor?: boolean
  mapStyleId: string
  mapDimension: BasemapDimension
  background: StoryBackground
  onBackgroundChange: (background: StoryBackground) => void
  /** Offers map styles only, for a map that can't show media or color behind it. */
  basemapOnly?: boolean
  /** Places the picked charts (STORY_CHARTS ids) into the slide's grid. */
  onAddCharts?: (chartIds: string[]) => void
  /** The charts the Assets picker offers; defaults to STORY_CHARTS. */
  charts?: StoryEditChart[]
  /** Draws a picked map layer's columns and disks on the map the picker opened for. */
  onAddMapLayer?: (layer: StoryMapLayerPick) => void
  /** Places a tool picked from the Tools menu (see PLACEABLE_TOOLS) on the active slide. */
  onAddTool?: (toolId: string) => void
  section: StoryEditSection
}

export type StoryPresentationSettings = {
  darkLogoName: string
  lightLogoName: string
  textDirection: 'ltr' | 'rtl'
  autoplay: boolean
  multiSlide: boolean
  pagesMode: boolean
}

export function StoryEditPanel({
  storyTitle,
  storyDescription,
  presentationSettings,
  slides,
  activeSlideIndex,
  filters,
  onStoryTitleChange,
  onStoryDescriptionChange,
  onPresentationSettingsChange,
  onSelectSlide,
  onSlideChange,
  onFiltersChange,
  onAddSlide,
  onDuplicateSlide,
  onDeleteSlide,
  onClose,
  directSlideEditor = false,
  mapStyleId,
  mapDimension,
  background,
  onBackgroundChange,
  basemapOnly = false,
  onAddCharts,
  charts,
  onAddMapLayer,
  onAddTool,
  section,
}: StoryEditPanelProps) {
  const [isEditingSlide, setIsEditingSlide] = useState(directSlideEditor)
  const [menuOpen, setMenuOpen] = useState(false)
  const [menuPosition, setMenuPosition] = useState({ top: 0, left: 0 })
  const menuButtonRef = useRef<HTMLButtonElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    setIsEditingSlide(directSlideEditor && section === 'slide')
    setMenuOpen(false)
  }, [section, directSlideEditor])

  const slide = slides[activeSlideIndex]
  const slideHeading = `Slide ${activeSlideIndex + 1}`
  const modalTitle =
    section === 'story'
      ? 'Story Configuration'
      : section === 'assets'
        ? 'Assets & Filters'
        : section === 'filters'
          ? 'Add Filters'
        : section === 'layers'
          ? 'Add Map Layer'
        : section === 'map'
          ? 'Background Configuration'
          : section === 'tools'
          ? 'Tools'
          : isEditingSlide
            ? slideHeading
            : 'Slides Configuration'

  const syncMenuPosition = useCallback(() => {
    const button = menuButtonRef.current
    if (!button) return
    const rect = button.getBoundingClientRect()
    setMenuPosition({
      top: rect.bottom + 8,
      left: Math.min(rect.left, window.innerWidth - 210),
    })
  }, [])

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      if (menuOpen) {
        setMenuOpen(false)
        return
      }
      if (isEditingSlide && !directSlideEditor) {
        setIsEditingSlide(false)
        return
      }
      onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [directSlideEditor, isEditingSlide, menuOpen, onClose])

  useEffect(() => {
    if (!menuOpen) return
    syncMenuPosition()
    const onPointerDown = (event: MouseEvent) => {
      const target = event.target as Node
      if (menuButtonRef.current?.contains(target) || menuRef.current?.contains(target)) return
      setMenuOpen(false)
    }
    const onLayout = () => syncMenuPosition()
    document.addEventListener('mousedown', onPointerDown)
    window.addEventListener('resize', onLayout)
    window.addEventListener('scroll', onLayout, true)
    return () => {
      document.removeEventListener('mousedown', onPointerDown)
      window.removeEventListener('resize', onLayout)
      window.removeEventListener('scroll', onLayout, true)
    }
  }, [menuOpen, syncMenuPosition])

  const patchSlide = <K extends keyof StorySlide>(key: K, value: StorySlide[K]) => {
    onSlideChange({ ...slide, [key]: value })
  }

  return createPortal(
    <div className={styles.modalRoot}>
      <button type="button" className={styles.modalBackdrop} aria-label="Close settings" onClick={onClose} />
      <div
        id="story-edit-modal"
        className={`${styles.panel} ${styles.modal}${
          section === 'assets' || section === 'filters' || section === 'layers' ? ` ${styles.assetsModal}` : ''
        }${section === 'map' ? ` ${styles.mapModal}` : ''}${
          section === 'tools' ? ` ${styles.toolsModal}` : ''
        }`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="story-edit-modal-title"
        dir="ltr"
      >
      {section === 'assets' || section === 'filters' || section === 'layers' ? (
        <AssetsPicker
          filters={filters}
          onFiltersChange={onFiltersChange}
          onAddCharts={onAddCharts}
          charts={charts}
          onAddMapLayer={onAddMapLayer}
          onClose={onClose}
          chartsOnly={section === 'assets'}
          filtersOnly={section === 'filters'}
          layersOnly={section === 'layers'}
        />
      ) : (
      <>
      <header className={styles.header}>
        <div className={styles.headerIdentity}>
          {section === 'slide' && isEditingSlide && !directSlideEditor && (
            <button
              type="button"
              className={styles.backBtn}
              onClick={() => {
                setMenuOpen(false)
                setIsEditingSlide(false)
              }}
              aria-label="Back to slides"
            >
              <ArrowLeft size={18} weight="bold" aria-hidden />
            </button>
          )}
          <div className={styles.headerCopy}>
            <div className={styles.titleLine}>
              <h2 id="story-edit-modal-title" className={styles.title}>
                {modalTitle}
              </h2>
              {section === 'slide' && isEditingSlide && presentationSettings.multiSlide ? (
                <button
                  ref={menuButtonRef}
                  type="button"
                  className={`${styles.titleMenuBtn}${menuOpen ? ` ${styles.titleMenuBtnOpen}` : ''}`}
                  aria-label={isEditingSlide ? 'Slide actions' : 'Edit story menu'}
                  aria-expanded={menuOpen}
                  aria-haspopup="menu"
                  onClick={() => {
                    if (!menuOpen) syncMenuPosition()
                    setMenuOpen((open) => !open)
                  }}
                >
                  <CaretDown size={15} weight="bold" aria-hidden />
                </button>
              ) : null}
            </div>
          </div>
        </div>
        <div className={styles.headerActions}>
          <button
            type="button"
            className={styles.closeBtn}
            onClick={onClose}
            aria-label="Close Story settings"
          >
            <X size={18} weight="bold" aria-hidden />
          </button>
        </div>
      </header>

      {section === 'map' ? (
        <BackgroundPicker
          key={basemapOnly ? `basemap-${mapStyleId}` : 'background'}
          background={background}
          basemapId={mapStyleId}
          basemapDimension={mapDimension}
          basemapOnly={basemapOnly}
          onApply={(next) => {
            onBackgroundChange(next)
            onClose()
          }}
          onCancel={onClose}
        />
      ) : section === 'tools' ? (
        <ToolsSection
          onPlace={(toolId) => {
            onAddTool?.(toolId)
            onClose()
          }}
        />
      ) : section === 'story' ? (
        <StoryConfigForm
          storyTitle={storyTitle}
          storyDescription={storyDescription}
          presentationSettings={presentationSettings}
          onConfirm={(draft) => {
            if (draft.title !== storyTitle) onStoryTitleChange(draft.title)
            if (draft.description !== storyDescription) onStoryDescriptionChange(draft.description)
            if (draft.settings !== presentationSettings) onPresentationSettingsChange(draft.settings)
            onClose()
          }}
          onCancel={onClose}
        />
      ) : (
      <div
        key={section === 'slide' && isEditingSlide ? `slide-${slide.id}` : section}
        className={styles.scroll}
      >
        {section === 'slide' ? (
          isEditingSlide ? (
            <SlideEditor
              part="content"
              slide={slide}
              filters={filters}
              multiSlide={presentationSettings.multiSlide}
              textDirection={presentationSettings.textDirection}
              onTextDirectionChange={(textDirection) =>
                onPresentationSettingsChange({ ...presentationSettings, textDirection })
              }
              onSlideChange={patchSlide}
              onFiltersChange={onFiltersChange}
            />
          ) : (
            <SlidesOverview
              slides={slides}
              activeSlideIndex={activeSlideIndex}
              onEditSlide={(index) => {
                onSelectSlide(index)
                setMenuOpen(false)
                setIsEditingSlide(true)
              }}
              onDuplicateSlide={onDuplicateSlide}
              onDeleteSlide={(slideId) => onDeleteSlide(slideId)}
              onAddSlide={onAddSlide}
              multiSlide={presentationSettings.multiSlide}
            />
          )
        ) : null}
      </div>
      )}
      {menuOpen
        ? createPortal(
            <div
              ref={menuRef}
              className={styles.titleMenu}
              role="menu"
              aria-label={isEditingSlide ? 'Slide actions' : 'Edit story menu'}
              style={
                {
                  top: menuPosition.top,
                  left: menuPosition.left,
                } as CSSProperties
              }
            >
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  onDuplicateSlide()
                  setMenuOpen(false)
                }}
              >
                <Copy size={16} aria-hidden />
                Duplicate
              </button>
              <button
                type="button"
                role="menuitem"
                className={styles.titleMenuDanger}
                disabled={slides.length === 1}
                onClick={() => {
                  onDeleteSlide(slide.id)
                  setMenuOpen(false)
                  setIsEditingSlide(false)
                }}
              >
                <Trash size={16} aria-hidden />
                Delete
              </button>
            </div>,
            document.body,
          )
        : null}
      </>
      )}
      </div>
    </div>,
    document.body,
  )
}

type ToolIcon = ComponentType<{ size?: number; weight?: 'regular'; 'aria-hidden'?: boolean }>
type ToolGroup = 'text' | 'media' | 'misc'
type ToolTab = 'all' | ToolGroup

const TOOL_TABS: { id: ToolTab; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'text', label: 'Text' },
  { id: 'media', label: 'Media' },
  { id: 'misc', label: 'Misc' },
]

const STORY_TOOLS: { id: string; label: string; group: ToolGroup; icon: ToolIcon }[] = [
  { id: 'executive-summary', label: 'Llumen AI Summary', group: 'text', icon: Circle },
  { id: 'image', label: 'Image', group: 'media', icon: ImageIcon },
  { id: 'kpi', label: 'KPI', group: 'text', icon: ChartLine },
  { id: 'link-button', label: 'Link Button', group: 'media', icon: Globe },
  { id: 'modal-button', label: 'Modal Button', group: 'media', icon: AppWindow },
  { id: 'recommendation-body', label: 'Recommendation · body', group: 'text', icon: Circle },
  { id: 'separator', label: 'Separator', group: 'misc', icon: Minus },
  { id: 'slides-reference', label: 'Slides Reference', group: 'media', icon: Slideshow },
  { id: 'spacing', label: 'Spacing', group: 'misc', icon: WaveSine },
  { id: 'subtitle-deck', label: 'Subtitle · deck', group: 'text', icon: Circle },
  { id: 'table', label: 'Table', group: 'text', icon: Table },
  { id: 'text', label: 'Text', group: 'text', icon: TextT },
  { id: 'stopwatch', label: 'Stopwatch', group: 'misc', icon: Timer },
  { id: 'timer', label: 'Timer', group: 'misc', icon: ClockCountdown },
  { id: 'video', label: 'Video', group: 'media', icon: VideoCamera },
  { id: 'weekly-waste-density', label: 'Weekly Waste Density per km² KPI', group: 'text', icon: Circle },
]

/** Tools that go straight onto the slide when picked; the rest are only selected for now. */
const PLACEABLE_TOOLS: ReadonlySet<string> = new Set(['stopwatch', 'timer'])

function ToolsSection({ onPlace }: { onPlace: (toolId: string) => void }) {
  const [tab, setTab] = useState<ToolTab>('all')
  const [query, setQuery] = useState('')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const normalizedQuery = query.trim().toLowerCase()
  const tools = STORY_TOOLS.filter(
    (tool) =>
      (tab === 'all' || tool.group === tab) && tool.label.toLowerCase().includes(normalizedQuery),
  )

  return (
    <div className={styles.toolsBody}>
      <label className={styles.toolsSearch}>
        <MagnifyingGlass size={18} aria-hidden />
        <input
          value={query}
          placeholder="Search custom assets..."
          aria-label="Search custom assets"
          onChange={(event) => setQuery(event.target.value)}
        />
      </label>
      <div className={styles.toolsTabs} role="tablist" aria-label="Tool groups">
        {TOOL_TABS.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            className={`${styles.toolsTab}${tab === item.id ? ` ${styles.toolsTabActive}` : ''}`}
            aria-selected={tab === item.id}
            onClick={() => setTab(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>
      <div className={styles.toolsStage}>
        {tools.length === 0 ? (
          <p className={styles.toolsEmpty}>No matching tools</p>
        ) : (
          tools.map((tool) => {
            const Icon = tool.icon
            const selected = selectedId === tool.id
            return (
              <button
                key={tool.id}
                type="button"
                className={`${styles.toolsRow}${selected ? ` ${styles.toolsRowSelected}` : ''}`}
                aria-pressed={selected}
                onClick={() =>
                  PLACEABLE_TOOLS.has(tool.id) ? onPlace(tool.id) : setSelectedId(selected ? null : tool.id)
                }
              >
                <Icon size={18} weight="regular" aria-hidden />
                <span>{tool.label}</span>
              </button>
            )
          })
        )}
      </div>
    </div>
  )
}

type StoryConfigDraft = { title: string; description: string; settings: StoryPresentationSettings }

/** The story's settings stay a draft until Confirm; Cancel, Escape, the backdrop and the close button drop it. */
function StoryConfigForm({
  storyTitle,
  storyDescription,
  presentationSettings,
  onConfirm,
  onCancel,
}: {
  storyTitle: string
  storyDescription: string
  presentationSettings: StoryPresentationSettings
  onConfirm: (draft: StoryConfigDraft) => void
  onCancel: () => void
}) {
  const [draft, setDraft] = useState<StoryConfigDraft>(() => ({
    title: storyTitle,
    description: storyDescription,
    settings: presentationSettings,
  }))
  const canConfirm = draft.title.trim().length > 0

  return (
    <>
      <div className={styles.scroll}>
        <MainContentTab
          storyTitle={draft.title}
          storyDescription={draft.description}
          presentationSettings={draft.settings}
          onStoryTitleChange={(title) => setDraft((current) => ({ ...current, title }))}
          onStoryDescriptionChange={(description) => setDraft((current) => ({ ...current, description }))}
          onPresentationSettingsChange={(settings) => setDraft((current) => ({ ...current, settings }))}
        />
      </div>
      <footer className={styles.mapStyleFooter}>
        <button type="button" className={styles.secondaryBtn} onClick={onCancel}>
          Cancel
        </button>
        <button type="button" className={styles.assetsNext} disabled={!canConfirm} onClick={() => onConfirm(draft)}>
          Confirm
        </button>
      </footer>
    </>
  )
}

function MainContentTab({
  storyTitle,
  storyDescription,
  presentationSettings,
  onStoryTitleChange,
  onStoryDescriptionChange,
  onPresentationSettingsChange,
}: {
  storyTitle: string
  storyDescription: string
  presentationSettings: StoryPresentationSettings
  onStoryTitleChange: (value: string) => void
  onStoryDescriptionChange: (value: string) => void
  onPresentationSettingsChange: (settings: StoryPresentationSettings) => void
}) {
  const patchSettings = <K extends keyof StoryPresentationSettings>(
    key: K,
    value: StoryPresentationSettings[K],
  ) => onPresentationSettingsChange({ ...presentationSettings, [key]: value })

  return (
    <section className={styles.section}>
      <label className={styles.field}>
        <span className={styles.label}>Story title</span>
        <input
          className={styles.input}
          maxLength={100}
          value={storyTitle}
          onChange={(event) => onStoryTitleChange(event.target.value)}
        />
        <span className={styles.charCount}>{storyTitle.length}/100</span>
      </label>
      <label className={styles.field}>
        <span className={styles.label}>Description</span>
        <textarea
          className={styles.textarea}
          rows={3}
          maxLength={300}
          value={storyDescription}
          onChange={(event) => onStoryDescriptionChange(event.target.value)}
        />
        <span className={styles.charCount}>{storyDescription.length}/300</span>
      </label>
      <SettingToggle
        label="Enable Autoplay Button"
        checked={presentationSettings.autoplay}
        onChange={(checked) => patchSettings('autoplay', checked)}
      />
      {presentationSettings.multiSlide ? (
        <div className={styles.field}>
          <span className={styles.label}>Navigation mode</span>
          <div className={styles.navModes} role="group" aria-label="Navigation mode">
            {NAV_MODES.map((mode) => {
              const selected = presentationSettings.pagesMode === (mode.id === 'tabbed')
              return (
                <button
                  key={mode.id}
                  type="button"
                  className={`${styles.navMode}${selected ? ` ${styles.navModeActive}` : ''}`}
                  aria-pressed={selected}
                  onClick={() => patchSettings('pagesMode', mode.id === 'tabbed')}
                >
                  <NavModeWireframe mode={mode.id} />
                  <span className={styles.navModeCopy}>
                    <span className={styles.navModeName}>{mode.label}</span>
                    <span className={styles.navModeHint}>{mode.hint}</span>
                  </span>
                </button>
              )
            })}
          </div>
        </div>
      ) : null}
    </section>
  )
}

type NavModeId = 'tabbed' | 'sequential'

const NAV_MODES: { id: NavModeId; label: string; hint: string }[] = [
  { id: 'tabbed', label: 'Tabbed', hint: 'Page titles as tabs across the top' },
  { id: 'sequential', label: 'Sequential', hint: 'Step through slides with arrows' },
]

/** A miniature story slide: insight cards down the left over the map, and the mode's navigation. */
function NavModeWireframe({ mode }: { mode: NavModeId }) {
  return (
    <svg className={styles.navModeArt} viewBox="0 0 120 68" aria-hidden>
      <rect className={styles.wfFrame} x="0.5" y="0.5" width="119" height="67" rx="6" />
      {mode === 'tabbed' ? (
        <>
          <rect className={styles.wfAccent} x="8" y="7" width="26" height="8" rx="4" />
          <rect className={styles.wfMuted} x="37" y="7" width="22" height="8" rx="4" />
          <rect className={styles.wfMuted} x="62" y="7" width="22" height="8" rx="4" />
        </>
      ) : (
        <>
          <rect className={styles.wfMuted} x="8" y="8" width="34" height="6" rx="3" />
          <rect className={styles.wfOutline} x="41.5" y="52.5" width="37" height="10" rx="5" />
          <path className={styles.wfAccentLine} d="M50 55.5 47.5 57.5 50 59.5M70 55.5 72.5 57.5 70 59.5" />
          <rect className={styles.wfAccent} x="55" y="56" width="10" height="3" rx="1.5" />
        </>
      )}
      <rect className={styles.wfMuted} x="8" y="21" width="28" height="12" rx="2" />
      <rect className={styles.wfMuted} x="8" y="36" width="28" height="12" rx="2" />
      <rect className={styles.wfFaint} x="44" y="21" width="68" height="27" rx="3" />
    </svg>
  )
}

function SettingToggle({
  label,
  checked,
  onChange,
}: {
  label: string
  checked: boolean
  onChange: (checked: boolean) => void
}) {
  return (
    <div className={styles.toggleSetting}>
      <span className={styles.label}>{label}</span>
      <button
        type="button"
        role="switch"
        className={`${styles.switch}${checked ? ` ${styles.switchOn}` : ''}`}
        aria-checked={checked}
        aria-label={label}
        onClick={() => onChange(!checked)}
      >
        <span className={styles.switchThumb} />
      </button>
    </div>
  )
}
