import { useContext, useId, type ReactNode } from 'react'
import { CaretDown, CheckCircle, Info, ListBullets, WarningCircle } from '@phosphor-icons/react'
import { useRevealScrollbarOnScroll } from '../../llumen-assistant/useRevealScrollbarOnScroll'
import { Button, IconButton, SearchField } from './controls'
import { OpenNavContext } from './navigation'
import styles from './layout.module.css'

/**
 * A page: its title row, an optional filter row with a status line under it, and everything else scrolling beneath.
 * What is `above` the filters scrolls away with them, so a tall summary never crowds out the list.
 */
export function Page({
  title,
  search,
  actions,
  filters,
  filtersEnd,
  status,
  above,
  children,
}: {
  title: string
  search?: { value: string; onChange: (value: string) => void; placeholder: string }
  actions?: ReactNode
  filters?: ReactNode
  filtersEnd?: ReactNode
  status?: ReactNode
  above?: ReactNode
  children: ReactNode
}) {
  const openNav = useContext(OpenNavContext)
  const scrollRef = useRevealScrollbarOnScroll()
  const bars = (
    <>
      {filters || filtersEnd ? (
        <div className={styles.filters}>
          {filters}
          {filtersEnd ? <div className={styles.filtersEnd}>{filtersEnd}</div> : null}
        </div>
      ) : null}
      {status ? <div className={styles.status}>{status}</div> : null}
    </>
  )
  return (
    <div className={styles.page}>
      <header className={styles.head}>
        {openNav ? (
          <IconButton label="Platform Settings sections" size="md" onClick={openNav}>
            <ListBullets size={20} aria-hidden />
          </IconButton>
        ) : null}
        <h1 className={styles.title}>{title}</h1>
        <div className={styles.headActions}>
          {search ? (
            <div className={styles.headSearch}>
              <SearchField {...search} />
            </div>
          ) : null}
          {actions}
        </div>
      </header>
      {above ? null : bars}
      <div ref={scrollRef} className={styles.scroll}>
        {above ? (
          <div className={styles.above}>
            <div className={styles.summary}>{above}</div>
            {bars}
          </div>
        ) : null}
        {children}
      </div>
    </div>
  )
}

/** The header's save action: on only when something changed. */
export function SaveButton({ dirty, onSave, ready = true, label = 'Save' }: { dirty: boolean; onSave: () => void; ready?: boolean; label?: string }) {
  return (
    <>
      {dirty ? <span className={styles.unsaved}>Unsaved changes</span> : null}
      <Button icon={<CheckCircle size={20} aria-hidden />} disabled={!dirty || !ready} onClick={onSave}>
        {label}
      </Button>
    </>
  )
}

export function Column({ children, wide }: { children: ReactNode; wide?: boolean }) {
  return (
    <div className={styles.column} data-wide={wide || undefined}>
      {children}
    </div>
  )
}

type CardProps = { title?: string; description?: ReactNode; end?: ReactNode; footer?: ReactNode; /** A line under the title, for a body that isn't rows with lines of their own. */ ruled?: boolean; children?: ReactNode }

/** The Figma form-component: a titled card of rows. */
export function Card({ title, description, end, footer, ruled, children }: CardProps) {
  return (
    <section className={styles.card} aria-label={title}>
      {title ? (
        <header className={styles.cardHead}>
          <div className={styles.cardTitles}>
            <h2>{title}</h2>
            {description ? <p>{description}</p> : null}
          </div>
          {end}
        </header>
      ) : null}
      {children ? (
        <div className={styles.cardBody} data-ruled={ruled || undefined}>
          {children}
        </div>
      ) : null}
      {footer ? <footer className={styles.cardFoot}>{footer}</footer> : null}
    </section>
  )
}

/** A card that opens from its title. `end` holds controls that work while it is closed. */
export function CollapsibleCard({
  title,
  description,
  end,
  footer,
  open,
  onOpenChange,
  children,
}: CardProps & { title: string; open: boolean; onOpenChange: (open: boolean) => void }) {
  const id = useId()
  const caret = (
    <CaretDown className={styles.cardCaret} data-open={open || undefined} size={16} aria-hidden />
  )
  return (
    <section className={styles.card} aria-label={title}>
      <header className={styles.cardHead}>
        <button type="button" className={styles.cardToggle} aria-expanded={open} aria-controls={id} onClick={() => onOpenChange(!open)}>
          <span className={styles.cardTitles}>
            <h2>{title}</h2>
            {description ? <p>{description}</p> : null}
          </span>
        </button>
        {end}
        <IconButton label={open ? `Close ${title}` : `Open ${title}`} tabIndex={-1} onClick={() => onOpenChange(!open)}>
          {caret}
        </IconButton>
      </header>
      {open ? (
        <div id={id}>
          <div className={styles.cardBody}>{children}</div>
          {footer ? <footer className={styles.cardFoot}>{footer}</footer> : null}
        </div>
      ) : null}
    </section>
  )
}

