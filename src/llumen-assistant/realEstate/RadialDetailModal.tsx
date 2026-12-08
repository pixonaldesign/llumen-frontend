import { MeshGradient } from '@paper-design/shaders-react'
import {
  ArrowsClockwise,
  Briefcase,
  Bank,
  Bell,
  CalendarBlank,
  Check,
  CheckCircle,
  DotsThree,
  Eye,
  FileMagnifyingGlass,
  Scales,
  UserFocus,
  UserPlus,
  Warning,
  X,
  XCircle,
  type Icon,
} from '@phosphor-icons/react'
import { useCallback, useEffect, useId, useRef, useState, type CSSProperties } from 'react'
import { createPortal } from 'react-dom'
import { MESH_MAX_PIXEL_COUNT_DEMO_PAGE } from '../paperMeshConstants'
import type { EstateCard, RadialDetail, RadialStatus } from './estateTypes'
import css from './RadialDetailModal.module.css'

type RadialItem = Extract<EstateCard, { kind: 'radial' }>['items'][number]
type Priority = RadialDetail['priorities'][number]
type Kpi = Priority['kpis'][number]
type Project = Priority['projects'][number]

const TABS = [
  { id: 'overview', label: 'Overview' },
  { id: 'projects', label: 'Projects' },
  { id: 'actions', label: 'Action items' },
] as const
type TabId = (typeof TABS)[number]['id']

/** The card surface the priority's mesh sinks into. */
const MESH_BASE = '#10141c'

const rgb = (color: string) =>
  color.startsWith('#') ? [1, 3, 5].map((at) => parseInt(color.slice(at, at + 2), 16)) : (color.match(/[\d.]+/g) ?? ['0', '0', '0']).slice(0, 3).map(Number)

/** `a` moved `t` (0 to 1) of the way to `b`, each `#rrggbb` or `rgb()`. */
function mix(a: string, b: string, t: number) {
  const [from, to] = [rgb(a), rgb(b)]
  return `#${from.map((channel, index) => Math.round(channel + (to[index] - channel) * t).toString(16).padStart(2, '0')).join('')}`
}

const meshOf = (tone: string) => [mix(MESH_BASE, tone, 0.5), MESH_BASE, mix(MESH_BASE, tone, 0.22), MESH_BASE]

/** The glyph each step of the status scale wears in its pill; unnamed steps keep the plain dot. */
const STATUS_ICON: Record<string, Icon> = {
  'On Target': CheckCircle,
  'On Track': CheckCircle,
  Watch: Eye,
  'At Risk': Warning,
  Conflict: XCircle,
  Scheduled: CalendarBlank,
}

function Pill({ status }: { status: RadialStatus }) {
  const Glyph = STATUS_ICON[status.label]
  return (
    <span className={css.pill} style={{ '--tone': status.color } as CSSProperties}>
      {Glyph ? <Glyph className={css.pillIcon} size={13} weight="fill" aria-hidden /> : <i aria-hidden />}
      {status.label}
    </span>
  )
}

/** Share of target each quarter, against a dashed line at the target itself (named in the reading above). */
function Spark({ values, color }: { values: number[]; color: string }) {
  const id = useId()
  const lo = Math.min(...values, 100) - 4
  const hi = Math.max(...values, 100) + 4
  const y = (value: number) => 40 - ((value - lo) / (hi - lo)) * 40
  const line = values.map((value, i) => `${(i / (values.length - 1)) * 100},${y(value)}`).join(' ')
  return (
    <div className={css.sparkPlot}>
      <svg className={css.spark} viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden>
        <defs>
          <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={color} stopOpacity="0.28" />
            <stop offset="1" stopColor={color} stopOpacity="0" />
          </linearGradient>
        </defs>
        <line x1="0" x2="100" y1={y(100)} y2={y(100)} className={css.sparkTarget} vectorEffect="non-scaling-stroke" />
        <polygon points={`0,40 ${line} 100,40`} fill={`url(#${id})`} />
        <polyline points={line} fill="none" stroke={color} strokeWidth="1.5" vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
      </svg>
      <i className={css.sparkEnd} style={{ top: `${(y(values[values.length - 1]) / 40) * 100}%`, background: color }} aria-hidden />
    </div>
  )
}

function Ring({ value, color }: { value: number; color: string }) {
  const r = 36
  const c = 2 * Math.PI * r
  return (
    <div className={css.ring}>
      <svg viewBox="0 0 84 84" aria-hidden>
        <circle cx="42" cy="42" r={r} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="5" />
        <circle
          cx="42"
          cy="42"
          r={r}
          fill="none"
          stroke={color}
          strokeWidth="5"
          strokeLinecap="round"
          strokeDasharray={`${(Math.max(0, Math.min(100, value)) / 100) * c} ${c}`}
          transform="rotate(-90 42 42)"
        />
      </svg>
      <strong className={css.ringValue}>{value}%</strong>
    </div>
  )
}

