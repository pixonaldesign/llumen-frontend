/**
 * The GITEX map: Dubai Municipality's basemap with the communities tinted by the page's metric, land use
 * inside the communities the filters keep, and the development authorities. Hovering a community names
 * it; clicking one opens a popover whose info button asks for its figures. A public asset's pin does the
 * same with the asset's own details. Used by the landing's centre cell and by the story.
 */
import { useEffect, useImperativeHandle, useRef, useState, type ReactNode, type Ref } from 'react'
import mapboxgl from 'mapbox-gl'
import 'mapbox-gl/dist/mapbox-gl.css'
import { Info, X } from '@phosphor-icons/react'
import { MapControls } from '../InteractiveMap'
import type { StoryMapView } from '../story/StoryMap'
import { assetDetails, type AssetDetails } from './gitexAssets'
import {
  ALT_LAYER,
  GITEX_MAP_STYLE,
  PROJECTS_LAYER,
  assetPinAt,
  communityAt,
  drawGitexScene,
  fadeGitexScene,
  loadGitexMapData,
  mountGitexLayers,
  setCommunityState,
  setPinState,
  type DrawnState,
  type GitexMapData,
  type GitexScene,
} from './gitexMapLayers'
import styles from './GitexMap.module.css'

const MAPBOX_TOKEN = import.meta.env.VITE_MAPBOX_TOKEN ?? ''
const FLY_MS = 2600
const FIT_MS = 1600
const FADE_OUT_MS = 320
const FADE_IN_MS = 900
const DIMENSION_MS = 700
const MAX_PITCH = 85
/** Room around a community the camera frames, beyond the map's padding. */
const FIT_MARGIN = 64
const PADDING_MS = 700
const NO_OPACITIES: Readonly<Record<string, number>> = {}

export type GitexCamera = { center: [number, number]; zoom: number; pitch: number; bearing: number }

export type GitexMapHandle = {
  view: () => StoryMapView | undefined
  /** For map controls drawn outside the map, as the Grid layout's map cell draws them. */
  zoomBy: (delta: number) => void
  resetNorth: () => void
  /** Takes over from another map's view (the story's), then flies to this map's own camera and padding. */
  returnFrom: (from: StoryMapView | undefined, duration: number) => void
}

type Popover =
  | { kind: 'community'; id: number; name: string; lngLat: [number, number]; title: string; group: string }
  | { kind: 'asset'; id: number; details: AssetDetails; lngLat: [number, number] }

/** A popover's place drops out of the selection, community or pin. */
function unselect(map: mapboxgl.Map | null, open: Popover | null) {
  if (!map || !open) return
  if (open.kind === 'community') setCommunityState(map, open.id, 'selected', false)
  else setPinState(map, open.id, 'selected', false)
}

const Dot = ({ color }: { color: string }) => <i className={styles.dot} style={{ background: color }} aria-hidden />

function assetFacts(details: AssetDetails): [string, ReactNode][] {
  const late = (text: string) => (text.startsWith('Overdue') ? <span className={styles.late}>{text}</span> : text)
  return [
    ['Community', details.community],
    ['Installed', details.installed],
    ['Age', `${details.age} (${details.ageBand})`],
    [
      'Condition',
      <>
        <Dot color={details.condition.color} />
        {details.condition.label}
      </>,
    ],
    ['Maintenance', details.maintenance],
    ['Remaining useful life', late(details.remaining)],
    ['Last inspection', details.lastInspection],
    ['Next maintenance', late(details.nextMaintenance)],
    ['Replacement value', details.value],
  ]
}

const easeOut = (t: number) => 1 - (1 - t) ** 3
const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

function cameraOptions(camera: GitexCamera, flat = false, zoomOffset = 0) {
  return { center: camera.center, zoom: camera.zoom + zoomOffset, pitch: flat ? 0 : camera.pitch, bearing: camera.bearing }
}

const samePadding = (a: mapboxgl.PaddingOptions, b: mapboxgl.PaddingOptions) =>
  a.top === b.top && a.right === b.right && a.bottom === b.bottom && a.left === b.left

