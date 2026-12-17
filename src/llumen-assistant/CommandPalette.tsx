import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import {
  Aperture,
  Browser,
  Buildings,
  ChatCircle,
  Check,
  Columns,
  Cube,
  Gauge,
  GearSix,
  Lightbulb,
  ListBullets,
  MagnifyingGlass,
  NavigationArrow,
  PaintBrush,
  SquaresFour,
  SquareHalf,
  VideoCamera,
  type Icon,
} from '@phosphor-icons/react'
import type { AssetBuilderStart } from '../asset-builder/AssetBuilder'
import type { VisualType } from '../asset-builder/visualCatalog'
import { isReplaying } from '../demo-recorder/recorderStore'
import { useDemoCommandBridge, useDemoCommands } from '../demo-recorder/useDemoCommands'
import { helpHref } from '../help/routes'
import type { SettingsGroup } from '../platform-settings/settingsPages'
import { DEMO_SPACE, DEMO_SPACE_OPTIONS, switchDemoSpace } from './demoSpace'
import type { ChatInteractionModel } from './interactionModel'
import type { TopBarView } from './landing/LandingTopBar'
import {
  COMPARISON_SPLIT_OPTIONS,
  FINDINGS_STYLE_OPTIONS,
  STUDIO_SHADER_OPTIONS,
  STUDIO_STYLE_OPTIONS,
  type ComparisonSplit,
  type FindingsStyle,
  type LandingVariant,
  type StudioShader,
  type StudioStyle,
  type TopBarVariant,
} from './prototypeChrome'
import { setStudioPreviewState, useStudioPreviewState, type StudioPreviewState } from './studio/studioPreviewState'
import styles from './CommandPalette.module.css'

type Command = {
  id: string
  group: string
  /** A heading inside the group. */
  section?: string
  label: string
  hint: string
  active?: boolean
  /** No longer used in demos; kept reachable for reference. */
  archived?: boolean
  /** Keyboard shortcut that runs the command outside the palette. */
  shortcut?: string
  run: () => void
}

/** The sidebar: every command, or one group's. The list keeps this order too. */
const SIDEBAR = [
  { heading: null, tabs: [{ name: 'All', icon: ListBullets }] },
  {
    heading: 'Open',
    tabs: [
      { name: 'Go to', icon: NavigationArrow },
      { name: 'Asset builder', icon: Cube },
      { name: 'Settings', icon: GearSix },
    ],
  },
  {
    heading: 'Switch',
    tabs: [
      { name: 'Space', icon: Buildings },
      { name: 'Landing', icon: Browser },
      { name: 'Findings', icon: Lightbulb },
      { name: 'Studio', icon: SquaresFour },
      { name: 'Shaders', icon: PaintBrush },
      { name: 'Comparison', icon: Columns },
      { name: 'Top bar', icon: SquareHalf },
      { name: 'UX', icon: ChatCircle },
    ],
  },
  {
    heading: 'Preview',
    tabs: [
      { name: 'States', icon: Gauge },
      { name: 'Aurora', icon: Aperture },
      { name: 'Demo', icon: VideoCamera },
    ],
  },
] as const satisfies readonly { heading: string | null; tabs: readonly { name: string; icon: Icon }[] }[]
type Tab = (typeof SIDEBAR)[number]['tabs'][number]['name']
/** The recorder is dev only, so its tab is too. */
const SECTIONS = SIDEBAR.map(({ heading, tabs }) => ({
  heading,
  tabs: (tabs as readonly { name: Tab; icon: Icon }[]).filter(({ name }) => name !== 'Demo' || import.meta.env.DEV),
}))
const TABS = SECTIONS.flatMap(({ tabs }) => tabs.map(({ name }) => name))

/** Lists that live with the views they open, fetched with them so they stay out of the first download. */
type Catalog = { visuals: { section: string; visuals: VisualType[] }[]; settings: readonly SettingsGroup[] }
const EMPTY_CATALOG: Catalog = { visuals: [], settings: [] }

async function loadCatalog(): Promise<Catalog> {
  const [{ VISUAL_CATEGORIES, visualTypesForCategory }, { SETTINGS_GROUPS }] = await Promise.all([
    import('../asset-builder/visualCatalog'),
    import('../platform-settings/settingsPages'),
  ])
  return {
    visuals: VISUAL_CATEGORIES.map(({ id, label }) => ({ section: label, visuals: visualTypesForCategory(id) })),
    settings: SETTINGS_GROUPS,
  }
}

