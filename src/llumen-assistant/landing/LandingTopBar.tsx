import { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import {
  Bell,
  GearSix,
  Question,
  CaretDown,
  ChartDonut,
  ChartPieSlice,
  Cube,
  LockSimple,
  MagnifyingGlass,
  Newspaper,
  Plus,
  PresentationChart,
  Sparkle,
  SquaresFour,
  User,
  Users,
} from '@phosphor-icons/react'
import { createPortal } from 'react-dom'
import { landingAssets as a } from './landingAssets'
import type { TopBarVariant } from '../prototypeChrome'
import { SearchOverlay } from './SearchOverlay'
import { openPlatformSettings } from '../studio/studioLocation'
import { OrganizationLogoImage, TOP_BAR_LOGO_HEIGHT } from '../../organization-logo/OrganizationLogoImage'
import { useOrganizationLogo } from '../../organization-logo/logoStore'
import { preloadPlatformSettings } from './platformSettingsView'
import home from './LandingHome.module.css'
import styles from './LandingTopBar.module.css'
import { STUDIO_CATEGORIES, STUDIO_WORKSPACES, type WorkspaceIcon, type WorkspaceOption } from './studioWorkspaces'

/** Shorter label for the Shared scope tab. The current rail still uses "Shared With Me". */
function studioName(label: string) {
  return label === 'Shared With Me' ? 'Shared' : label
}

const PRIVATE_WORKSPACES = new Set(['Finance', 'HR', 'IT', 'Product'])
const SHARED_WORKSPACES = new Set(['Operations', 'Sales', 'Marketing', 'Engineering', 'Customer Success'])

function workspacesForScope(scope: WorkspaceIcon, all: readonly string[]) {
  if (scope === 'private') return all.filter((label) => PRIVATE_WORKSPACES.has(label))
  if (scope === 'shared') return all.filter((label) => SHARED_WORKSPACES.has(label))
  return [...all]
}

export function WorkspaceGlyph({ name }: { name: WorkspaceIcon }) {
  const icon: Record<WorkspaceIcon, ReactNode> = {
    all: <SquaresFour size={20} weight="regular" aria-hidden />,
    private: <LockSimple size={20} weight="regular" aria-hidden />,
    shared: <Users size={20} weight="regular" aria-hidden />,
  }
  return icon[name]
}

export type TopBarView = 'briefing' | 'assets' | 'studio' | 'settings'

const TOP_BAR_VIEWS: readonly { view: TopBarView; label: string; icon: ReactNode }[] = [
  { view: 'briefing', label: 'Briefings', icon: <Newspaper size={20} weight="regular" aria-hidden /> },
  { view: 'assets', label: 'My Assets', icon: <ChartPieSlice size={20} weight="regular" aria-hidden /> },
  { view: 'studio', label: 'Studio', icon: <ChartDonut size={20} weight="regular" aria-hidden /> },
]

export type LandingTopBarProps = {
  variant: TopBarVariant
  /** Active workspace label. Omit to keep selection inside the studio bar. */
  workspace?: string
  /** Workspace menu entries. Omit to use All, Private, and Shared With Me. */
  workspaces?: readonly WorkspaceOption[]
  /** Category menu entries. Omit to use Finance, Operations, and the rest. */
  categories?: readonly string[]
  onWorkspaceChange?: (workspace: string) => void
  /** Studio bar: show the workspace selector in place of the Llumen wordmark. */
  workspaceInLogo?: boolean
  /** Studio bar: false drops the workspace selector, as when the Studio sidebar picks the workspace. */
  showWorkspace?: boolean
  /** Studio bar: show a Briefing / Studio toggle, starting on Briefing, instead of the Studio button. */
  briefingTab?: boolean
  /** With briefingTab: a My Assets option between Briefing and Studio. */
  myAssetsTab?: boolean
  /** Selected toggle option. Omit to keep the selection inside the studio bar. */
  view?: TopBarView
  onViewChange?: (view: TopBarView) => void
  /** Studio bar with workspaceInLogo: a client's logo after the Llumen mark, past a thin rule. */
  partnerLogo?: { src: string; alt: string }
  /** Studio bar: only the logo, centred, without the view toggle, Create, Search, Notifications or Account. */
  logoOnly?: boolean
  /** With logoOnly: the logo is a button, as to return to the introduction. */
  onLogoClick?: () => void
  /** Studio bar with workspaceInLogo: a client's flag and title in place of the Llumen mark, past a thin rule. */
  brand?: TopBarBrand
}

type TopBarBrand = { flag: string; flagAlt: string; title: string }

function BrandMark({ brand }: { brand: TopBarBrand }) {
  const uploaded = useOrganizationLogo()
  return (
    <>
      {uploaded ? (
        <OrganizationLogoImage logo={uploaded} height={TOP_BAR_LOGO_HEIGHT} />
      ) : (
        <img className={styles.brandFlag} src={brand.flag} alt={brand.flagAlt} />
      )}
      <span className={styles.logoRule} aria-hidden />
      <span className={styles.brandTitle}>{brand.title}</span>
    </>
  )
}

/** The organization's logo past a thin rule: the one uploaded in Platform Settings, else the space's own partner. */
function PartnerMark({ partner }: { partner?: { src: string; alt: string } }) {
  const uploaded = useOrganizationLogo()
  if (!uploaded && !partner) return null
  return (
    <>
      <span className={styles.logoRule} aria-hidden />
      {uploaded ? (
        <OrganizationLogoImage logo={uploaded} height={TOP_BAR_LOGO_HEIGHT} alt="Organization logo" />
      ) : (
        <img className={styles.partnerLogo} src={partner?.src} alt={partner?.alt} />
      )}
    </>
  )
}

export function LandingTopBar({
  variant,
  workspace,
  workspaces,
  categories,
  onWorkspaceChange,
  workspaceInLogo = false,
  showWorkspace = true,
  briefingTab = false,
  myAssetsTab = false,
  view,
  onViewChange,
  partnerLogo,
  logoOnly = false,
  onLogoClick,
  brand,
}: LandingTopBarProps) {
  if (variant === 'studio') {
    return (
      <StudioBar
        workspace={workspace}
        workspaces={workspaces}
        categories={categories}
        onWorkspaceChange={onWorkspaceChange}
        workspaceInLogo={workspaceInLogo}
        showWorkspace={showWorkspace}
        briefingTab={briefingTab}
        myAssetsTab={myAssetsTab}
        view={view}
        onViewChange={onViewChange}
        partnerLogo={partnerLogo}
        logoOnly={logoOnly}
        onLogoClick={onLogoClick}
        brand={brand}
      />
    )
  }
  return <CurrentBar />
}

const AssetBuilder = lazy(() => import('../../asset-builder/AssetBuilder'))

type CreateKind = 'asset' | 'app' | 'agent'

const CREATE_OPTIONS: readonly { kind: CreateKind; label: string; icon: ReactNode; active: boolean }[] = [
  { kind: 'asset', label: 'Asset', icon: <Cube size={20} weight="regular" aria-hidden />, active: true },
  { kind: 'app', label: 'App', icon: <PresentationChart size={20} weight="regular" aria-hidden />, active: false },
  { kind: 'agent', label: 'Agent', icon: <Sparkle size={20} weight="regular" aria-hidden />, active: false },
]

function CreateMenu({ triggerClassName }: { triggerClassName: string }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const [building, setBuilding] = useState<CreateKind | null>(null)
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!menuOpen) return
    const onPointer = (event: PointerEvent) => {
      if (menuRef.current?.contains(event.target as Node)) return
      setMenuOpen(false)
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false)
    }
    document.addEventListener('pointerdown', onPointer)
    window.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onPointer)
      window.removeEventListener('keydown', onKey)
    }
  }, [menuOpen])

  return (
    <div className={styles.workspaceWrap} ref={menuRef}>
      <button
        type="button"
        className={triggerClassName}
        aria-haspopup="menu"
        aria-expanded={menuOpen}
        onClick={() => setMenuOpen((value) => !value)}
      >
        <Plus size={20} weight="regular" aria-hidden />
        <span className={styles.createLabel}>Create</span>
      </button>
      {menuOpen ? (
        <div className={`${styles.menu} ${styles.createMenu}`} role="menu" aria-label="Create">
          {CREATE_OPTIONS.map((option) => (
            <button
              key={option.kind}
              type="button"
              role="menuitem"
              className={styles.menuItem}
              disabled={!option.active}
              onClick={() => {
                setMenuOpen(false)
                setBuilding(option.kind)
              }}
            >
              {option.icon}
              {option.label}
              {option.active ? null : <span className={styles.soon}>Soon</span>}
            </button>
          ))}
        </div>
      ) : null}
      {building === 'asset' ? (
        <Suspense fallback={null}>
          <AssetBuilder onClose={() => setBuilding(null)} />
        </Suspense>
      ) : null}
    </div>
  )
}

