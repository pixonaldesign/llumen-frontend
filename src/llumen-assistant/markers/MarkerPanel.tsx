/**
 * The marker's settings, beside the map it edits. In 2D: the shape, its icon, its stick and its ground disc. A 3D
 * marker has fewer: its shape, colour and size, and the same disc.
 * Every change draws on the map at once and is remembered.
 */
import { useEffect, useId, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { ArrowCounterClockwise, CaretDown, MagnifyingGlass, SlidersHorizontal, X } from '@phosphor-icons/react'
import { CustomColorPicker } from '../story/StoryCustomColorPicker'
import { autoIconColor } from './drawMarker'
import {
  OUTLINE_STROKE,
  SOLID_FORMS,
  SOLID_IDS,
  SOLID_STROKE,
  resetDesign,
  setMarkerDesign,
  useMarkerDesign,
  withChanges,
  type DiscFill,
  type MarkerDesign,
  type SolidId,
} from './markerDesign'
import { MARKER_ICONS, markerIcon, type IconWeight } from './markerIcons'
import { SHAPE_IDS, markerShape, shapePath, takesTip, type ShapeId } from './markerShapes'
import css from './MarkerPanel.module.css'

const SHAPES = SHAPE_IDS.map((id) => ({ id, name: markerShape(id).name }))

/* —— Controls —— */

function Slider({ label, value, min, max, step = 1, unit = '', onChange }: {
  label: string
  value: number
  min: number
  max: number
  step?: number
  unit?: string
  onChange: (value: number) => void
}) {
  const id = useId()
  return (
    <div className={css.field}>
      <label htmlFor={id} className={css.label}>
        {label}
        <output className={css.value}>
          {step < 1 ? value.toFixed(1) : value}
          {unit}
        </output>
      </label>
      <input
        id={id}
        className={css.slider}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        style={{ '--filled': `${((value - min) / (max - min)) * 100}%` } as CSSProperties}
        onChange={(event) => onChange(Number(event.target.value))}
      />
    </div>
  )
}

function Segmented<T extends string>({ label, value, options, onChange }: {
  label: string
  value: T
  options: readonly (readonly [value: T, label: string])[]
  onChange: (value: T) => void
}) {
  return (
    <div className={css.field}>
      <span className={css.label}>{label}</span>
      <div className={css.segmented} role="group" aria-label={label}>
        {options.map(([id, name]) => (
          <button key={id} type="button" aria-pressed={id === value} onClick={() => onChange(id)}>
            {name}
          </button>
        ))}
      </div>
    </div>
  )
}

function ColorField({ label, value, onAuto, auto = false, onChange }: {
  label: string
  value: string
  /** Offers to let the marker choose, where that makes sense. */
  onAuto?: () => void
  auto?: boolean
  onChange: (color: string) => void
}) {
  const [picking, setPicking] = useState(false)
  const anchorRef = useRef<HTMLButtonElement>(null)
  return (
    <div className={css.colorField}>
      <span className={css.label}>{label}</span>
      {onAuto && !auto ? (
        <button type="button" className={css.auto} onClick={onAuto}>
          Use auto
        </button>
      ) : null}
      <button
        ref={anchorRef}
        type="button"
        className={css.color}
        aria-haspopup="dialog"
        aria-expanded={picking}
        aria-label={`${label}, ${value}`}
        onClick={() => setPicking((open) => !open)}
      >
        <i style={{ background: value }} aria-hidden />
        {auto ? 'Auto' : value.toUpperCase()}
      </button>
      {picking ? (
        <CustomColorPicker
          value={value}
          anchorRef={anchorRef}
          onCancel={() => setPicking(false)}
          onApply={(color) => {
            setPicking(false)
            onChange(color)
          }}
        />
      ) : null}
    </div>
  )
}

function Switch({ label, on, onChange }: { label: string; on: boolean; onChange: (on: boolean) => void }) {
  return (
    <button type="button" role="switch" aria-checked={on} aria-label={label} className={css.switch} onClick={() => onChange(!on)}>
      <i aria-hidden />
    </button>
  )
}

function Section({ title, on, onToggle, children }: { title?: string; on?: boolean; onToggle?: (on: boolean) => void; children?: ReactNode }) {
  return (
    <section className={css.section}>
      {title ? (
        <header className={css.sectionHead}>
          <h3>{title}</h3>
          {onToggle ? <Switch label={title} on={Boolean(on)} onChange={onToggle} /> : null}
        </header>
      ) : null}
      {on === false ? null : children}
    </section>
  )
}

/** Fewer options than this are quicker to look over than to search. */
const SEARCH_FROM = 9

/** A field that opens a gallery under itself, searchable when it is long. */
function Gallery<T extends string>({ label, value, options, onChange }: {
  label: string
  value: T
  options: readonly { id: T; name: string; drawing: ReactNode }[]
  onChange: (id: T) => void
}) {
  const [open, setOpen] = useState(false)
  const [search, setSearch] = useState('')
  const listRef = useRef<HTMLDivElement>(null)
  const current = options.find(({ id }) => id === value)
  const query = search.trim().toLowerCase()
  const found = query ? options.filter(({ name }) => name.toLowerCase().includes(query)) : options

  useEffect(() => {
    const list = listRef.current
    const picked = list?.querySelector<HTMLElement>('[aria-pressed="true"]')
    if (open && list && picked) list.scrollTop = picked.offsetTop - list.clientHeight / 2 + picked.offsetHeight / 2
  }, [open])

  return (
    <div className={css.field}>
      <span className={css.label}>{label}</span>
      <div className={css.gallery} data-open={open || undefined}>
        <button type="button" className={css.galleryTrigger} aria-expanded={open} aria-label={`${label}: ${current?.name}`} onClick={() => setOpen(!open)}>
          {current?.drawing}
          <span>{current?.name}</span>
          <CaretDown size={16} aria-hidden />
        </button>
        {open ? (
          <>
              {options.length < SEARCH_FROM ? null : (
                <label className={css.search}>
                  <MagnifyingGlass size={16} aria-hidden />
                  <input
                    type="search"
                    placeholder={`Search ${options.length} ${label.toLowerCase()}s`}
                    aria-label={`Search ${label.toLowerCase()}s`}
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                  />
                </label>
              )}
              <div ref={listRef} className={css.options} data-few={options.length < SEARCH_FROM || undefined} role="group" aria-label={`${label}s`}>
                {found.map(({ id, name, drawing }) => (
                  <button key={id} type="button" aria-pressed={id === value} onClick={() => onChange(id)}>
                    {drawing}
                    <span>{name}</span>
                  </button>
                ))}
                {found.length ? null : <p>Nothing called “{search.trim()}”</p>}
              </div>
          </>
        ) : null}
      </div>
    </div>
  )
}

function ShapeDrawing({ id }: { id: ShapeId }) {
  const shape = markerShape(id)
  const middle = (shape.top + shape.bottom) / 2
  return (
    <svg viewBox={`-1.4 ${middle - 1.4} 2.8 2.8`} width={28} height={28} fill="currentColor" aria-hidden>
      <path d={shapePath(shape)} />
    </svg>
  )
}

/** Each solid's sides, lightest to darkest by how they take the light. */
const SOLID_SIDES: Record<SolidId, readonly (readonly [path: string, opacity: number])[]> = {
  icosahedron: [
    ['M14 3 8.2 11h11.6z', 1],
    ['M14 3 4 8.5 8.2 11z', 0.8],
    ['M14 3l10 5.5-4.2 2.5z', 0.6],
    ['M8.2 11h11.6L14 20.5z', 0.7],
    ['M4 8.5v11l4.2-8.5z', 0.6],
    ['M24 8.5v11L19.8 11z', 0.36],
    ['M8.2 11 4 19.5l10 1z', 0.5],
    ['M19.8 11 24 19.5l-10 1z', 0.36],
    ['M4 19.5 14 25v-4.5z', 0.36],
    ['M24 19.5 14 25v-4.5z', 0.24],
  ],
  octahedron: [
    ['M14 2.5 4 14l7.5 2.5z', 1],
    ['M14 2.5 24 14l-12.5 2.5z', 0.62],
    ['M4 14l7.5 2.5L14 25.5z', 0.5],
    ['M24 14l-12.5 2.5L14 25.5z', 0.3],
  ],
  sphere: [
    ['M14 3.5a10.5 10.5 0 1 0 0 21a10.5 10.5 0 1 0 0-21z', 0.45],
    ['M14 3.5a10.5 10.5 0 0 0-8.8 16.2C13 20.5 21 15 21.9 7A10.5 10.5 0 0 0 14 3.5z', 1],
  ],
  cube: [
    ['M14 3.5 4.5 8.5l9.5 5 9.5-5z', 1],
    ['M4.5 8.5v11l9.5 5v-11z', 0.62],
    ['M23.5 8.5v11l-9.5 5v-11z', 0.34],
  ],
  dome: [['M3 21a11 11 0 0 1 22 0z', 0.3]],
}
const DOME_LINES = 'M3 21a11 11 0 0 1 22 0zM14 10l-4.5 5h9zM9.5 15 3 21M9.5 15l-3-2.2M9.5 15l0 6 4.5-6 4.5 6v-6l6.5 6M18.5 15l3-2.2'

function SolidDrawing({ id }: { id: SolidId }) {
  return (
    <svg viewBox="0 0 28 28" width={28} height={28} fill="currentColor" aria-hidden>
      {SOLID_SIDES[id].map(([path, opacity]) => (
        <path key={path} d={path} opacity={opacity} />
      ))}
      {id === 'dome' ? <path d={DOME_LINES} fill="none" stroke="currentColor" strokeWidth={1} strokeLinejoin="round" /> : null}
    </svg>
  )
}

const SOLID_OPTIONS = SOLID_IDS.map((id) => ({ id, name: SOLID_FORMS[id].name, drawing: <SolidDrawing id={id} /> }))
const SHAPE_OPTIONS = SHAPES.map(({ id, name }) => ({ id, name, drawing: <ShapeDrawing id={id} /> }))
const ICON_OPTIONS = MARKER_ICONS.map(({ name, label, Icon }) => ({ id: name, name: label, drawing: <Icon size={24} aria-hidden /> }))

const same = (a: MarkerDesign, b: MarkerDesign) => JSON.stringify(a) === JSON.stringify(b)
const KINDS = [['2d', '2D'], ['3d', '3D']] as const
const STYLES = [['solid', 'Solid'], ['outline', 'Outline']] as const
const WEIGHTS: readonly (readonly [IconWeight, string])[] = [['regular', 'Regular'], ['bold', 'Bold'], ['fill', 'Fill']]
const FILLS: readonly (readonly [DiscFill, string])[] = [['none', 'None'], ['solid', 'Solid'], ['dotted', 'Dotted']]
/** Dots cover less ground than a solid fill, so they start stronger. */
const FILL_OPACITY: Partial<Record<DiscFill, number>> = { solid: 18, dotted: 50 }

/* —— The panel —— */

export function MarkerPanel({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const design = useMarkerDesign()
  const edited = !same(resetDesign(design), design)
  const change = (changes: Parameters<typeof withChanges>[1]) => setMarkerDesign(withChanges(design, changes))
  const { tip, icon, stick, disc, solid } = design
  const is3d = design.kind === '3d'
  const outlined = design.style === 'outline'

  const color = (
    <ColorField label="Color" value={design.color} onChange={(next) => change({ color: next, disc: disc.color === design.color ? { color: next } : {} })} />
  )
  const size = <Slider label="Size" value={design.size} min={0.5} max={2.5} step={0.1} unit="×" onChange={(next) => change({ size: next })} />

  if (!open) {
    return (
      <button type="button" className={css.open} onClick={() => onOpenChange(true)}>
        <SlidersHorizontal size={18} style={{ flex: 'none' }} aria-hidden />
        Marker settings
      </button>
    )
  }

  return (
    <aside className={css.panel} aria-label="Marker settings">
      <header className={css.head}>
        <h2>Marker settings</h2>
        {edited ? (
          <button type="button" className={css.iconButton} aria-label="Reset marker" title="Reset marker" onClick={() => setMarkerDesign(resetDesign(design))}>
            <ArrowCounterClockwise size={18} aria-hidden />
          </button>
        ) : null}
        <button type="button" className={css.iconButton} aria-label="Close marker settings" onClick={() => onOpenChange(false)}>
          <X size={18} aria-hidden />
        </button>
      </header>

      <div className={css.scroll}>
        <Section>
          <Segmented label="Marker type" value={design.kind} options={KINDS} onChange={(kind) => change({ kind })} />
        </Section>

        {is3d ? (
          <Section title="Marker">
            <Gallery label="3D shape" value={solid.shape} options={SOLID_OPTIONS} onChange={(shape) => change({ solid: { shape } })} />
            {color}
            {size}
            <div className={css.row}>
              <span className={css.label}>Size by risk</span>
              <Switch label="Size by risk" on={solid.byRisk} onChange={(byRisk) => change({ solid: { byRisk } })} />
            </div>
          </Section>
        ) : (
          <>
          <Section title="Marker">
            <Gallery label="Shape" value={design.shape} options={SHAPE_OPTIONS} onChange={(shape) => change({ shape })} />
            <Segmented
              label="Style"
              value={design.style}
              options={STYLES}
              onChange={(style) => change({ style, stroke: style === 'outline' ? OUTLINE_STROKE : SOLID_STROKE })}
            />
            {color}
            {size}
            <Slider label="Stroke" value={design.stroke} min={outlined ? 2 : 0} max={24} unit="%" onChange={(stroke) => change({ stroke })} />
            {!outlined && design.stroke > 0 ? (
              <ColorField label="Stroke color" value={design.strokeColor} onChange={(strokeColor) => change({ strokeColor })} />
            ) : null}
            <div className={css.row}>
              <span className={css.label}>Flat perspective</span>
              <Switch label="Flat perspective" on={design.flat} onChange={(flat) => change({ flat })} />
            </div>
            {takesTip(design.shape) && !design.flat ? (
              <>
                <div className={css.row}>
                  <span className={css.label}>Pointed tip</span>
                  <Switch label="Pointed tip" on={tip.on} onChange={(on) => change({ tip: { on } })} />
                </div>
                {tip.on ? <Slider label="Tip length" value={tip.length} min={15} max={80} unit="%" onChange={(length) => change({ tip: { length } })} /> : null}
              </>
            ) : null}
          </Section>

          <Section title="Icon" on={icon.on} onToggle={(on) => change({ icon: { on } })}>
            <Gallery label="Icon" value={icon.name} options={ICON_OPTIONS} onChange={(name) => change({ icon: { name: markerIcon(name).name } })} />
            <Segmented label="Weight" value={icon.weight} options={WEIGHTS} onChange={(weight) => change({ icon: { weight } })} />
            <Slider label="Space around icon" value={icon.space} min={10} max={60} unit="%" onChange={(space) => change({ icon: { space } })} />
            <Slider label="Icon size" value={icon.size} min={50} max={100} unit="%" onChange={(size) => change({ icon: { size } })} />
            <ColorField
              label="Icon color"
              value={icon.color ?? autoIconColor(design)}
              auto={icon.color === null}
              onAuto={() => change({ icon: { color: null } })}
              onChange={(color) => change({ icon: { color } })}
            />
          </Section>

          <Section title="Stick" on={stick.on} onToggle={(on) => change({ stick: { on } })}>
            <Slider label="Length" value={stick.length} min={4} max={120} unit=" px" onChange={(length) => change({ stick: { length } })} />
            <Slider label="Thickness" value={stick.width} min={1} max={6} step={0.5} unit=" px" onChange={(width) => change({ stick: { width } })} />
            <ColorField label="Stick color" value={stick.color} onChange={(color) => change({ stick: { color } })} />
            <Slider label="Opacity" value={stick.opacity} min={5} max={100} unit="%" onChange={(opacity) => change({ stick: { opacity } })} />
          </Section>

          </>
        )}

        <Section title="Ground disc" on={disc.on} onToggle={(on) => change({ disc: { on } })}>
          <Segmented label="Fill" value={disc.fill} options={FILLS} onChange={(fill) => change({ disc: { fill, opacity: FILL_OPACITY[fill] ?? disc.opacity } })} />
          <ColorField label="Disc color" value={disc.color} onChange={(color) => change({ disc: { color } })} />
          <Slider label={is3d ? 'Width around marker' : 'Radius'} value={disc.radius} min={30} max={240} step={5} unit=" m" onChange={(radius) => change({ disc: { radius } })} />
          {disc.fill === 'none' ? null : (
            <Slider label="Fill opacity" value={disc.opacity} min={5} max={100} unit="%" onChange={(opacity) => change({ disc: { opacity } })} />
          )}
        </Section>
      </div>
    </aside>
  )
}