/** Forced data states for reviewing Studio's asset cards and list. */
const PREVIEW_STATE_OPTIONS: { state: StudioPreviewState; label: string; hint: string }[] = [
  { state: 'ready', label: 'Data · Live', hint: 'Cards show their data' },
  { state: 'loading', label: 'Data · Card loading', hint: 'Skeletons, then the error after 15 s' },
  { state: 'error', label: 'Data · Card error', hint: "Couldn't load data, with Retry" },
  { state: 'loading-list', label: 'Data · List loading', hint: 'Placeholder cards on Assets' },
  { state: 'no-thumbnail', label: 'Data · No thumbnails', hint: 'Every card on its mesh cover' },
]

export type CommandPaletteProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  landing: LandingVariant
  topBar: TopBarVariant
  ux: ChatInteractionModel
  onLanding: (next: LandingVariant) => void
  onTopBar: (next: TopBarVariant) => void
  onUx: (next: ChatInteractionModel) => void
  findingsStyle: FindingsStyle
  studioStyle: StudioStyle
  onFindingsStyle: (next: FindingsStyle) => void
  onStudioStyle: (next: StudioStyle) => void
  studioShader: StudioShader
  onStudioShader: (next: StudioShader) => void
  comparisonSplit: ComparisonSplit
  onComparisonSplit: (next: ComparisonSplit) => void
  onOpenAurora: () => void
  onCurrentAurora: () => void
  onDualStateAurora: () => void
  /** The space's own alert, e.g. Dubai's potential rain flood; null hides the command. */
  spaceAlerts: { label: string; hint: string }[]
  onSpaceAlert: (index: number) => void
  onView: (next: TopBarView) => void
  onSettingsPage: (id: string) => void
  onAssetBuilder: (start: AssetBuilderStart) => void
  onLandingLoader: (mode: 'play' | 'hold') => void
}