/** The stage under way, or the last when all are done. */
const currentStage = (project: Project) => project.stages.find((stage) => stage.progress < 1) ?? project.stages[project.stages.length - 1]

function KpiTile({ kpi }: { kpi: Kpi }) {
  const reached = kpi.spark[kpi.spark.length - 1]
  return (
    <article className={`${css.tile} ${css.kpiTile}`}>
      <div className={css.tileHead}>
        <p className={css.eyebrow}>KPI · {kpi.scope}</p>
        <Pill status={kpi.status} />
      </div>
      <h4 className={css.tileTitle}>{kpi.label}</h4>
      <p className={css.tileValue}>
        {kpi.value}
        <small>
          Target {kpi.target} · {reached}% reached
        </small>
      </p>
      <Spark values={kpi.spark} color={kpi.status.color} />
      <p className={css.sparkAxis}>
        <span>{kpi.periods[0]}</span>
        <span>{kpi.periods[1]}</span>
      </p>
    </article>
  )
}

function ProjectTile({ project }: { project: Project }) {
  const stage = currentStage(project)
  const next = project.stages[project.stages.indexOf(stage) + 1]
  return (
    <article className={`${css.tile} ${css.projectTile}`}>
      <div className={css.tileHead}>
        <p className={css.eyebrow}>Project</p>
        <Pill status={project.status} />
      </div>
      <h4 className={css.tileTitle}>{project.name}</h4>
      <div className={css.projectBody}>
        <Ring value={project.completion} color={project.status.color} />
        <dl className={css.facts}>
          <div>
            <dt>Stage</dt>
            <dd>
              {stage.label}, due {stage.date}
            </dd>
          </div>
          {next ? (
            <div>
              <dt>Then</dt>
              <dd>
                {next.label}, {next.date}
              </dd>
            </div>
          ) : null}
        </dl>
      </div>
    </article>
  )
}

function Overview({ detail, color }: { detail: RadialDetail; color: string }) {
  return (
    <>
      {detail.priorities.map((priority, index) => (
        <section key={priority.title} className={css.priorityRow}>
          <article className={css.priority}>
            <MeshGradient
              className={css.priorityMesh}
              colors={meshOf(color)}
              distortion={0.25}
              swirl={0}
              grainOverlay={0.04}
              speed={0}
              frame={index * 4200 + 18000}
              maxPixelCount={MESH_MAX_PIXEL_COUNT_DEMO_PAGE}
            />
            <div className={css.priorityBody}>
              <p className={css.eyebrow}>President’s priority · P{index + 1}</p>
              <h3 className={css.priorityTitle}>{priority.title}</h3>
              <p className={css.priorityValue}>{priority.value}%</p>
              <p className={css.priorityCaption}>of KPI targets realized this year</p>
              <div className={css.bar} style={{ '--tone': color } as CSSProperties}>
                <span style={{ width: `${priority.value}%` }} />
                <i style={{ left: `${priority.target}%` }} aria-hidden />
              </div>
              <p className={css.target}>
                <i aria-hidden />
                Target {priority.target}%
              </p>
            </div>
          </article>
          <div className={css.tiles}>
            {priority.kpis.map((kpi) => (
              <KpiTile key={kpi.label} kpi={kpi} />
            ))}
            {priority.projects.map((project) => (
              <ProjectTile key={project.name} project={project} />
            ))}
          </div>
        </section>
      ))}
    </>
  )
}

export type DirectiveId = 'briefing' | 'contact' | 'recovery' | 'convene' | 'lead' | 'review' | 'cabinet'
export type Directive ={ id: DirectiveId; label: string; done: string; icon: Icon }

/** Quick asks: the everyday moves, one click each; each label breaks onto two lines. */
const QUICK: Directive[] = [
  { id: 'briefing', label: 'Request\nbriefing', done: 'Briefing requested from the minister', icon: Briefcase },
  { id: 'contact', label: 'Contact\nminister', done: 'Minister contacted', icon: UserFocus },
  { id: 'recovery', label: 'Recovery\nplan', done: 'Recovery plan requested', icon: ArrowsClockwise },
]