/** Account menu on the user icon. Help is a full page load, so the help bundle never mixes with the app's. */
function AccountMenu({ triggerClassName }: { triggerClassName: string }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!menuOpen) return
    const onPointer = (event: PointerEvent) => {
      if (menuRef.current?.contains(event.target as Node)) return
      setMenuOpen(false)
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false)
    }
    document.addEventListener('pointerdown', onPointer)
    window.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onPointer)
      window.removeEventListener('keydown', onKey)
    }
  }, [menuOpen])

  return (
    <div className={styles.workspaceWrap} ref={menuRef}>
      <button
        type="button"
        className={triggerClassName}
        aria-label="Account"
        aria-haspopup="menu"
        aria-expanded={menuOpen}
        onPointerEnter={preloadPlatformSettings}
        onFocus={preloadPlatformSettings}
        onClick={() => setMenuOpen((value) => !value)}
      >
        <User size={20} weight="regular" />
      </button>
      {menuOpen ? (
        <div className={`${styles.menu} ${styles.createMenu}`} role="menu" aria-label="Account">
          <button type="button" role="menuitem" className={styles.menuItem} disabled>
            <User size={20} weight="regular" aria-hidden />
            Account settings
            <span className={styles.soon}>Soon</span>
          </button>
          <button
            type="button"
            role="menuitem"
            className={styles.menuItem}
            onClick={() => {
              setMenuOpen(false)
              openPlatformSettings()
            }}
          >
            <GearSix size={20} weight="regular" aria-hidden />
            Platform Settings
          </button>
          <div className={styles.menuRule} role="separator" />
          <a role="menuitem" className={styles.menuItem} href={`${import.meta.env.BASE_URL}help`}>
            <Question size={20} weight="regular" aria-hidden />
            Help
          </a>
        </div>
      ) : null}
    </div>
  )
}