export function GitexMap({
  className,
  camera,
  fit = null,
  scene,
  hidden,
  opacities = NO_OPACITIES,
  padding,
  zoomOffset = 0,
  paddingMs = PADDING_MS,
  flat = false,
  styleUrl = GITEX_MAP_STYLE,
  controls = true,
  controlsClassName,
  interactive = true,
  onReady,
  onCommunityInfo,
  handleRef,
}: {
  className?: string
  camera: GitexCamera
  /** A community to frame (west, south, east, north) instead of the page's camera. */
  fit?: [number, number, number, number] | null
  scene: GitexScene
  /** Scene groups switched off in Map Data. */
  hidden: ReadonlySet<string>
  /** Each Map Data group's opacity, 0–1; 1 when unset. */
  opacities?: Readonly<Record<string, number>>
  padding: mapboxgl.PaddingOptions
  /** Added to the camera's zoom, so the same view fits a smaller or larger window onto the map. */
  zoomOffset?: number
  /** How long a new padding or zoom offset eases for; 0 moves straight there. */
  paddingMs?: number
  /** The 2D projection: no tilt. */
  flat?: boolean
  styleUrl?: string
  controls?: boolean
  controlsClassName?: string
  interactive?: boolean
  onReady?: (stage: 'loaded' | 'painted') => void
  /** The popover's info button: the community and the Map Data group it was opened from. */
  onCommunityInfo?: (id: number, group: string) => void
  handleRef?: Ref<GitexMapHandle>
}) {
  const elRef = useRef<HTMLDivElement>(null)
  const popoverRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<mapboxgl.Map | null>(null)
  const dataRef = useRef<GitexMapData | null>(null)
  const readyRef = useRef(false)
  const drawnRef = useRef<{ scene: GitexScene; fade: number; state: DrawnState | null }>({ scene, fade: 0, state: null })
  const latestRef = useRef({ camera, fit, scene, hidden, opacities, padding, zoomOffset, flat })
  const tweenRef = useRef(0)
  const framingRef = useRef(false)
  const styleRef = useRef(styleUrl)
  const onReadyRef = useRef(onReady)
  const onInfoRef = useRef(onCommunityInfo)
  const [popover, setPopover] = useState<Popover | null>(null)
  const popoverStateRef = useRef<Popover | null>(null)

  useEffect(() => {
    onReadyRef.current = onReady
  }, [onReady])

  useEffect(() => {
    onInfoRef.current = onCommunityInfo
  }, [onCommunityInfo])

  const zoom = (delta: number) => mapRef.current?.easeTo({ zoom: mapRef.current.getZoom() + delta, duration: 300 })
  const resetNorth = () => mapRef.current?.easeTo({ bearing: 0, pitch: 0, duration: 600 })

  useImperativeHandle(handleRef, () => ({
    view: () => {
      const map = mapRef.current
      if (!map) return undefined
      const center = map.getCenter()
      return {
        camera: { center: [center.lng, center.lat], zoom: map.getZoom(), pitch: map.getPitch(), bearing: map.getBearing() },
        padding: map.getPadding(),
      } as StoryMapView
    },
    zoomBy: (delta) => zoom(delta),
    resetNorth,
    returnFrom: (from, duration) => {
      const map = mapRef.current
      if (!map) return
      if (from) map.jumpTo({ ...from.camera, padding: from.padding })
      const { camera: target, padding: inset, zoomOffset: offset, flat: flatNow } = latestRef.current
      const next = { ...cameraOptions(target, flatNow, offset), padding: inset }
      if (reducedMotion()) map.jumpTo(next)
      else map.flyTo({ ...next, duration, curve: 1.5, essential: true })
    },
  }))

  const paint = (map: mapboxgl.Map) => {
    const data = dataRef.current
    if (!data || !map.getSource('gitex-communities')) return
    const drawn = drawnRef.current
    drawn.state = drawGitexScene(map, data, drawn.scene, latestRef.current.hidden, drawn.state)
    fadeGitexScene(map, drawn.scene, drawn.fade, latestRef.current.opacities)
  }

  /** Fades the drawn scene to `scene`: out and back in for a new page, straight over for new figures. */
  const fadeTo = (map: mapboxgl.Map, scene: GitexScene, delay = 0) => {
    window.cancelAnimationFrame(tweenRef.current)
    const from = drawnRef.current
    const swap = from.scene.id !== scene.id && from.fade > 0
    const reduce = reducedMotion()
    if (!swap) {
      drawnRef.current = { ...from, scene }
      paint(map)
    }
    const begin = performance.now()
    const tween = (now: number) => {
      const elapsed = reduce ? Number.POSITIVE_INFINITY : now - begin
      const drawn = drawnRef.current
      if (swap && drawn.scene !== scene) {
        const t = Math.max(0, Math.min(1, elapsed / FADE_OUT_MS))
        drawn.fade = from.fade * (1 - easeOut(t))
        if (t >= 1) drawnRef.current = { ...drawn, scene, fade: 0 }
      } else {
        const start = (swap ? FADE_OUT_MS : 0) + delay
        drawn.fade = Math.max(drawn.fade, easeOut(Math.max(0, Math.min(1, (elapsed - start) / FADE_IN_MS))))
      }
      paint(map)
      if (drawnRef.current.scene !== scene || drawnRef.current.fade < 1) tweenRef.current = window.requestAnimationFrame(tween)
    }
    tweenRef.current = window.requestAnimationFrame(tween)
  }

  const frame = (map: mapboxgl.Map, animate: boolean) => {
    const { camera: target, fit: bounds, padding: inset, zoomOffset: offset, flat: flatNow } = latestRef.current
    const options = cameraOptions(target, flatNow, offset)
    let next: mapboxgl.CameraOptions = { ...options, padding: inset }
    if (bounds) {
      map.setPadding(inset)
      const framed = map.cameraForBounds(bounds, { padding: FIT_MARGIN, bearing: options.bearing, pitch: options.pitch })
      if (framed) next = { ...framed, pitch: options.pitch, bearing: options.bearing, padding: inset }
    }
    if (!animate || reducedMotion()) map.jumpTo(next)
    else {
      map.flyTo({ ...next, duration: bounds ? FIT_MS : FLY_MS, curve: 1.5, essential: true })
      framingRef.current = true
    }
  }

  const closePopover = () => {
    unselect(mapRef.current, popoverStateRef.current)
    popoverStateRef.current = null
    setPopover(null)
  }

  useEffect(() => {
    const el = elRef.current
    if (!el || mapRef.current || !MAPBOX_TOKEN) return
    mapboxgl.accessToken = MAPBOX_TOKEN
    const start = latestRef.current
    const map = new mapboxgl.Map({
      container: el,
      style: styleRef.current,
      ...cameraOptions(start.camera, start.flat, start.zoomOffset),
      maxPitch: start.flat ? 0 : MAX_PITCH,
      interactive,
      antialias: true,
      attributionControl: false,
    })
    map.setPadding(start.padding)
    mapRef.current = map
    const observer = new ResizeObserver(() => map.resize())
    observer.observe(el)
    let disposed = false

    const mount = () => {
      const data = dataRef.current
      if (!data || !map.isStyleLoaded() || map.getSource('gitex-communities')) return
      mountGitexLayers(map, data)
      drawnRef.current.state = null
      paint(map)
    }
    loadGitexMapData()
      .then((data) => {
        if (disposed) return
        dataRef.current = data
        mount()
      })
      .catch(() => undefined)

    // A new basemap drops the layers and their states; put them back over it.
    map.on('style.load', mount)

    map.on('load', () => {
      readyRef.current = true
      mount()
      const latest = latestRef.current
      if (latest.camera !== start.camera || latest.fit) frame(map, true)
      onReadyRef.current?.('loaded')
      const announce = () => {
        if (!map.areTilesLoaded()) return
        map.off('render', announce)
        onReadyRef.current?.('painted')
      }
      map.on('render', announce)
      fadeTo(map, latestRef.current.scene, 200)
    })

    const tip = document.createElement('div')
    tip.className = styles.tip
    tip.hidden = true
    map.getContainer().appendChild(tip)
    let hovered: number | null = null
    const hover = (id: number | null) => {
      if (id === hovered) return
      setCommunityState(map, hovered, 'hover', false)
      setCommunityState(map, id, 'hover', true)
      hovered = id
    }
    let hoveredPin: number | null = null
    const hoverPin = (id: number | null) => {
      if (id === hoveredPin) return
      setPinState(map, hoveredPin, 'hover', false)
      setPinState(map, id, 'hover', true)
      hoveredPin = id
    }
    const hideTip = () => {
      tip.hidden = true
      hover(null)
      hoverPin(null)
      map.getCanvas().style.cursor = ''
    }
    const tipLine = (className: string, text: string) => {
      const line = document.createElement('p')
      line.className = className
      line.textContent = text
      return line
    }
    const tipRow = (label: string, text: string, color?: string) => {
      const row = document.createElement('p')
      row.className = styles.tipRow
      const name = document.createElement('span')
      name.textContent = label
      const value = document.createElement('b')
      if (color) {
        const dot = document.createElement('i')
        dot.className = styles.dot
        dot.style.background = color
        value.append(dot)
      }
      value.append(text)
      row.append(name, value)
      return row
    }
    const showTip = (event: mapboxgl.MapMouseEvent) => {
      tip.hidden = false
      tip.style.transform = `translate(${event.point.x}px, ${event.point.y}px) translate(-50%, calc(-100% - 14px))`
      map.getCanvas().style.cursor = 'pointer'
    }
    const onMove = (event: mapboxgl.MapMouseEvent) => {
      const data = dataRef.current
      const live = Boolean(data) && drawnRef.current.fade > 0.5
      const pin = live ? assetPinAt(map, event.point) : null
      if (pin) {
        hover(null)
        if (pin.id !== hoveredPin) {
          const details = assetDetails(pin)
          tip.replaceChildren(
            tipLine(styles.tipTitle, details.name),
            tipLine(styles.tipMeta, `${details.code} · ${details.community}`),
            tipRow('Age', details.age),
            tipRow('Condition', details.condition.label, details.condition.color),
            tipRow('Remaining life', details.remaining),
          )
          hoverPin(pin.id)
        }
        return showTip(event)
      }
      hoverPin(null)
      const hit = live ? communityAt(map, event.point) : null
      if (!hit || !data) return hideTip()
      if (hit.id !== hovered) {
        const feature = data.communities.features.find((item) => item.properties.id === hit.id)
        const { scene: drawn } = drawnRef.current
        const metric = hit.layer === ALT_LAYER && drawn.alt ? drawn.alt : { ...drawn.metric, readouts: drawn.readouts }
        const readout = metric.readouts[hit.id]
        tip.replaceChildren()
        const name = document.createElement('p')
        name.className = styles.tipTitle
        name.textContent = feature?.properties.name ?? ''
        const kind = document.createElement('p')
        kind.className = styles.tipMeta
        kind.textContent = `${feature?.properties.type ?? ''} community`
        tip.append(name, kind)
        if (readout) tip.append(tipRow(metric.title, readout))
        hover(hit.id)
      }
      showTip(event)
    }
    const onClick = (event: mapboxgl.MapMouseEvent) => {
      const data = dataRef.current
      const live = Boolean(data) && drawnRef.current.fade > 0.5
      const pin = live ? assetPinAt(map, event.point) : null
      const hit = live && !pin ? communityAt(map, event.point) : null
      unselect(map, popoverStateRef.current)
      if (pin) {
        const next: Popover = { kind: 'asset', id: pin.id, details: assetDetails(pin), lngLat: [event.lngLat.lng, event.lngLat.lat] }
        setPinState(map, pin.id, 'selected', true)
        popoverStateRef.current = next
        setPopover(next)
        tip.hidden = true
        return
      }
      if (!hit || !data) {
        popoverStateRef.current = null
        setPopover(null)
        return
      }
      const feature = data.communities.features.find((item) => item.properties.id === hit.id)
      const { scene: drawn } = drawnRef.current
      const layer = (hit.layer === PROJECTS_LAYER && drawn.projects) || (hit.layer === ALT_LAYER && drawn.alt) || drawn.metric
      if (drawn.openOnClick && layer === drawn.metric && onInfoRef.current) {
        popoverStateRef.current = null
        setPopover(null)
        tip.hidden = true
        onInfoRef.current(hit.id, layer.group)
        return
      }
      const next: Popover = {
        kind: 'community',
        id: hit.id,
        name: feature?.properties.name ?? '',
        lngLat: [event.lngLat.lng, event.lngLat.lat],
        title: layer.title,
        group: layer.group,
      }
      setCommunityState(map, hit.id, 'selected', true)
      popoverStateRef.current = next
      setPopover(next)
      tip.hidden = true
    }
    const place = () => {
      const open = popoverStateRef.current
      const el = popoverRef.current
      if (!open || !el) return
      const point = map.project(open.lngLat)
      el.style.transform = `translate(${point.x}px, ${point.y}px) translate(-50%, calc(-100% - 22px))`
    }
    if (interactive) {
      map.on('mousemove', onMove)
      map.on('mouseout', hideTip)
      map.on('movestart', () => {
        tip.hidden = true
      })
      map.on('click', onClick)
    }
    map.on('move', place)
    map.on('moveend', () => {
      framingRef.current = false
    })

    return () => {
      disposed = true
      window.cancelAnimationFrame(tweenRef.current)
      observer.disconnect()
      tip.remove()
      map.remove()
      mapRef.current = null
      readyRef.current = false
    }
    // The map mounts once; later props are read from latestRef.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  /* The popover follows its place as the map moves; it is placed once here as it opens. */
  useEffect(() => {
    const map = mapRef.current
    const el = popoverRef.current
    if (!map || !el || !popover) return
    const point = map.project(popover.lngLat)
    el.style.transform = `translate(${point.x}px, ${point.y}px) translate(-50%, calc(-100% - 22px))`
  }, [popover])

  /* A new page or new figures: redraw, and fly when the camera or the framed community changed. */
  useEffect(() => {
    const previous = latestRef.current
    latestRef.current = { ...latestRef.current, camera, fit, scene, hidden, opacities, padding, zoomOffset }
    const map = mapRef.current
    const zoom = previous.zoomOffset !== zoomOffset && !fit ? { zoom: camera.zoom + zoomOffset } : null
    if (!map || !readyRef.current) {
      map?.jumpTo({ padding, ...zoom })
      return
    }
    const fitChanged = previous.fit?.join() !== fit?.join()
    if (previous.camera !== camera || fitChanged) frame(map, true)
    else if (!samePadding(previous.padding, padding) || zoom) {
      /* A new layout: the same view eases over into the room it leaves the map. Moving the camera
         would stop a flight to a new page, so that flight is re-aimed instead. */
      if (framingRef.current) frame(map, true)
      else if (map.isMoving() || reducedMotion() || !paddingMs) map.jumpTo({ padding, ...zoom })
      else map.easeTo({ padding, ...zoom, duration: paddingMs, essential: true })
    }
    if (previous.scene.id !== scene.id) closePopover()
    if (drawnRef.current.scene !== scene) fadeTo(map, scene)
    else paint(map)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [camera, fit, scene, hidden, opacities, padding, zoomOffset])

  /* 2D ↔ 3D: tilt to or from flat. */
  useEffect(() => {
    latestRef.current = { ...latestRef.current, flat }
    const map = mapRef.current
    if (!map || !readyRef.current) return
    if (flat) {
      map.easeTo({ pitch: 0, duration: DIMENSION_MS })
      map.once('moveend', () => {
        if (latestRef.current.flat) map.setMaxPitch(0)
      })
    } else {
      map.setMaxPitch(MAX_PITCH)
      map.easeTo({ pitch: latestRef.current.camera.pitch, duration: DIMENSION_MS })
    }
  }, [flat])

  useEffect(() => {
    const map = mapRef.current
    if (!map || styleRef.current === styleUrl) return
    styleRef.current = styleUrl
    map.setStyle(styleUrl)
  }, [styleUrl])

  return (
    <>
      <div ref={elRef} className={[styles.mapFill, className].filter(Boolean).join(' ')} />
      {popover?.kind === 'asset' ? (
        <div
          ref={popoverRef}
          className={`${styles.popover} ${styles.assetPopover}`}
          role="dialog"
          aria-label={`${popover.details.name}, ${popover.details.code}`}
        >
          <div className={styles.popoverHead}>
            <span className={styles.popoverTitle}>{popover.details.category}</span>
            <button type="button" className={styles.popoverButton} aria-label="Close" onClick={closePopover}>
              <X size={14} />
            </button>
          </div>
          <span className={styles.popoverLabel}>{popover.details.code}</span>
          <b className={styles.popoverName}>{popover.details.name}</b>
          <dl className={styles.facts}>
            {assetFacts(popover.details).map(([label, value]) => (
              <div key={label} className={styles.fact}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      ) : popover ? (
        <div ref={popoverRef} className={styles.popover} role="dialog" aria-label={`${popover.name}, ${popover.title}`}>
          <div className={styles.popoverHead}>
            <span className={styles.popoverTitle}>{popover.title}</span>
            {onCommunityInfo ? (
              <button
                type="button"
                className={styles.popoverButton}
                aria-label={`${popover.name} figures`}
                onClick={() => onCommunityInfo(popover.id, popover.group)}
              >
                <Info size={14} />
              </button>
            ) : null}
            <button type="button" className={styles.popoverButton} aria-label="Close" onClick={closePopover}>
              <X size={14} />
            </button>
          </div>
          <span className={styles.popoverLabel}>Community Name</span>
          <b className={styles.popoverName}>{popover.name}</b>
        </div>
      ) : null}
      {controls ? (
        <MapControls
          className={[styles.controls, controlsClassName].filter(Boolean).join(' ')}
          onZoomIn={() => zoom(1)}
          onZoomOut={() => zoom(-1)}
          onResetNorth={resetNorth}
        />
      ) : null}
    </>
  )
}