/** Interventions: rarer and weightier. */
const ESCALATE: Directive[] = [
  { id: 'convene', label: 'Convene the parties', done: 'Parties convened at the Presidency', icon: Scales },
  { id: 'lead', label: 'Appoint a delivery lead', done: 'Delivery lead appointment started', icon: UserPlus },
  { id: 'review', label: 'Commission a review', done: 'Independent review commissioned', icon: FileMagnifyingGlass },
  { id: 'cabinet', label: 'Raise at Cabinet', done: 'Added to the next Cabinet agenda', icon: Bank },
]

export function DirectiveMenu({
  project,
  sent,
  onPick,
  onClose,
}: {
  project: string
  sent: DirectiveId[]
  onPick: (directive: Directive) => void
  onClose: () => void
}) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    ref.current?.querySelector('button')?.focus()
    const onPointer = (event: PointerEvent) => {
      if (!ref.current?.parentElement?.contains(event.target as Node)) onClose()
    }
    // Capture, so Escape closes the menu before it reaches the modal's own Escape.
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      event.preventDefault()
      onClose()
    }
    document.addEventListener('pointerdown', onPointer)
    window.addEventListener('keydown', onKeyDown, true)
    return () => {
      document.removeEventListener('pointerdown', onPointer)
      window.removeEventListener('keydown', onKeyDown, true)
    }
  }, [onClose])
  return (
    <div ref={ref} className={css.menu} role="menu" aria-label={`Directives for ${project}`}>
      <div className={css.menuQuick}>
        {QUICK.map((directive) => {
          const Glyph = directive.icon
          return (
            <button
              key={directive.id}
              type="button"
              role="menuitem"
              className={css.menuTile}
              data-sent={sent.includes(directive.id) || undefined}
              onClick={() => onPick(directive)}
            >
              <Glyph size={20} aria-hidden />
              <span>{directive.label}</span>
            </button>
          )
        })}
      </div>
      <div className={css.menuList}>
        {ESCALATE.map((directive) => {
          const Glyph = directive.icon
          return (
            <button
              key={directive.id}
              type="button"
              role="menuitem"
              className={css.menuItem}
              data-sent={sent.includes(directive.id) || undefined}
              onClick={() => onPick(directive)}
            >
              <Glyph className={css.menuItemIcon} size={18} aria-hidden />
              {directive.label}
            </button>
          )
        })}
      </div>
    </div>
  )
}

function Projects({ detail }: { detail: RadialDetail }) {
  const projects = detail.priorities.flatMap((priority) => priority.projects.map((project) => ({ ...project, priority: priority.title })))
  const [open, setOpen] = useState<string | null>(null)
  const [followed, setFollowed] = useState<Set<string>>(() => new Set())
  const [sent, setSent] = useState<Record<string, Directive[]>>({})
  const close = useCallback(() => setOpen(null), [])
  const toggleFollow = (name: string) =>
    setFollowed((current) => {
      const next = new Set(current)
      if (!next.delete(name)) next.add(name)
      return next
    })
  return (
    <ul className={css.list}>
      {projects.map((project) => {
        const stage = currentStage(project)
        const following = followed.has(project.name)
        const issued = sent[project.name] ?? []
        return (
          <li key={project.name} className={css.project} style={{ '--tone': project.status.color } as CSSProperties}>
            <div className={css.listHead}>
              <div>
                <p className={css.listTitle}>{project.name}</p>
                <p className={css.listMeta}>Delivers: {project.priority}</p>
              </div>
              <div className={css.projectTools}>
                <Pill status={project.status} />
                <button
                  type="button"
                  className={css.iconButton}
                  aria-pressed={following}
                  aria-label={following ? `Stop following ${project.name}` : `Follow ${project.name}`}
                  title={following ? 'Following: you’ll be alerted when its status changes' : 'Follow this project'}
                  onClick={() => toggleFollow(project.name)}
                >
                  <Bell size={16} aria-hidden />
                </button>
                <div className={css.menuAnchor}>
                  <button
                    type="button"
                    className={css.iconButton}
                    aria-haspopup="menu"
                    aria-expanded={open === project.name}
                    aria-label={`Directives for ${project.name}`}
                    onClick={() => setOpen((current) => (current === project.name ? null : project.name))}
                  >
                    <DotsThree size={18} weight="bold" aria-hidden />
                  </button>
                  {open === project.name ? (
                    <DirectiveMenu
                      project={project.name}
                      sent={issued.map((directive) => directive.id)}
                      onClose={close}
                      onPick={(directive) => {
                        setSent((current) => {
                          const list = current[project.name] ?? []
                          return list.some((entry) => entry.id === directive.id) ? current : { ...current, [project.name]: [...list, directive] }
                        })
                        setOpen(null)
                      }}
                    />
                  ) : null}
                </div>
              </div>
            </div>
            <div className={css.projectRow}>
              <p className={css.projectFigure}>
                <strong>{project.completion}%</strong>
                <span>of scope delivered</span>
              </p>
              <ol className={css.stages} aria-label={`${project.name} stages`}>
                {project.stages.map((entry) => {
                  const state = entry.progress >= 1 ? 'done' : entry === stage ? 'current' : 'next'
                  return (
                    <li key={entry.label} data-state={state}>
                      <span className={css.stageTrack}>
                        <span style={{ width: `${entry.progress * 100}%` }} />
                      </span>
                      <span className={css.stageLabel}>{entry.label}</span>
                      <span className={css.stageDate}>
                        {state === 'done' ? `Done ${entry.date}` : state === 'current' ? `Under way · due ${entry.date}` : entry.date}
                      </span>
                    </li>
                  )
                })}
              </ol>
            </div>
            {project.note ? <p className={css.projectNote}>{project.note}</p> : null}
            {issued.length ? (
              <ul className={css.issued} aria-label="Directives issued">
                {issued.map((directive) => (
                  <li key={directive.id}>
                    <Check size={12} weight="bold" aria-hidden />
                    {directive.done}
                    <span>· just now</span>
                  </li>
                ))}
              </ul>
            ) : null}
          </li>
        )
      })}
    </ul>
  )
}