export function CommandPalette({
  open,
  onOpenChange,
  landing,
  topBar,
  ux,
  onLanding,
  onTopBar,
  onUx,
  findingsStyle,
  studioStyle,
  onFindingsStyle,
  onStudioStyle,
  studioShader,
  onStudioShader,
  comparisonSplit,
  onComparisonSplit,
  onOpenAurora,
  onCurrentAurora,
  onDualStateAurora,
  spaceAlerts,
  onSpaceAlert,
  onView,
  onSettingsPage,
  onAssetBuilder,
  onLandingLoader,
}: CommandPaletteProps) {
  const [query, setQuery] = useState('')
  const [tab, setTab] = useState<Tab>('All')
  const [cursor, setCursor] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLDivElement>(null)
  const tabsRef = useRef<HTMLDivElement>(null)
  const previewState = useStudioPreviewState()
  const close = useCallback(() => onOpenChange(false), [onOpenChange])
  const demoCommands = useDemoCommands(open, close)
  const [catalog, setCatalog] = useState(EMPTY_CATALOG)
  useEffect(() => {
    /* A replayed take runs commands without opening the palette. */
    if (!open && !isReplaying()) return
    let cancelled = false
    void loadCatalog().then((next) => !cancelled && setCatalog(next))
    return () => {
      cancelled = true
    }
  }, [open])

  const paletteCommands = useMemo<Command[]>(() => {
    const choose = (run: () => void) => () => {
      run()
      onOpenChange(false)
    }
    const all: Command[] = [
      {
        id: 'go-briefings',
        group: 'Go to',
        label: 'Briefings',
        hint: 'The landing page',
        run: choose(() => onView('briefing')),
      },
      {
        id: 'go-studio',
        group: 'Go to',
        label: 'Studio',
        hint: 'Assets, apps and workflows',
        run: choose(() => {
          if (landing !== 'briefing') onLanding('briefing')
          onView('studio')
        }),
      },
      {
        id: 'go-settings',
        group: 'Go to',
        label: 'Platform Settings',
        hint: 'Organization, sources, users and security',
        run: choose(() => onView('settings')),
      },
      {
        id: 'go-help',
        group: 'Go to',
        label: 'Help',
        hint: 'Guides and reference',
        run: choose(() => window.location.assign(helpHref())),
      },
      {
        id: 'builder-new',
        group: 'Asset builder',
        label: 'New asset',
        hint: 'The whole flow, from its name and source',
        run: choose(() => onAssetBuilder({ at: 'name' })),
      },
      {
        id: 'builder-visuals',
        group: 'Asset builder',
        label: 'Pick a visual',
        hint: 'Skips the name and source',
        run: choose(() => onAssetBuilder({ at: 'visuals' })),
      },
      ...catalog.visuals.flatMap(({ section, visuals }) =>
        visuals.map((visual) => ({
          id: `builder-visual-${visual.id}`,
          group: 'Asset builder',
          section: `Configure · ${section}`,
          label: visual.label,
          hint: visual.description,
          run: choose(() => onAssetBuilder({ at: 'settings', visualId: visual.id })),
        })),
      ),
      ...catalog.settings.flatMap((group) =>
        group.pages.map((page) => ({
          id: `settings-${page.id}`,
          group: 'Settings',
          label: page.label,
          hint: page.label === group.label ? 'Platform Settings' : `Platform Settings · ${group.label}`,
          run: choose(() => onSettingsPage(page.id)),
        })),
      ),
      ...DEMO_SPACE_OPTIONS.map((option) => ({
        id: `space-${option.space}`,
        group: 'Space',
        label: option.label,
        hint: option.hint,
        active: DEMO_SPACE === option.space,
        run: choose(() => switchDemoSpace(option.space)),
      })),
      {
        id: 'briefing',
        group: 'Landing',
        label: 'Landing · Briefing',
        hint: 'Findings as chat bubbles over the map',
        active: landing === 'briefing',
        run: choose(() => onLanding('briefing')),
      },
      {
        id: 'briefing-2',
        group: 'Landing',
        label: 'Landing · Briefing 2',
        hint: 'Full-screen findings feed, with My Assets',
        active: landing === 'briefing-2',
        archived: true,
        run: choose(() => onLanding('briefing-2')),
      },
      {
        id: 'stories',
        group: 'Landing',
        label: 'Carousel · Stories',
        hint: 'Stories under the carousel',
        active: landing === 'stories',
        run: choose(() => onLanding('stories')),
      },
      {
        id: 'conversations',
        group: 'Landing',
        label: 'Carousel · Conversations',
        hint: 'Same carousel, conversation grid underneath',
        active: landing === 'conversations',
        run: choose(() => onLanding('conversations')),
      },
      {
        id: 'feed',
        group: 'Landing',
        label: 'Feed · Full screen',
        hint: 'Scroll findings over a traveling map',
        active: landing === 'feed',
        archived: true,
        run: choose(() => onLanding('feed')),
      },
      {
        id: 'feed-card',
        group: 'Landing',
        label: 'Feed · Contained',
        hint: 'Same feed, cards at 70% width',
        active: landing === 'feed-card',
        archived: true,
        run: choose(() => onLanding('feed-card')),
      },
      {
        id: 'feed-chat',
        group: 'Landing',
        label: 'Feed · Conversational',
        hint: 'Findings as chat bubbles over the map',
        active: landing === 'feed-chat',
        archived: true,
        run: choose(() => onLanding('feed-chat')),
      },
      {
        id: 'landing-loader',
        group: 'Landing',
        label: 'Loading screen · Play',
        hint: 'One loop, then the landing page comes in',
        run: choose(() => onLandingLoader('play')),
      },
      {
        id: 'landing-loader-hold',
        group: 'Landing',
        label: 'Loading screen · Hold',
        hint: 'Stays up until you click or press Esc',
        run: choose(() => onLandingLoader('hold')),
      },
      ...FINDINGS_STYLE_OPTIONS.map((option) => ({
        id: `findings-${option.style}`,
        group: 'Findings',
        label: option.label,
        hint: option.hint,
        active: findingsStyle === option.style,
        run: choose(() => onFindingsStyle(option.style)),
      })),
      ...STUDIO_STYLE_OPTIONS.map((option) => ({
        id: `studio-${option.style}`,
        group: 'Studio',
        label: option.label,
        hint: option.hint,
        active: studioStyle === option.style,
        run: choose(() => onStudioStyle(option.style)),
      })),
      ...PREVIEW_STATE_OPTIONS.map((option) => ({
        id: `state-${option.state}`,
        group: 'States',
        label: option.label,
        hint: option.hint,
        active: previewState === option.state,
        run: choose(() => setStudioPreviewState(option.state)),
      })),
      ...STUDIO_SHADER_OPTIONS.map((option) => ({
        id: `shader-${option.shader}`,
        group: 'Shaders',
        label: option.label,
        hint: option.hint,
        active: studioShader === option.shader,
        run: choose(() => onStudioShader(option.shader)),
      })),
      ...COMPARISON_SPLIT_OPTIONS.map((option) => ({
        id: `comparison-${option.split}`,
        group: 'Comparison',
        label: option.label,
        hint: option.hint,
        active: comparisonSplit === option.split,
        run: choose(() => onComparisonSplit(option.split)),
      })),
      {
        id: 'bar-current',
        group: 'Top bar',
        label: 'Current',
        hint: 'Search field with Studio and Create',
        active: topBar === 'current',
        run: choose(() => onTopBar('current')),
      },
      {
        id: 'bar-studio',
        group: 'Top bar',
        label: 'Studio',
        hint: 'Workspace header',
        active: topBar === 'studio',
        run: choose(() => onTopBar('studio')),
      },
      {
        id: 'ux-hub',
        group: 'UX',
        label: 'Hub',
        hint: 'Orb in the chatbox',
        active: ux === 'hub',
        run: choose(() => onUx('hub')),
      },
      {
        id: 'ux-classic',
        group: 'UX',
        label: 'Classic',
        hint: 'Bottom-left launcher',
        active: ux === 'classic',
        run: choose(() => onUx('classic')),
      },
      {
        id: 'aurora',
        group: 'Aurora',
        label: 'Aurora settings',
        hint: 'Tune the alert aurora',
        run: () => {
          onOpenChange(false)
          onOpenAurora()
        },
      },
      {
        id: 'current-aurora',
        group: 'Aurora',
        label: 'Alert Aurora',
        hint: 'Intrusive alert, bottom third of the screen',
        shortcut: '⌘⌥⇧A',
        run: () => {
          onOpenChange(false)
          onCurrentAurora()
        },
      },
      {
        id: 'dual-aurora',
        group: 'Aurora',
        label: 'Toast Finding',
        hint: 'Toast stack over the chat',
        run: () => {
          onOpenChange(false)
          onDualStateAurora()
        },
      },
      ...spaceAlerts.map((spaceAlert, index) => ({
        id: index === 0 ? 'space-alert' : `space-alert-${index}`,
        group: 'Aurora',
        label: spaceAlert.label,
        hint: spaceAlert.hint,
        run: () => {
          onOpenChange(false)
          onSpaceAlert(index)
        },
      })),
      ...demoCommands,
    ]
    const order = (command: Command) => TABS.indexOf(command.group as Tab)
    return all.sort((a, b) => order(a) - order(b))
  }, [
    catalog,
    onAssetBuilder,
    onLandingLoader,
    onSettingsPage,
    onView,
    spaceAlerts,
    onSpaceAlert,
    comparisonSplit,
    demoCommands,
    findingsStyle,
    landing,
    onComparisonSplit,
    onCurrentAurora,
    onDualStateAurora,
    onFindingsStyle,
    onLanding,
    onOpenAurora,
    onOpenChange,
    onStudioShader,
    onStudioStyle,
    onTopBar,
    onUx,
    previewState,
    studioShader,
    studioStyle,
    topBar,
    ux,
  ])
  const commands = useDemoCommandBridge(paletteCommands)

  const searching = query.trim() !== ''
  const matches = useMemo(() => {
    const words = query.toLowerCase().split(/\s+/).filter(Boolean)
    if (words.length === 0) return commands
    return commands.filter((command) => {
      const text =
        `${command.group} ${command.section ?? ''} ${command.label} ${command.hint}${command.archived ? ' archived' : ''}`.toLowerCase()
      return words.every((word) => text.includes(word))
    })
  }, [commands, query])
  const filtered = useMemo(
    () => (tab === 'All' ? matches : matches.filter((command) => command.group === tab)),
    [matches, tab],
  )
  const countIn = (name: Tab) => (name === 'All' ? matches.length : matches.filter((command) => command.group === name).length)

  const pickTab = (next: Tab) => {
    setTab(next)
    setCursor(0)
    inputRef.current?.focus()
  }

  const activeIndex = Math.min(cursor, Math.max(0, filtered.length - 1))

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        if (event.repeat) return
        event.preventDefault()
        onOpenChange(!open)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onOpenChange, open])

  useEffect(() => {
    if (!open) return
    setQuery('')
    setCursor(0)
    const frame = requestAnimationFrame(() => inputRef.current?.focus())
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        onOpenChange(false)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('keydown', onKey)
    }
  }, [onOpenChange, open])

  useEffect(() => {
    if (!open) return
    tabsRef.current?.querySelector<HTMLElement>('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
  }, [open, tab])

  useEffect(() => {
    if (!open) return
    const node = listRef.current?.querySelector<HTMLElement>(`[data-index="${activeIndex}"]`)
    node?.scrollIntoView({ block: 'nearest' })
  }, [activeIndex, open])

  if (!open) return null

  /* The sidebar already names the picked group, so only its own sections are headed there. */
  const headingOf = ({ group, section }: Command) => section ?? (tab === 'All' ? group : '')
  const groups: { name: string; items: { command: Command; index: number }[] }[] = []
  filtered.forEach((command, index) => {
    const name = headingOf(command)
    const last = groups[groups.length - 1]
    if (!last || last.name !== name) groups.push({ name, items: [{ command, index }] })
    else last.items.push({ command, index })
  })

  return createPortal(
    <div className={styles.backdrop} data-demo-ignore onMouseDown={() => onOpenChange(false)}>
      <div
        className={styles.panel}
        role="dialog"
        aria-modal="true"
        aria-label="Command palette"
        onMouseDown={(event) => event.stopPropagation()}
        onKeyDown={(event) => {
          if (event.key === 'ArrowDown') {
            event.preventDefault()
            setCursor((value) => Math.min(filtered.length - 1, value + 1))
          } else if (event.key === 'ArrowUp') {
            event.preventDefault()
            setCursor((value) => Math.max(0, value - 1))
          } else if (event.key === 'Enter') {
            event.preventDefault()
            filtered[activeIndex]?.run()
          } else if (event.key === 'Tab') {
            event.preventDefault()
            const step = event.shiftKey ? -1 : 1
            pickTab(TABS[(TABS.indexOf(tab) + step + TABS.length) % TABS.length])
          }
        }}
      >
        <label className={styles.search}>
          <MagnifyingGlass size={16} aria-hidden />
          <input
            ref={inputRef}
            value={query}
            onChange={(event) => {
              setQuery(event.target.value)
              setCursor(0)
            }}
            placeholder="Search commands"
            aria-label="Filter commands"
            aria-controls="command-palette-list"
            aria-activedescendant={filtered[activeIndex] ? `command-${filtered[activeIndex].id}` : undefined}
          />
          <kbd className={styles.kbd}>esc</kbd>
        </label>
        <div className={styles.body}>
          <div ref={tabsRef} className={styles.sidebar} role="tablist" aria-label="Command groups" aria-orientation="vertical">
            {SECTIONS.map(({ heading, tabs }) => (
              <div key={heading ?? 'all'} className={styles.tabGroup} role="presentation">
                {heading ? (
                  <p className={styles.tabHeading} role="presentation">
                    {heading}
                  </p>
                ) : null}
                {tabs.map(({ name, icon: TabIcon }) => {
                  const count = countIn(name)
                  return (
                    <button
                      key={name}
                      type="button"
                      role="tab"
                      aria-selected={tab === name}
                      aria-controls="command-palette-list"
                      tabIndex={-1}
                      className={styles.tab}
                      data-empty={searching && count === 0}
                      onMouseDown={(event) => event.preventDefault()}
                      onClick={() => pickTab(name)}
                    >
                      <TabIcon size={16} aria-hidden />
                      <span className={styles.tabName}>{name}</span>
                      {searching && count > 0 ? <span className={styles.tabCount}>{count}</span> : null}
                    </button>
                  )
                })}
              </div>
            ))}
          </div>
          <div id="command-palette-list" className={styles.list} ref={listRef} role="listbox" aria-label="Commands">
            {filtered.length === 0 ? (
              <div className={styles.empty}>
                <p>{tab === 'All' ? 'No matches' : `No matches in ${tab}`}</p>
                {tab !== 'All' && matches.length > 0 ? (
                  <button type="button" className={styles.showAll} onClick={() => pickTab('All')}>
                    Show {matches.length} in all groups
                  </button>
                ) : null}
              </div>
            ) : null}
            {groups.map((group) => (
              <div key={group.name} className={styles.group}>
                {group.name ? <p className={styles.groupLabel}>{group.name}</p> : null}
                {group.items.map(({ command, index }) => (
                  <button
                    key={command.id}
                    id={`command-${command.id}`}
                    type="button"
                    role="option"
                    data-index={index}
                    aria-selected={index === activeIndex}
                    className={`${styles.item}${index === activeIndex ? ` ${styles.itemActive}` : ''}`}
                    onMouseEnter={() => setCursor(index)}
                    onClick={command.run}
                  >
                    <span className={styles.itemCopy}>
                      <span className={styles.itemLabel}>{command.label}</span>
                      <span className={styles.itemHint}>{command.hint}</span>
                    </span>
                    {command.archived ? <span className={styles.archived}>Archived</span> : null}
                    {command.shortcut ? (
                      <kbd className={styles.kbd} aria-label={`Shortcut ${command.shortcut}`}>
                        {command.shortcut}
                      </kbd>
                    ) : null}
                    {command.active ? <Check size={16} weight="bold" aria-label="Selected" /> : null}
                  </button>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>,
    document.body,
  )
}
