/** The story editor's slide pages: the slides overview, the background picker and the slide editor. */
import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react'
import { createPortal } from 'react-dom'
import { Check, Copy, DotsThreeVertical, PencilSimple, Plus, Question, Play, Trash, UploadSimple } from '@phosphor-icons/react'
import { storyThumbLayers, landingAssets } from '../landing/landingAssets'
import { STORY_MAP_STYLE } from './storyMapStyle'
import { BACKGROUND_COLOR_GROUPS, BACKGROUND_COLORS, BACKGROUND_MEDIA_PRESETS, BACKGROUND_MEDIA_TYPES, BACKGROUND_TABS, DEFAULT_BACKGROUND_COLOR, colorBackground, mediaBackground, type BackgroundMediaSource, type BackgroundMediaType, type BackgroundTab, type BasemapDimension, type StoryBackground } from './storyBackground'
import { InlineColorPicker } from './StoryCustomColorPicker'
import type { StoryFilter, StorySlide } from './storyDemoData'
import styles from './StoryEditPanel.module.css'

const SLIDE_THUMB_VARIANTS = ['map', 'chart', 'satellite'] as const

function TextDirectionField({
  value,
  onChange,
}: {
  value: 'ltr' | 'rtl'
  onChange: (value: 'ltr' | 'rtl') => void
}) {
  return (
    <div className={styles.inlineSetting}>
      <span className={styles.label}>Text Direction</span>
      <div className={`${styles.segmentedControl} ${styles.segmentedControlCompact}`} aria-label="Text direction">
        <button
          type="button"
          className={`${styles.segmentedBtn}${value === 'ltr' ? ` ${styles.segmentedBtnActive}` : ''}`}
          aria-pressed={value === 'ltr'}
          onClick={() => onChange('ltr')}
        >
          Left to Right
        </button>
        <button
          type="button"
          className={`${styles.segmentedBtn}${value === 'rtl' ? ` ${styles.segmentedBtnActive}` : ''}`}
          aria-pressed={value === 'rtl'}
          onClick={() => onChange('rtl')}
        >
          Right to Left
        </button>
      </div>
    </div>
  )
}

