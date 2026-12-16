/** The story's marker picker: a dropdown of the designs, each previewed in its four risk bands by the map's own drawing code. */
import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { CaretDown, Check } from '@phosphor-icons/react'
import { useMenuDismiss } from '../story/useMenuDismiss'
import { MARKER_STYLES, markerStyle, type MarkerStyle, type MarkerStyleId } from './markerStyles'
import css from './MarkerStyleMenu.module.css'

const WIDTH = 124
const HEIGHT = 48
const SIZE = 0.95
const UP = 0.13
const SAMPLES = [14, 36, 64, 92]

function Preview({ style }: { style: MarkerStyle }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return
    const dpr = Math.min(2, window.devicePixelRatio || 1)
    canvas.width = WIDTH * dpr
    canvas.height = HEIGHT * dpr
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    /* The tallest mark sits centred; the ground is as far below it as it stands. */
    const y = HEIGHT / 2 + style.anchor({ marker: { value: 92, band: 3 }, size: SIZE, up: UP }).rise / 2
    SAMPLES.forEach((value, index) => {
      style.draw({
        ctx,
        marker: { value, band: index as 0 | 1 | 2 | 3 },
        x: 16 + index * 30,
        y,
        size: SIZE,
        east: [0.2, 0],
        north: [0, -0.1],
        up: UP,
        grow: 1,
        focus: 0,
      })
    })
  }, [style])
  return <canvas ref={ref} className={css.preview} style={{ width: WIDTH, height: HEIGHT }} aria-hidden />
}

export function MarkerStyleMenu({ value, onChange }: { value: MarkerStyleId; onChange: (id: MarkerStyleId) => void }) {
  const [open, setOpen] = useState(false)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)
  useMenuDismiss(open, '[data-marker-menu]', () => setOpen(false))
  useEffect(() => {
    if (open) menuRef.current?.querySelector<HTMLElement>('[aria-checked="true"]')?.focus()
  }, [open])

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Escape') {
      event.preventDefault()
      setOpen(false)
      triggerRef.current?.focus()
      return
    }
    const items = [...(menuRef.current?.querySelectorAll<HTMLElement>('[role="menuitemradio"]') ?? [])]
    const at = items.indexOf(document.activeElement as HTMLElement)
    const step = event.key === 'ArrowDown' ? 1 : event.key === 'ArrowUp' ? -1 : 0
    if (!step) return
    event.preventDefault()
    items[(at + step + items.length) % items.length]?.focus()
  }

  return (
    <div className={css.root} data-marker-menu>
      <button
        ref={triggerRef}
        type="button"
        className={css.trigger}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}
      >
        <span className={css.label}>Markers</span>
        {markerStyle(value).name}
        <CaretDown className={css.caret} size={14} weight="bold" aria-hidden />
      </button>
      {open ? (
        <div ref={menuRef} className={css.menu} role="menu" aria-label="Marker design" onKeyDown={onKeyDown}>
          {MARKER_STYLES.map((style, index) => {
            const checked = style.id === value
            return (
              <button
                key={style.id}
                type="button"
                role="menuitemradio"
                aria-checked={checked}
                className={style.id === 'original' ? `${css.item} ${css.apart}` : css.item}
                /* The menu stays open, so designs can be compared one after another. */
                onClick={() => onChange(style.id)}
              >
                <Preview style={style} />
                <span className={css.text}>
                  <b>{style.id === 'original' ? style.name : `${index + 1}. ${style.name}`}</b>
                  <span>{style.hint}</span>
                </span>
                {checked ? <Check className={css.check} size={16} weight="bold" aria-hidden /> : null}
              </button>
            )
          })}
        </div>
      ) : null}
    </div>
  )
}
