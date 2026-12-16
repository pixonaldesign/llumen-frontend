import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import {
  AlignBottom,
  AlignCenterHorizontal,
  AlignCenterVertical,
  AlignLeft,
  AlignRight,
  AlignTop,
  ArrowCounterClockwise,
  Minus,
  Plus,
} from '@phosphor-icons/react'
import { landingAssets } from '../../llumen-assistant/landing/landingAssets'
import {
  MIN_ZOOM,
  SHAPE_RATIO,
  alignFraming,
  applyFit,
  changeShape,
  clampFraming,
  currentFit,
  defaultFraming,
  logoPlacement,
  maxZoom,
  zoomTo,
  type Alignment,
  type LogoFit,
  type LogoFraming,
  type LogoShape,
} from '../../organization-logo/logoFraming'
import type { OrganizationLogo } from '../../organization-logo/logoStore'
import { OrganizationLogoImage, TOP_BAR_LOGO_HEIGHT } from '../../organization-logo/OrganizationLogoImage'
import { Dialog } from '../ui/Dialog'
import { Button, IconButton, Tabs } from '../ui/controls'
import controls from '../ui/controls.module.css'
import { tileLogoHeight } from './tileLogoHeight'
import styles from './LogoEditor.module.css'

/** The frame's height on the stage. Both shapes leave room around them to see what is cropped. */
const STAGE_HEIGHT: Record<LogoShape, number> = { square: 168, wide: 108 }
const NARROW_WIDE = 64
/** Pixels on screen within which a dragged logo settles on the centre. */
const SNAP = 6
const ZOOM_STEP = 1.1
/** One arrow press moves this share of the frame's height; with Shift, ten times it. */
const NUDGE = 0.01

const ALIGNMENTS = [
  { axis: 'x', to: -1, label: 'Align left', icon: <AlignLeft size={20} aria-hidden /> },
  { axis: 'x', to: 0, label: 'Align center', icon: <AlignCenterHorizontal size={20} aria-hidden /> },
  { axis: 'x', to: 1, label: 'Align right', icon: <AlignRight size={20} aria-hidden /> },
  { axis: 'y', to: -1, label: 'Align top', icon: <AlignTop size={20} aria-hidden /> },
  { axis: 'y', to: 0, label: 'Align middle', icon: <AlignCenterVertical size={20} aria-hidden /> },
  { axis: 'y', to: 1, label: 'Align bottom', icon: <AlignBottom size={20} aria-hidden /> },
] as const satisfies readonly { axis: 'x' | 'y'; to: Alignment; label: string; icon: unknown }[]

/** The slider works on the zoom's logarithm, so each stretch of it changes the size by the same proportion. */
const toSlider = (zoom: number, max: number) => Math.log(zoom / MIN_ZOOM) / Math.log(max / MIN_ZOOM)
const fromSlider = (at: number, max: number) => MIN_ZOOM * (max / MIN_ZOOM) ** at

/**
 * Crops and positions a logo in the space the app gives it. Nothing is cut from the image: this only changes the
 * framing kept beside it, so it can be reopened from where it was left.
 */