export function SlidesOverview({
  slides,
  activeSlideIndex,
  onEditSlide,
  onDuplicateSlide,
  onDeleteSlide,
  onAddSlide,
  multiSlide,
}: {
  slides: StorySlide[]
  activeSlideIndex: number
  onEditSlide: (index: number) => void
  onDuplicateSlide: (slideId?: string) => void
  onDeleteSlide: (slideId: string) => void
  onAddSlide: () => void
  multiSlide: boolean
}) {
  const [menuSlideId, setMenuSlideId] = useState<string | null>(null)
  const [menuPosition, setMenuPosition] = useState({ top: 0, left: 0 })
  const menuButtonRef = useRef<HTMLButtonElement | null>(null)
  const menuRef = useRef<HTMLDivElement>(null)

  const placeSlideMenu = useCallback((button: HTMLButtonElement) => {
    const rect = button.getBoundingClientRect()
    const width = 200
    const height = 92
    const left = Math.max(8, Math.min(rect.right - width, window.innerWidth - width - 8))
    const below = rect.bottom + 8
    const top = below + height > window.innerHeight ? Math.max(8, rect.top - 8 - height) : below
    setMenuPosition({ top, left })
  }, [])

  useEffect(() => {
    if (!menuSlideId) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      event.preventDefault()
      event.stopImmediatePropagation()
      setMenuSlideId(null)
    }
    const onPointerDown = (event: MouseEvent) => {
      const target = event.target as Node
      if (menuButtonRef.current?.contains(target) || menuRef.current?.contains(target)) return
      setMenuSlideId(null)
    }
    const onLayout = () => {
      if (menuButtonRef.current) placeSlideMenu(menuButtonRef.current)
    }
    window.addEventListener('keydown', onKeyDown, true)
    document.addEventListener('mousedown', onPointerDown)
    window.addEventListener('resize', onLayout)
    window.addEventListener('scroll', onLayout, true)
    return () => {
      window.removeEventListener('keydown', onKeyDown, true)
      document.removeEventListener('mousedown', onPointerDown)
      window.removeEventListener('resize', onLayout)
      window.removeEventListener('scroll', onLayout, true)
    }
  }, [menuSlideId, placeSlideMenu])
  return (
    <section className={styles.section}>
      <div className={styles.sectionHeading}>
        <div>
          <h3 className={`${styles.sectionTitle} ${styles.sectionTitleLarge}`}>Slides</h3>
        </div>
        {multiSlide ? (
          <button type="button" className={styles.addBtn} onClick={onAddSlide}>
            <Plus size={15} weight="bold" aria-hidden />
            Add slide
          </button>
        ) : null}
      </div>
      <div className={styles.slideList}>
        {slides.map((item, index) => {
          const thumbnail = storyThumbLayers(
            SLIDE_THUMB_VARIANTS[index % SLIDE_THUMB_VARIANTS.length],
          )
          return (
            <div
              key={item.id}
              className={`${styles.slideItem}${index === activeSlideIndex ? ` ${styles.slideItemActive}` : ''}`}
            >
              <button
                type="button"
                className={styles.slideItemSelect}
                onClick={() => onEditSlide(index)}
                aria-current={index === activeSlideIndex ? 'true' : undefined}
                aria-label={`Edit slide ${index + 1}: ${item.title}`}
              >
                <span className={styles.slideThumbnail} aria-hidden>
                  <span className={styles.slideThumbnailLayers}>
                    <img src={thumbnail.image} alt="" />
                    {thumbnail.overlay ? <img src={thumbnail.overlay} alt="" /> : null}
                  </span>
                </span>
                <span className={styles.slideItemMeta}>
                  <span className={styles.slideItemCopy}>
                    <span className={styles.slideTitleLine}>
                      <span className={styles.slideNumber}>{index + 1}.</span>
                      <span className={styles.slideItemTitle}>{item.title}</span>
                    </span>
                    <span className={styles.slideItemDetails}>
                      <span>{item.layout === 'sidebar' ? 'Sidebar' : 'Full width'}</span>
                      {item.layout === 'sidebar' ? (
                        <span>{item.sidebarWidth === 'small' ? 'Small sidebar' : 'Large sidebar'}</span>
                      ) : null}
                      <span>{item.focusLayout ? 'Focus on' : 'Focus off'}</span>
                    </span>
                  </span>
                </span>
              </button>
              {multiSlide ? (
                <div className={styles.slideItemActions}>
                  <button
                    type="button"
                    className={`${styles.slideMenuBtn}${menuSlideId === item.id ? ` ${styles.slideMenuBtnOpen}` : ''}`}
                    aria-label={`Actions for ${item.title}`}
                    aria-haspopup="menu"
                    aria-expanded={menuSlideId === item.id}
                    onClick={(event) => {
                      const button = event.currentTarget
                      if (menuSlideId === item.id) {
                        setMenuSlideId(null)
                        return
                      }
                      menuButtonRef.current = button
                      placeSlideMenu(button)
                      setMenuSlideId(item.id)
                    }}
                  >
                    <DotsThreeVertical size={18} weight="bold" aria-hidden />
                  </button>
                </div>
              ) : null}
            </div>
          )
        })}
      </div>
      {menuSlideId
        ? createPortal(
            <div
              ref={menuRef}
              className={styles.titleMenu}
              role="menu"
              aria-label="Slide actions"
              style={{ top: menuPosition.top, left: menuPosition.left }}
            >
              <button
                type="button"
                role="menuitem"
                onClick={() => {
                  onDuplicateSlide(menuSlideId)
                  setMenuSlideId(null)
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
                  onDeleteSlide(menuSlideId)
                  setMenuSlideId(null)
                }}
              >
                <Trash size={16} aria-hidden />
                Remove
              </button>
            </div>,
            document.body,
          )
        : null}
    </section>
  )
}

