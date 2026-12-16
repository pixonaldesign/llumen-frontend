import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from 'react'
import {
  ArrowsCounterClockwise,
  Buildings,
  CalendarCheck,
  CaretRight,
  Database,
  FileText,
  Folder,
  FunnelSimple,
  HardDrives,
  Palette,
  PresentationChart,
  RocketLaunch,
  Shield,
  Sparkle,
  SquaresFour,
  Storefront,
  Users,
} from '@phosphor-icons/react'
import { StudioBackdropLayer } from '../llumen-assistant/studio/studioBackdrop'
import { SECTION_PARAM, useHistoryParam } from '../llumen-assistant/studio/studioLocation'
import { useRevealScrollbarOnScroll } from '../llumen-assistant/useRevealScrollbarOnScroll'
import type { StudioShader } from '../llumen-assistant/prototypeChrome'
import { SETTINGS_PAGES } from './pages'
import { SETTINGS_GROUPS, groupOfPage, parseSettingsPage, type SettingsIcon, type SettingsPageId } from './settingsPages'
import { GoToPageContext, OpenNavContext } from './ui/navigation'
import { Toasts } from './ui/toasts'
import styles from './PlatformSettings.module.css'

const ICONS: Record<SettingsIcon, ReactNode> = {
  organization: <Buildings size={20} aria-hidden />,
  assets: <SquaresFour size={20} aria-hidden />,
  filters: <FunnelSimple size={20} aria-hidden />,
  events: <PresentationChart size={20} aria-hidden />,
  ai: <Sparkle size={20} aria-hidden />,
  sources: <Database size={20} aria-hidden />,
  marketplace: <Storefront size={20} aria-hidden />,
  workspaces: <Folder size={20} aria-hidden />,
  users: <Users size={20} aria-hidden />,
  security: <Shield size={20} aria-hidden />,
  reporting: <FileText size={20} aria-hidden />,
  scheduler: <CalendarCheck size={20} aria-hidden />,
  backup: <ArrowsCounterClockwise size={20} aria-hidden />,
  deployment: <RocketLaunch size={20} aria-hidden />,
  storage: <HardDrives size={20} aria-hidden />,
  monitoring: <PresentationChart size={20} aria-hidden />,
  theme: <Palette size={20} aria-hidden />,
}

const NARROW = window.matchMedia('(max-width: 900px)')

function useNarrow() {
  return useSyncExternalStore(
    (onChange) => {
      NARROW.addEventListener('change', onChange)
      return () => NARROW.removeEventListener('change', onChange)
    },
    () => NARROW.matches,
  )
}

/** Platform Settings: the section list and the page picked in it, which the URL keeps as `section=`. */
export function PlatformSettings({ shader }: { shader: StudioShader }) {
  const [page, setPage] = useHistoryParam<SettingsPageId>(SECTION_PARAM, 'general', parseSettingsPage)
  const narrow = useNarrow()
  const [drawer, setDrawer] = useState(false)
  const drawerRef = useRef<HTMLDivElement>(null)
  const go = (next: SettingsPageId) => {
    setPage(next)
    setDrawer(false)
  }
  const drawerOpen = narrow && drawer

  useEffect(() => {
    if (!drawerOpen) return
    const before = document.activeElement as HTMLElement | null
    drawerRef.current?.querySelector<HTMLElement>('[aria-current]')?.focus()
    return () => {
      if (before?.isConnected) before.focus()
    }
  }, [drawerOpen])

  const CurrentPage = SETTINGS_PAGES[page]
  return (
    <GoToPageContext.Provider value={go}>
      <div className={styles.root}>
        <StudioBackdropLayer shader={shader} active />
        {narrow ? null : <Sidebar page={page} onPage={go} />}
        <main className={styles.main} inert={drawerOpen}>
          <OpenNavContext.Provider value={narrow ? () => setDrawer(true) : null}>
            <CurrentPage key={page} />
          </OpenNavContext.Provider>
        </main>
        {drawerOpen ? (
          <div
            ref={drawerRef}
            className={styles.drawer}
            onKeyDown={(event) => {
              if (event.key === 'Escape') setDrawer(false)
            }}
            onClick={(event) => {
              if (event.target === event.currentTarget) setDrawer(false)
            }}
          >
            <Sidebar page={page} onPage={go} />
          </div>
        ) : null}
        <Toasts />
      </div>
    </GoToPageContext.Provider>
  )
}

function Sidebar({ page, onPage }: { page: SettingsPageId; onPage: (page: SettingsPageId) => void }) {
  const current = groupOfPage(page)
  /** Groups opened or closed by hand. The current page's group is open unless it was closed. */
  const [toggled, setToggled] = useState<Readonly<Record<string, boolean>>>({})
  const scrollRef = useRevealScrollbarOnScroll()
  return (
    <aside className={styles.sidebar} aria-label="Platform Settings">
      <h2 className={styles.sideTitle}>Platform Settings</h2>
      <nav ref={scrollRef} className={styles.nav} aria-label="Sections">
        <ul className={styles.navList}>
          {SETTINGS_GROUPS.map((group) => {
            const holds = group.label === current
            if (group.pages.length === 1) {
              return (
                <li key={group.label}>
                  <button type="button" className={styles.item} aria-current={holds ? 'page' : undefined} onClick={() => onPage(group.pages[0].id)}>
                    {ICONS[group.icon]}
                    <span className={styles.itemLabel}>{group.label}</span>
                  </button>
                </li>
              )
            }
            const open = toggled[group.label] ?? holds
            return (
              <li key={group.label}>
                <button
                  type="button"
                  className={styles.item}
                  data-holds={holds || undefined}
                  aria-expanded={open}
                  onClick={() => setToggled((prev) => ({ ...prev, [group.label]: !open }))}
                >
                  {ICONS[group.icon]}
                  <span className={styles.itemLabel}>{group.label}</span>
                  <CaretRight className={styles.caret} size={16} aria-hidden />
                </button>
                {open ? (
                  <ul className={styles.nested}>
                    {group.pages.map((item) => (
                      <li key={item.id}>
                        <button
                          type="button"
                          className={styles.item}
                          aria-current={item.id === page ? 'page' : undefined}
                          onClick={() => onPage(item.id)}
                        >
                          <span className={styles.itemLabel}>{item.label}</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </li>
            )
          })}
        </ul>
      </nav>
    </aside>
  )
}