function CurrentBar() {
  return (
    <div className={home.navTop}>
      <a className={home.logo} href="#top" aria-label="Llumen home">
        <img className={home.logoMark} src={a.logoMark} alt="" />
        <img className={home.logoWord} src={a.wordmark} alt="Llumen" />
        <PartnerMark />
      </a>
      <label className={home.search}>
        <MagnifyingGlass size={16} weight="regular" aria-hidden />
        <input type="search" placeholder="Search..." aria-label="Search" />
      </label>
      <div className={home.navActions}>
        <button type="button" className={home.pillBtn}>
          <ChartDonut size={20} weight="regular" aria-hidden />
          Studio
        </button>
        <CreateMenu triggerClassName={home.pillBtn} />
        <NotificationsMenu triggerClassName={home.iconBtn} />
        <AccountMenu triggerClassName={home.iconBtn} />
      </div>
    </div>
  )
}

function StudioBar({
  workspace,
  workspaces,
  categories,
  onWorkspaceChange,
  workspaceInLogo,
  showWorkspace,
  briefingTab,
  myAssetsTab,
  view,
  onViewChange,
  partnerLogo,
  logoOnly,
  onLogoClick,
  brand,
}: {
  workspace?: string
  workspaces?: readonly WorkspaceOption[]
  categories?: readonly string[]
  onWorkspaceChange?: (workspace: string) => void
  workspaceInLogo: boolean
  showWorkspace: boolean
  briefingTab: boolean
  myAssetsTab: boolean
  view?: TopBarView
  onViewChange?: (view: TopBarView) => void
  partnerLogo?: { src: string; alt: string }
  logoOnly: boolean
  onLogoClick?: () => void
  brand?: TopBarBrand
}) {
  const workspaceOptions = workspaces ?? STUDIO_WORKSPACES
  const categoryOptions = categories ?? STUDIO_CATEGORIES
  const [scope, setScope] = useState<WorkspaceIcon>('all')
  const listed = workspacesForScope(scope, categoryOptions)
  const [uncontrolled, setUncontrolled] = useState(categoryOptions[0] ?? 'Finance')
  const selected = workspace ?? uncontrolled
  const committed = categoryOptions.find((label) => label === selected)
  const triggerLabel = committed ?? categoryOptions[0] ?? 'Finance'
  const [menuOpen, setMenuOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const searchButtonRef = useRef<HTMLButtonElement>(null)
  const [ownMode, setOwnMode] = useState<TopBarView>('briefing')
  const mode = view ?? ownMode
  const modes = TOP_BAR_VIEWS.filter((option) => myAssetsTab || option.view !== 'assets')
  const setMode = (next: TopBarView) => {
    if (view === undefined) setOwnMode(next)
    onViewChange?.(next)
  }
  const menuRef = useRef<HTMLDivElement>(null)
  const thumbRef = useRef<HTMLDivElement>(null)
  const segmentRefs = useRef<Partial<Record<WorkspaceIcon, HTMLButtonElement | null>>>({})
  const thumbReady = useRef(false)

  const choose = (label: string) => {
    if (workspace === undefined) setUncontrolled(label)
    onWorkspaceChange?.(label)
    setMenuOpen(false)
  }

  useLayoutEffect(() => {
    if (!menuOpen) {
      thumbReady.current = false
      return
    }
    const button = segmentRefs.current[scope]
    const thumb = thumbRef.current
    if (!button || !thumb) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const place = () => {
      thumb.style.left = `${button.offsetLeft}px`
      thumb.style.top = `${button.offsetTop}px`
      thumb.style.width = `${button.offsetWidth}px`
      thumb.style.height = `${button.offsetHeight}px`
    }
    if (!thumbReady.current || reduce) {
      thumb.style.transition = 'none'
      place()
      thumb.getBoundingClientRect()
      thumb.style.transition = ''
      thumbReady.current = true
      return
    }
    place()
  }, [scope, menuOpen])

  useEffect(() => {
    if (!menuOpen) return
    const onPointer = (event: PointerEvent) => {
      if (menuRef.current?.contains(event.target as Node)) return
      setMenuOpen(false)
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false)
    }
    document.addEventListener('pointerdown', onPointer)
    window.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onPointer)
      window.removeEventListener('keydown', onKey)
    }
  }, [menuOpen])

  const workspaceSelector = (
    <div className={styles.workspaceWrap} ref={menuRef}>
      <button
        type="button"
        className={styles.workspace}
        aria-haspopup="listbox"
        aria-expanded={menuOpen}
        onClick={() => setMenuOpen((value) => !value)}
      >
        <span className={styles.muted}>Workspace</span>
        <span className={styles.muted}>/</span>
        <span className={styles.workspaceName}>
          {triggerLabel}
          <CaretDown size={16} weight="bold" aria-hidden />
        </span>
      </button>
      {menuOpen ? (
        <div className={styles.menu}>
          {workspaceOptions.length > 0 ? (
            <div className={styles.segments} role="radiogroup" aria-label="Workspace scope">
              <div className={styles.thumb} ref={thumbRef} aria-hidden />
              {workspaceOptions.map((item) => {
                const isSelected = scope === item.icon
                const name = studioName(item.label)
                return (
                  <button
                    key={item.label}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    aria-label={isSelected ? undefined : name}
                    className={`${styles.segment}${isSelected ? ` ${styles.segmentActive}` : ''}`}
                    ref={(node) => {
                      segmentRefs.current[item.icon] = node
                    }}
                    onClick={() => setScope(item.icon)}
                  >
                    <WorkspaceGlyph name={item.icon} />
                    {isSelected ? <span>{name}</span> : null}
                  </button>
                )
              })}
            </div>
          ) : null}
          {workspaceOptions.length > 0 && listed.length > 0 ? (
            <div className={styles.menuRule} role="separator" />
          ) : null}
          <div key={scope} className={styles.workspaceList} role="listbox" aria-label="Workspaces">
            {listed.map((label) => {
              const isSelected = label === committed
              return (
                <button
                  key={label}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  className={`${styles.menuItem}${isSelected ? ` ${styles.menuItemActive}` : ''}`}
                  onClick={() => choose(label)}
                >
                  {label}
                </button>
              )
            })}
          </div>
        </div>
      ) : null}
    </div>
  )

  const lead = (
    <div className={`${styles.lead}${logoOnly ? ` ${styles.leadCentred}` : ''}`}>
      {brand ? (
        <a className={styles.logo} href="#top" aria-label={`${brand.title} home`}>
          <BrandMark brand={brand} />
        </a>
      ) : (
        <a className={styles.logo} href="#top" aria-label="Llumen home">
          <img className={home.logoMark} src={a.logoMark} alt="" />
        </a>
      )}
      {brand ? null : <PartnerMark partner={partnerLogo} />}
      {showWorkspace && !logoOnly ? workspaceSelector : null}
    </div>
  )

  if (logoOnly && onLogoClick) {
    return (
      <div className={styles.row}>
        <button
          type="button"
          className={`${styles.lead} ${styles.leadCentred} ${styles.leadButton}`}
          aria-label="Back to the introduction"
          onClick={onLogoClick}
        >
          {brand ? <BrandMark brand={brand} /> : <img className={home.logoMark} src={a.logoMark} alt="" />}
          {brand ? null : <PartnerMark partner={partnerLogo} />}
        </button>
      </div>
    )
  }
  if (logoOnly) return <div className={styles.row}>{lead}</div>

  return (
    <div className={styles.row}>
      {workspaceInLogo ? (
        lead
      ) : (
        <a className={styles.logo} href="#top" aria-label="Llumen home">
          <img className={home.logoMark} src={a.logoMark} alt="" />
          <img className={home.logoWord} src={a.wordmark} alt="Llumen" />
          <PartnerMark />
        </a>
      )}
      <div className={styles.center}>
        {workspaceInLogo || !showWorkspace ? null : workspaceSelector}
        {briefingTab ? (
          <div
            className={styles.modeToggle}
            role="radiogroup"
            aria-label="View"
            style={
              {
                '--modes': modes.length,
                '--mode-index': Math.max(0, modes.findIndex((option) => option.view === mode)),
              } as CSSProperties
            }
          >
            {modes.some((option) => option.view === mode) ? <span className={styles.modeThumb} aria-hidden /> : null}
            {modes.map((option) => (
              <button
                key={option.view}
                type="button"
                role="radio"
                aria-checked={mode === option.view}
                className={styles.modeOption}
                onClick={() => setMode(option.view)}
              >
                {option.icon}
                {option.label}
              </button>
            ))}
          </div>
        ) : (
          <button type="button" className={styles.ghost}>
            <ChartDonut size={20} weight="regular" aria-hidden />
            Studio
          </button>
        )}
      </div>
      <div className={styles.actions}>
        <CreateMenu triggerClassName={styles.create} />
        <button
          ref={searchButtonRef}
          type="button"
          className={styles.icon}
          aria-label="Search"
          aria-haspopup="dialog"
          aria-expanded={searchOpen}
          onClick={() => setSearchOpen(true)}
        >
          <MagnifyingGlass size={20} weight="regular" />
        </button>
        {searchOpen ? (
          <SearchOverlay
            onClose={() => {
              setSearchOpen(false)
              searchButtonRef.current?.focus()
            }}
          />
        ) : null}
        <NotificationsMenu triggerClassName={styles.icon} />
        <AccountMenu triggerClassName={styles.icon} />
      </div>
    </div>
  )
}