const MAP_STYLE_OPTIONS = [
  {
    id: 'aimsun-teal',
    name: 'Dark Teal',
    description: 'Teal tint, balanced contrast, suits most data colours',
    url: STORY_MAP_STYLE,
    image: landingAssets.mapStyleAimsunTeal,
  },
  {
    id: 'aimsun-base',
    name: 'Dark Navy',
    description: 'Navy base, bright roads, supports digital twin facades',
    url: 'mapbox://styles/mapbox/dark-v11',
    image: landingAssets.mapStyleAimsunBase,
  },
  {
    id: 'aimsun-default',
    name: 'Dark Neutral',
    description: 'Near-black, low detail, minimal distraction',
    url: 'mapbox://styles/mapbox/navigation-night-v1',
    image: landingAssets.mapStyleAimsunDefault,
  },
  {
    id: 'aimsun-light',
    name: 'Muted Violet',
    description: 'Soft violet, low contrast, gentle backdrop for light data',
    url: 'mapbox://styles/mapbox/light-v11',
    image: landingAssets.mapStyleAimsunLight,
  },
  {
    id: 'dubai-dark-blue',
    name: 'Bright Blue',
    description: 'Vivid blue, strong coastlines, makes the map the hero',
    image: landingAssets.mapStyleDubaiDarkBlue,
  },
  {
    id: 'itc',
    name: 'Satellite Dark',
    description: 'Natural terrain, dimmed imagery, best for real-world context',
    image: landingAssets.mapStyleItc,
  },
] as const