export function LogoEditor({
  logo,
  onApply,
  onClose,
}: {
  logo: OrganizationLogo
  onApply: (framing: LogoFraming) => void
  onClose: () => void
}) {
  const { size } = logo
  const [framing, setFraming] = useState(() => clampFraming(logo.framing, size))
  const [dragging, setDragging] = useState(false)
  const [stageWidth, setStageWidth] = useState(0)
  const stage = useRef<HTMLDivElement>(null)
  const frame = useRef<HTMLDivElement>(null)
  /** Pointers held down on the stage: one drags, two pinch. */
  const pointers = useRef(new Map<number, { x: number; y: number }>())
  /** Where the logo would be without snapping, so it can be pulled away from the centre again. */
  const loose = useRef({ x: 0, y: 0 })

  const { shape, zoom } = framing
  const max = maxZoom(size, shape)
  const fit = currentFit(framing, size)
  const frameHeight = shape === 'wide' && stageWidth > 0 && stageWidth < 480 ? NARROW_WIDE : STAGE_HEIGHT[shape]
  const frameWidth = frameHeight * SHAPE_RATIO[shape]

  useEffect(() => {
    const node = stage.current
    if (!node) return
    const observer = new ResizeObserver(() => setStageWidth(node.clientWidth))
    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  /** A point on screen as an offset from the frame's centre, in frame shares. */
  const inFrame = useCallback((clientX: number, clientY: number) => {
    const rect = frame.current?.getBoundingClientRect()
    if (!rect) return { x: 0, y: 0 }
    return { x: (clientX - rect.left) / rect.width - 0.5, y: (clientY - rect.top) / rect.height - 0.5 }
  }, [])

  // React's wheel listener is passive, and this one has to stop the dialog from scrolling.
  useEffect(() => {
    const node = stage.current
    if (!node) return
    const onWheel = (event: WheelEvent) => {
      event.preventDefault()
      // A trackpad pinch arrives as a wheel with Ctrl, in much smaller steps.
      const speed = event.ctrlKey ? 0.01 : 0.002
      const at = inFrame(event.clientX, event.clientY)
      const lines = event.deltaMode === WheelEvent.DOM_DELTA_LINE ? 16 : 1
      setFraming((prev) => zoomTo(prev, size, prev.zoom * Math.exp(-event.deltaY * lines * speed), at))
    }
    node.addEventListener('wheel', onWheel, { passive: false })
    return () => node.removeEventListener('wheel', onWheel)
  }, [inFrame, size])

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return
    event.currentTarget.setPointerCapture(event.pointerId)
    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY })
    loose.current = { x: framing.x, y: framing.y }
    setDragging(true)
  }

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const before = pointers.current.get(event.pointerId)
    if (!before) return
    const now = { x: event.clientX, y: event.clientY }
    const other = [...pointers.current].find(([id]) => id !== event.pointerId)?.[1]
    pointers.current.set(event.pointerId, now)
    if (other) {
      const spread = (point: { x: number; y: number }) => Math.max(1, Math.hypot(point.x - other.x, point.y - other.y))
      const ratio = spread(now) / spread(before)
      const at = inFrame((now.x + other.x) / 2, (now.y + other.y) / 2)
      const next = zoomTo(framing, size, zoom * ratio, at)
      loose.current = { x: next.x, y: next.y }
      setFraming(next)
      return
    }
    const moved = clampFraming(
      {
        ...framing,
        x: loose.current.x + (now.x - before.x) / frameWidth,
        y: loose.current.y + (now.y - before.y) / frameHeight,
      },
      size,
    )
    loose.current = { x: moved.x, y: moved.y }
    setFraming({
      ...moved,
      x: Math.abs(moved.x * frameWidth) < SNAP ? 0 : moved.x,
      y: Math.abs(moved.y * frameHeight) < SNAP ? 0 : moved.y,
    })
  }

  const onPointerEnd = (event: PointerEvent<HTMLDivElement>) => {
    pointers.current.delete(event.pointerId)
    loose.current = { x: framing.x, y: framing.y }
    setDragging(pointers.current.size > 0)
  }

  const onKeyDown = (event: KeyboardEvent) => {
    const step = NUDGE * (event.shiftKey ? 10 : 1)
    const moves: Record<string, [x: number, y: number]> = {
      ArrowLeft: [-step, 0],
      ArrowRight: [step, 0],
      ArrowUp: [0, -step],
      ArrowDown: [0, step],
    }
    const move = moves[event.key]
    if (move) {
      event.preventDefault()
      // The same distance on screen whichever way it goes.
      setFraming((prev) => clampFraming({ ...prev, x: prev.x + move[0] / SHAPE_RATIO[shape], y: prev.y + move[1] }, size))
    } else if (event.key === '+' || event.key === '=') setFraming((prev) => zoomTo(prev, size, prev.zoom * ZOOM_STEP))
    else if (event.key === '-') setFraming((prev) => zoomTo(prev, size, prev.zoom / ZOOM_STEP))
  }

  const preview = { ...logo, framing }
  const percent = Math.round(zoom * 100)
  return (
    <Dialog
      title="Edit logo"
      description="Choose how your logo sits in the space it has across Llumen. The original image is kept, so you can change this at any time."
      width={720}
      onClose={onClose}
      onSubmit={() => onApply(framing)}
      footerStart={
        <Button
          variant="flat"
          icon={<ArrowCounterClockwise size={20} aria-hidden />}
          onClick={() => setFraming(defaultFraming(size))}
        >
          Reset
        </Button>
      }
      footer={
        <>
          <Button variant="neutral" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="solid">
            Apply
          </Button>
        </>
      }
    >
      <div
        ref={stage}
        className={styles.stage}
        data-autofocus
        data-dragging={dragging || undefined}
        role="application"
        tabIndex={0}
        aria-label="Logo position. Drag or use the arrow keys to move the logo, plus and minus to zoom."
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerEnd}
        onPointerCancel={onPointerEnd}
        onKeyDown={onKeyDown}
      >
        <div className={styles.ghost} style={{ width: frameWidth, height: frameHeight }} aria-hidden>
          <img src={logo.src ?? undefined} alt="" draggable={false} style={logoPlacement(framing, size)} />
        </div>
        <div ref={frame} className={styles.frame}>
          <OrganizationLogoImage logo={preview} height={frameHeight} />
        </div>
        {dragging && framing.x === 0 ? <span className={styles.guide} data-axis="x" /> : null}
        {dragging && framing.y === 0 ? <span className={styles.guide} data-axis="y" /> : null}
      </div>
      <span className={styles.hidden} role="status">
        {`Zoom ${percent}%, ${Math.round(framing.x * 100)}% across, ${Math.round(framing.y * 100)}% down from the center`}
      </span>

      <div className={styles.controls}>
        <span>Space</span>
        <div className={styles.group}>
          <Tabs<LogoShape>
            label="Space"
            tabs={[
              { value: 'square', label: 'Square' },
              { value: 'wide', label: 'Wide' },
            ]}
            value={shape}
            onChange={(next) => setFraming(changeShape(framing, size, next))}
          />
          <span className={styles.divider} aria-hidden />
          {(['fit', 'fill'] as const satisfies readonly LogoFit[]).map((option) => (
            <Button
              key={option}
              size="sm"
              variant={fit === option ? 'neutral' : 'outline'}
              aria-pressed={fit === option}
              title={option === 'fit' ? 'Show the whole logo' : 'Cover the whole space'}
              onClick={() => setFraming(applyFit(framing, size, option))}
            >
              {option === 'fit' ? 'Fit' : 'Fill'}
            </Button>
          ))}
        </div>
        <span>Zoom</span>
        <div className={styles.zoom}>
          <IconButton label="Zoom out" size="md" disabled={zoom <= MIN_ZOOM} onClick={() => setFraming(zoomTo(framing, size, zoom / ZOOM_STEP))}>
            <Minus size={16} aria-hidden />
          </IconButton>
          <div className={controls.slider} style={{ '--slider-at': toSlider(zoom, max) } as Record<string, number>}>
            <span className={controls.sliderFill} aria-hidden />
            <input
              type="range"
              aria-label="Zoom"
              aria-valuetext={`${percent}%`}
              min={0}
              max={1}
              step={0.005}
              value={toSlider(zoom, max)}
              onChange={(event) => setFraming(zoomTo(framing, size, fromSlider(Number(event.target.value), max)))}
            />
          </div>
          <IconButton label="Zoom in" size="md" disabled={zoom >= max} onClick={() => setFraming(zoomTo(framing, size, zoom * ZOOM_STEP))}>
            <Plus size={16} aria-hidden />
          </IconButton>
          <span className={styles.percent}>{percent}%</span>
        </div>
        <span>Position</span>
        <div className={styles.group}>
          {ALIGNMENTS.map(({ axis, to, label, icon }) => (
            <IconButton key={label} label={label} size="md" outline onClick={() => setFraming(alignFraming(framing, size, { [axis]: to }))}>
              {icon}
            </IconButton>
          ))}
        </div>
      </div>

      <div className={styles.previews}>
        <figure className={styles.preview}>
          <div className={styles.bar}>
            <img src={landingAssets.logoMark} alt="" />
            <span className={styles.rule} aria-hidden />
            <OrganizationLogoImage logo={preview} height={TOP_BAR_LOGO_HEIGHT} alt="Preview of the logo in the top bar" />
          </div>
          <figcaption>Top bar, actual size</figcaption>
        </figure>
        <figure className={styles.preview}>
          <div className={styles.tile}>
            <OrganizationLogoImage logo={preview} height={tileLogoHeight(preview)} alt="Preview of the logo in settings" />
          </div>
          <figcaption>Settings</figcaption>
        </figure>
      </div>
    </Dialog>
  )
}