/**
 * Portalled and fixed to the viewport: the top bar's own backdrop blur would otherwise become the panel's
 * backdrop root, leaving its glass with nothing beneath to blur.
 */
function NotificationsMenu({ triggerClassName }: { triggerClassName: string }) {
  const [open, setOpen] = useState(false)
  const [anchor, setAnchor] = useState({ top: 0, right: 0 })
  const buttonRef = useRef<HTMLButtonElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)

  const close = (refocus: boolean) => {
    setOpen(false)
    if (refocus) buttonRef.current?.focus()
  }

  useEffect(() => {
    if (!open) return
    const onPointer = (event: PointerEvent) => {
      const target = event.target as Node
      if (panelRef.current?.contains(target) || buttonRef.current?.contains(target)) return
      setOpen(false)
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      setOpen(false)
      buttonRef.current?.focus()
    }
    const onResize = () => setOpen(false)
    document.addEventListener('pointerdown', onPointer)
    window.addEventListener('keydown', onKey)
    window.addEventListener('resize', onResize)
    return () => {
      document.removeEventListener('pointerdown', onPointer)
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('resize', onResize)
    }
  }, [open])

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        className={triggerClassName}
        aria-label="Notifications"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => {
          if (open) return close(false)
          const rect = buttonRef.current?.getBoundingClientRect()
          if (rect) setAnchor({ top: rect.bottom + 8, right: Math.max(12, window.innerWidth - rect.right) })
          setOpen(true)
        }}
      >
        <Bell size={20} weight="regular" />
      </button>
      {open
        ? createPortal(
            <div
              ref={panelRef}
              className={styles.notifications}
              role="dialog"
              aria-label="Notifications"
              style={{ top: anchor.top, right: anchor.right }}
            >
              <div className={styles.notificationsHead}>Notifications</div>
              <div className={styles.notificationsEmpty}>
                <span className={styles.notificationsIcon} aria-hidden>
                  <Bell size={20} weight="regular" />
                </span>
                <span className={styles.notificationsTitle}>No notifications</span>
                <span className={styles.notificationsBody}>You're all caught up.</span>
              </div>
            </div>,
            document.body,
          )
        : null}
    </>
  )
}