export function BackgroundPicker({
  background,
  basemapId,
  basemapDimension,
  basemapOnly,
  onApply,
  onCancel,
}: {
  background: StoryBackground
  basemapId: string
  basemapDimension: BasemapDimension
  basemapOnly: boolean
  onApply: (background: StoryBackground) => void
  onCancel: () => void
}) {
  const [tab, setTab] = useState<BackgroundTab>(basemapOnly ? 'basemap' : background.kind)
  const [stylesList, setStylesList] = useState<
    { id: string; name: string; description: string; url?: string; image?: string }[]
  >([...MAP_STYLE_OPTIONS])
  const [selectedId, setSelectedId] = useState(basemapId)
  const [customOpen, setCustomOpen] = useState(false)
  const [customUrl, setCustomUrl] = useState('')
  const [mediaType, setMediaType] = useState<BackgroundMediaType>(
    background.kind === 'media' ? background.mediaType : 'image',
  )
  const [pickedMedia, setPickedMedia] = useState<Partial<Record<BackgroundMediaType, BackgroundMediaSource>>>(
    background.kind === 'media' ? { [background.mediaType]: background } : {},
  )
  const [uploadedMedia, setUploadedMedia] = useState<Partial<Record<BackgroundMediaType, BackgroundMediaSource>>>(
    background.kind === 'media' &&
      !BACKGROUND_MEDIA_PRESETS[background.mediaType].some((preset) => preset.src === background.src)
      ? { [background.mediaType]: background }
      : {},
  )
  const [dragging, setDragging] = useState(false)
  const [color, setColor] = useState(background.kind === 'color' ? background.color : DEFAULT_BACKGROUND_COLOR)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const selected = stylesList.find((style) => style.id === selectedId)
  const mediaOption = BACKGROUND_MEDIA_TYPES.find((item) => item.id === mediaType) ?? BACKGROUND_MEDIA_TYPES[0]
  const mediaPresets = BACKGROUND_MEDIA_PRESETS[mediaType]
  const mediaReady = pickedMedia[mediaType] ?? mediaPresets[0]
  const uploaded = uploadedMedia[mediaType]
  const mediaOptions: (BackgroundMediaSource & { thumb?: string })[] = uploaded
    ? [...mediaPresets, uploaded]
    : mediaPresets
  const pickMedia = (source: BackgroundMediaSource) =>
    setPickedMedia((current) => ({ ...current, [source.mediaType]: source }))

  const addCustomStyle = () => {
    const url = customUrl.trim()
    if (!url) return
    const id = `custom-${Date.now()}`
    setStylesList((items) => [
      ...items,
      { id, name: 'Custom style', description: url, url, image: landingAssets.assetLayerTerrain },
    ])
    setSelectedId(id)
    setCustomUrl('')
    setCustomOpen(false)
  }

  const pickFile = (file: File | undefined) => {
    if (!file) return
    const type: BackgroundMediaType | null = file.type.startsWith('video/')
      ? 'video'
      : file.type.startsWith('image/')
        ? 'image'
        : null
    if (!type) return
    const source = { mediaType: type, src: URL.createObjectURL(file), name: file.name }
    setMediaType(type)
    pickMedia(source)
    setUploadedMedia((current) => ({ ...current, [type]: source }))
  }

  const isCustomColor = !BACKGROUND_COLORS.includes(color)
  const canApply =
    tab === 'basemap' ? Boolean(selected?.url) : tab === 'media' ? true : Boolean(color)

  const apply = () => {
    if (tab === 'basemap') {
      if (!selected?.url) return
      onApply({ kind: 'basemap', id: selected.id, url: selected.url, dimension: basemapDimension })
    } else if (tab === 'media') {
      onApply(
        background.kind === 'media' && background.src === mediaReady.src
          ? background
          : mediaBackground({ mediaType: mediaReady.mediaType, src: mediaReady.src, name: mediaReady.name }),
      )
    } else {
      onApply(
        background.kind === 'color' && background.color === color
          ? background
          : colorBackground(color, background.kind === 'color' ? background : undefined),
      )
    }
  }

  return (
    <div className={styles.mapStyleBody}>
      <div className={`${styles.toolsTabs} ${styles.backgroundTabs}`} role="tablist" aria-label="Background types">
        {BACKGROUND_TABS.filter((item) => !basemapOnly || item.id === 'basemap').map((item) => (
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
      {tab === 'media' ? (
        <>
          <div className={styles.mapStyleIntro}>
            <p className={styles.mapStyleHint}>Use an image or a video as your slide&apos;s background</p>
            <div className={`${styles.segmentedControl} ${styles.backgroundMediaSwitch}`} role="radiogroup" aria-label="Media type">
              {BACKGROUND_MEDIA_TYPES.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  role="radio"
                  aria-checked={mediaType === item.id}
                  className={`${styles.segmentedBtn}${mediaType === item.id ? ` ${styles.segmentedBtnActive}` : ''}`}
                  onClick={() => setMediaType(item.id)}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
          <div className={`${styles.mapStyleStage} ${styles.backgroundMediaStage}`}>
            <input
              ref={fileInputRef}
              className={styles.fileInput}
              type="file"
              accept={mediaOption.accept}
              aria-label={`Upload ${mediaOption.label.toLowerCase()}`}
              onChange={(event) => {
                pickFile(event.target.files?.[0])
                event.target.value = ''
              }}
            />
            <button
              type="button"
              className={`${styles.backgroundDrop} ${styles.backgroundDropFilled} ${styles.backgroundDropCompact}${
                dragging ? ` ${styles.backgroundDropActive}` : ''
              }`}
              onClick={() => fileInputRef.current?.click()}
              onDragOver={(event) => {
                event.preventDefault()
                setDragging(true)
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={(event) => {
                event.preventDefault()
                setDragging(false)
                pickFile(event.dataTransfer.files?.[0])
              }}
            >
              {mediaReady.mediaType === 'video' ? (
                <video className={styles.backgroundDropMedia} src={mediaReady.src} autoPlay muted loop playsInline />
              ) : (
                <img className={styles.backgroundDropMedia} src={mediaReady.src} alt="" />
              )}
              <span className={styles.backgroundDropCaption}>
                <span className={styles.mapStyleCardName}>{mediaReady.name}</span>
                <span className={styles.mapStyleCardDesc}>Click or drop a file to replace</span>
              </span>
            </button>
            <div
              className={styles.backgroundImageRow}
              role="radiogroup"
              aria-label={mediaType === 'video' ? 'Background videos' : 'Background images'}
            >
              {mediaOptions.map((option) => (
                <button
                  key={option.src}
                  type="button"
                  role="radio"
                  aria-checked={mediaReady.src === option.src}
                  aria-label={option.name}
                  title={option.name}
                  className={`${styles.backgroundImageTile}${
                    mediaReady.src === option.src ? ` ${styles.backgroundImageTileActive}` : ''
                  }`}
                  onClick={() => pickMedia(option)}
                >
                  {option.thumb || option.mediaType === 'image' ? (
                    <img src={option.thumb ?? option.src} alt="" loading="lazy" />
                  ) : (
                    <video src={option.src} muted playsInline preload="metadata" />
                  )}
                  {option.mediaType === 'video' ? (
                    <span className={styles.backgroundImagePlay} aria-hidden>
                      <Play size={10} weight="fill" />
                    </span>
                  ) : null}
                  {mediaReady.src === option.src ? (
                    <span className={styles.backgroundImageCheck} aria-hidden>
                      <Check size={12} weight="bold" />
                    </span>
                  ) : null}
                </button>
              ))}
              <button
                type="button"
                className={`${styles.backgroundImageTile} ${styles.backgroundImageUpload}`}
                onClick={() => fileInputRef.current?.click()}
              >
                <UploadSimple size={18} weight="regular" aria-hidden />
                <span>Upload</span>
              </button>
            </div>
          </div>
        </>
      ) : tab === 'color' ? (
        <>
          <div className={styles.mapStyleIntro}>
            <p className={styles.mapStyleHint}>Pick a solid color for your slide&apos;s background</p>
          </div>
          <div className={styles.mapStyleStage}>
            <div className={styles.backgroundColorLayout}>
              <div className={styles.backgroundSwatchField}>
                {(isCustomColor
                  ? [...BACKGROUND_COLOR_GROUPS, { id: 'custom', label: 'Custom', colors: [color] }]
                  : BACKGROUND_COLOR_GROUPS
                ).map((group) => (
                  <div key={group.id} className={styles.backgroundSwatchGroup} role="group" aria-label={group.label}>
                    <span className={styles.backgroundSwatchGroupLabel}>{group.label}</span>
                    <div className={styles.backgroundColorGrid}>
                      {group.colors.map((swatch) => (
                        <button
                          key={swatch}
                          type="button"
                          className={`${styles.colorDot}${swatch === color ? ` ${styles.colorDotSelected}` : ''}`}
                          style={{ '--swatch': swatch } as CSSProperties}
                          aria-label={`${group.label} ${swatch.toUpperCase()}`}
                          aria-pressed={swatch === color}
                          onClick={() => setColor(swatch)}
                        />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
              <div className={styles.backgroundColorCustom}>
                <InlineColorPicker title="Custom color" value={color} onChange={setColor} />
              </div>
            </div>
          </div>
        </>
      ) : (
      <>
      <div className={styles.mapStyleIntro}>
        <p className={styles.mapStyleHint}>Select a map style for your slides&apos;s background</p>
        <button type="button" className={styles.addBtn} onClick={() => setCustomOpen((open) => !open)}>
          <Plus size={15} weight="bold" aria-hidden />
          Custom Style URL
        </button>
      </div>
      {customOpen ? (
        <form
          className={styles.mapStyleCustom}
          onSubmit={(event) => {
            event.preventDefault()
            addCustomStyle()
          }}
        >
          <input
            className={styles.input}
            value={customUrl}
            placeholder="mapbox://styles/..."
            aria-label="Custom style URL"
            onChange={(event) => setCustomUrl(event.target.value)}
          />
          <button type="submit" className={styles.secondaryBtn} disabled={!customUrl.trim()}>
            Add
          </button>
        </form>
      ) : null}
      <div className={styles.mapStyleStage}>
        <div className={styles.mapStyleGrid}>
          {stylesList.map((style) => (
            <div key={style.id} className={styles.mapStyleItem}>
              <button
                type="button"
                className={`${styles.assetCard} ${styles.mapStyleCard}${
                  selectedId === style.id ? ` ${styles.assetCardSelected}` : ''
                }`}
                aria-pressed={selectedId === style.id}
                onClick={() => setSelectedId(style.id)}
              >
                <span className={styles.assetCardClip}>
                  <span className={styles.assetCardImage}>
                    {style.image ? (
                      <img src={style.image} alt="" />
                    ) : (
                      <Question className={styles.mapStyleEmpty} size={42} weight="regular" aria-hidden />
                    )}
                  </span>
                  <span className={styles.assetCardTitle}>
                    <span className={styles.mapStyleCardName}>{style.name}</span>
                    <span className={styles.mapStyleCardDesc}>{style.description}</span>
                  </span>
                </span>
              </button>
            </div>
          ))}
        </div>
      </div>
      </>
      )}
      <footer className={styles.mapStyleFooter}>
        <button type="button" className={styles.secondaryBtn} onClick={onCancel}>
          Cancel
        </button>
        <button type="button" className={styles.assetsNext} disabled={!canApply} onClick={apply}>
          Apply Background
        </button>
      </footer>
    </div>
  )
}

export function SlideEditor({
  part,
  slide,
  filters,
  multiSlide,
  textDirection,
  onTextDirectionChange,
  onSlideChange,
  onFiltersChange,
}: {
  part: 'content' | 'assets'
  slide: StorySlide
  filters: StoryFilter[]
  multiSlide: boolean
  textDirection?: 'ltr' | 'rtl'
  onTextDirectionChange?: (value: 'ltr' | 'rtl') => void
  onSlideChange: <K extends keyof StorySlide>(key: K, value: StorySlide[K]) => void
  onFiltersChange: (filters: StoryFilter[]) => void
}) {
  const [editingFilterId, setEditingFilterId] = useState<string | null>(null)

  return (
    <>
      {part === 'content' ? (
      <>
      <section className={styles.section}>
        <div className={styles.sectionHeading}>
          <div>
            <h3 className={`${styles.sectionTitle} ${styles.sectionTitleLarge}`}>Content</h3>
          </div>
        </div>
        {multiSlide ? (
          <label className={styles.field}>
            <span className={styles.label}>Heading</span>
            <input
              className={styles.input}
              value={slide.title}
              onChange={(event) => onSlideChange('title', event.target.value)}
            />
          </label>
        ) : null}
        <label className={styles.field}>
          <span className={styles.label}>Slide description</span>
          <textarea
            className={styles.textarea}
            rows={4}
            value={slide.finding}
            onChange={(event) => onSlideChange('finding', event.target.value)}
          />
        </label>
      </section>

      <section className={styles.section}>
        <div className={styles.sectionHeading}>
          <div>
            <h3 className={`${styles.sectionTitle} ${styles.sectionTitleLarge}`}>Layout</h3>
          </div>
        </div>
        {textDirection && onTextDirectionChange ? (
          <TextDirectionField value={textDirection} onChange={onTextDirectionChange} />
        ) : null}
      </section>
      </>
      ) : null}

      {part === 'assets' ? (
      <>
      <section className={styles.section}>
        <div className={styles.sectionHeading}>
          <div>
            <h3 className={`${styles.sectionTitle} ${styles.sectionTitleLarge}`}>Filters</h3>
          </div>
          <button
            type="button"
            className={styles.addBtn}
            onClick={() =>
              onFiltersChange([
                ...filters,
                {
                  id: `custom-${Date.now()}`,
                  label: 'New filter',
                  removable: true,
                },
              ])
            }
          >
            <Plus size={15} weight="bold" aria-hidden />
            Add filter
          </button>
        </div>
        <div className={styles.filterList}>
          {filters.map((filter, index) => (
            <div className={styles.filterRow} key={filter.id}>
              <span className={styles.filterNumber}>{index + 1}</span>
              {editingFilterId === filter.id ? (
                <input
                  className={styles.filterInput}
                  aria-label={`Filter ${index + 1}`}
                  value={filter.label}
                  autoFocus
                  onChange={(event) =>
                    onFiltersChange(
                      filters.map((item) =>
                        item.id === filter.id ? { ...item, label: event.target.value } : item,
                      ),
                    )
                  }
                  onBlur={() => setEditingFilterId(null)}
                  onKeyDown={(event) => {
                    if (event.key === 'Escape') {
                      event.stopPropagation()
                      setEditingFilterId(null)
                      return
                    }
                    if (event.key === 'Enter') {
                      event.currentTarget.blur()
                    }
                  }}
                />
              ) : (
                <span className={styles.filterLabel}>{filter.label}</span>
              )}
              <div className={styles.filterActions}>
                <button
                  type="button"
                  className={`${styles.slideActionBtn} ${styles.inlineEditBtn}`}
                  aria-label={`Edit filter ${index + 1}`}
                  title="Edit filter"
                  onClick={() => setEditingFilterId(filter.id)}
                >
                  <PencilSimple size={15} aria-hidden />
                </button>
                <button
                  type="button"
                  className={`${styles.slideActionBtn} ${styles.slideActionDanger}`}
                  aria-label={`Remove ${filter.label} filter`}
                  title="Remove filter"
                  onClick={() => {
                    if (editingFilterId === filter.id) setEditingFilterId(null)
                    onFiltersChange(filters.filter((item) => item.id !== filter.id))
                  }}
                >
                  <Trash size={15} aria-hidden />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
      </>
      ) : null}

    </>
  )
}