/** The Figma form-cell: what the setting is on the left, its controls on the right. */
export function Row({
  label,
  help,
  required,
  optional,
  wide,
  children,
}: {
  label: string
  help?: ReactNode
  required?: boolean
  optional?: boolean
  /** Controls take the full width instead of 450. */
  wide?: boolean
  children: ReactNode
}) {
  return (
    <div className={styles.row} role="group" aria-label={label}>
      <div className={styles.rowLabel}>
        <span>
          {label}
          {required ? <span className={styles.required}> *</span> : null}
          {optional ? <span className={styles.optional}>Optional</span> : null}
        </span>
        {help ? <p className={styles.help}>{help}</p> : null}
      </div>
      <div className={styles.rowControl} data-wide={wide || undefined}>
        {children}
      </div>
    </div>
  )
}

/** A labelled control inside a row or a dialog. */
export function SubField({
  label,
  help,
  error,
  required,
  children,
}: {
  label: string
  help?: ReactNode
  error?: string | null
  required?: boolean
  children: ReactNode
}) {
  return (
    <div className={styles.sub} role="group" aria-label={label}>
      <div className={styles.subText}>
        <span className={styles.subLabel}>
          {label}
          {required ? <span className={styles.required}> *</span> : null}
        </span>
        {help ? <p className={styles.help}>{help}</p> : null}
      </div>
      {children}
      {error ? (
        <p className={styles.error} role="alert">
          {error}
        </p>
      ) : null}
    </div>
  )
}

export function ErrorText({ children }: { children: ReactNode }) {
  return (
    <p className={styles.error} role="alert">
      {children}
    </p>
  )
}

/** Fields side by side, stacking when there is no room. */
export function Columns({ children }: { children: ReactNode }) {
  return <div className={styles.columns}>{children}</div>
}

export function Banner({ title, tone = 'brand', children }: { title: string; tone?: 'brand' | 'warning' | 'negative'; children?: ReactNode }) {
  return (
    <div className={styles.banner} data-tone={tone}>
      {tone === 'brand' ? <Info size={20} aria-hidden /> : <WarningCircle size={20} aria-hidden />}
      <div className={styles.bannerText}>
        <strong>{title}</strong>
        {children}
      </div>
    </div>
  )
}

export type Kpi = { key: string; label: ReactNode; value: string; note?: string }

export function Kpis({ items }: { items: readonly Kpi[] }) {
  return (
    <div className={styles.kpis}>
      {items.map((item) => (
        <div key={item.key} className={styles.kpi}>
          {item.label}
          <strong>{item.value}</strong>
          {item.note ? <small>{item.note}</small> : null}
        </div>
      ))}
    </div>
  )
}

export function CardGrid({ children }: { children: ReactNode }) {
  return <div className={styles.grid}>{children}</div>
}

export function Tile({ variant, children }: { variant?: 'asset' | 'model'; children: ReactNode }) {
  return (
    <article className={styles.tile} data-variant={variant}>
      {children}
    </article>
  )
}

export function EmptyState({ icon, title, children, action, fill, compact }: { icon?: ReactNode; title: string; children: ReactNode; action?: ReactNode; /** Centred in the page. */ fill?: boolean; compact?: boolean }) {
  return (
    <div className={styles.empty} data-fill={fill || undefined} data-compact={compact || undefined}>
      {icon}
      <h2>{title}</h2>
      <p>{children}</p>
      {action}
    </div>
  )
}

export function Facts({ items }: { items: readonly (readonly [label: string, value: ReactNode])[] }) {
  return (
    <dl className={styles.facts}>
      {items.map(([label, value]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  )
}

export function List({ children }: { children: ReactNode }) {
  return <ul className={styles.list}>{children}</ul>
}

export function ListRow({ title, detail, lead, children }: { title: ReactNode; detail?: ReactNode; lead?: ReactNode; children?: ReactNode }) {
  return (
    <li className={styles.listRow}>
      {lead}
      <span className={styles.listText}>
        {title}
        {detail ? <small>{detail}</small> : null}
      </span>
      {children}
    </li>
  )
}

export function Note({ children }: { children: ReactNode }) {
  return <p className={styles.note}>{children}</p>
}

export function Overline({ children }: { children: ReactNode }) {
  return <h3 className={styles.overline}>{children}</h3>
}