function Actions({ detail }: { detail: RadialDetail }) {
  return (
    <ul className={css.list}>
      {detail.actions.map((action) => (
        <li key={action.title} className={css.listRow}>
          <div className={css.listHead}>
            <div>
              <p className={css.listTitle}>{action.title}</p>
              <p className={css.listMeta}>
                {action.owner} · due {action.due}
              </p>
            </div>
            <Pill status={action.status} />
          </div>
        </li>
      ))}
    </ul>
  )
}

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter((word) => /^[A-Z]/.test(word))
    .slice(0, 2)
    .map((word) => word[0])
    .join('')

/** One radial item in depth: who answers for it, its priority, KPIs and projects, and what is owed next. */
export function RadialDetailModal({ item, color, onClose }: { item: RadialItem; color: string; onClose: () => void }) {
  const titleId = useId()
  const closeRef = useRef<HTMLButtonElement>(null)
  const [tab, setTab] = useState<TabId>('overview')
  const detail = item.detail!
  const { minister } = detail

  useEffect(() => {
    closeRef.current?.focus()
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !event.defaultPrevented) onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [onClose])

  return createPortal(
    <div className={css.root}>
      <button type="button" className={css.backdrop} aria-label={`Close ${item.label}`} onClick={onClose} />
      <div className={css.panel} role="dialog" aria-modal="true" aria-labelledby={titleId}>
        <header className={css.header}>
          <h2 id={titleId} className={css.title}>
            {item.label}
          </h2>
          <button ref={closeRef} type="button" className={css.close} aria-label="Close" onClick={onClose}>
            <X size={16} weight="bold" aria-hidden />
          </button>
        </header>
        <div className={css.body}>
          <aside className={css.rail}>
            <section className={`${css.railSection} ${css.minister}`}>
              {minister.photo ? (
                <img className={css.avatar} src={minister.photo} alt="" />
              ) : (
                <span className={css.avatar} aria-hidden>
                  {initials(minister.name)}
                </span>
              )}
              <div>
                <p className={css.railValue}>{minister.name}</p>
                {minister.name !== minister.role ? <p className={css.railLabel}>{minister.role}</p> : null}
              </div>
            </section>
            <section className={css.railSection}>
              <p className={css.railLabel}>KPI realization</p>
              <p className={css.railFigure} style={{ color }}>
                {item.value}%
              </p>
            </section>
            <section className={css.railSection}>
              <p className={css.railLabel}>Llumen Summary</p>
              <p className={css.railText}>{detail.summary}</p>
            </section>
          </aside>
          <div className={css.main}>
            <div className={css.tabs} role="tablist" aria-label={`${item.label} detail`}>
              {TABS.map((entry) => (
                <button
                  key={entry.id}
                  type="button"
                  role="tab"
                  aria-selected={tab === entry.id}
                  className={css.tab}
                  onClick={() => setTab(entry.id)}
                >
                  {entry.label}
                </button>
              ))}
            </div>
            <div className={css.scroll} role="tabpanel">
              {tab === 'overview' ? <Overview detail={detail} color={color} /> : tab === 'projects' ? <Projects detail={detail} /> : <Actions detail={detail} />}
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  )
}
