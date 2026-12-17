/**
 * The real-estate story's map: flies to each page's camera, fades the last page's heat out and the
 * next one's in, and lights the page's towers. Towers name themselves in a tooltip on hover, and
 * clicking one (or its roof label) opens its details; the camera then turns to frame it beside them.
 * Used by the story and Tell Me More.
 */
import { useCallback, useEffect, useImperativeHandle, useRef, useState, type Ref } from 'react'
import mapboxgl from 'mapbox-gl'
import { useLumenAttribution } from '../story/useLumenAttribution'
import { applyBasemapOptions, basemapRequest, mapboxStyle, replaceBasemap, type BasemapStyle } from '../story/lumenBasemap'
import 'mapbox-gl/dist/mapbox-gl.css'
import { MapControls } from '../InteractiveMap'
import type { StoryMapView } from '../story/StoryMap'
import { captureMapView } from '../story/captureMapView'
import type { StoryMapCapture } from '../story/storyAiScenarios'
import type { StoryCamera, StoryCameraLink } from '../story/storyCameraLink'
import {
  ESTATE_MAP_STYLE,
  TowerLabels,
  drawEstateScene,
  estateTipHtml,
  forgetTowers,
  mountEstateLayers,
  overlayTipAt,
  resolveTowers,
  pillarFlagHeights,
  pillarFlags,
  pillarFlagsHidden,
  sceneLabels,
  setPlayerTime,
  setWaterTime,
  towerAt,
  type EstateMapScene,
} from './estateMapLayers'
import type { EstateCamera } from './estateTypes'
import { CameraFeedPin, hasFeed } from './cameraFeed'
import { PinnedTip, type TipPin } from './PinnedTip'
import styles from './EstateStory.module.css'
import { registerDemoMap } from '../../demo-recorder/demoMaps'
import { MAPBOX_TOKEN } from '../../mapbox'

const PREFIX = 'estate'
/** Layers whose marks Auto contrast counts. */
const CONTRAST_LAYERS = [`${PREFIX}-point`, `${PREFIX}-pillar`]
const FLY_MS = 2600
const SHRINK_MS = 500
const GROW_MS = 1500
const DIMENSION_MS = 700
const FOCUS_MS = 1400
const FOCUS_ZOOM = 16.4
const MAX_PITCH = 85

export type EstateMapHandle = {
  view: () => StoryMapView | undefined
  capture: () => Promise<StoryMapCapture | null>
  /** Hours after the scene's first water frame, between frames included; null rests on the last. */
  setWaterTime: (hours: number | null) => void
  /** The scene's pillars at this frame of the player, between frames included; null rests on the last. */
  setPlayerTime: (frame: number | null) => void
}

/** A tower to frame beside an open panel, with the padding that keeps it clear of the panel. */
/**
 * `zoom` and `pitch` are the closest the focus frames the tower at; it never pulls back or flattens to reach
 * them. `duration` times the move in, and the move back out when the focus clears.
 */
export type EstateMapFocus = {
  id: string
  padding: mapboxgl.PaddingOptions
  zoom?: number
  pitch?: number
  duration?: number
}

const easeOut = (t: number) => 1 - (1 - t) ** 3
const easeInOut = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2)

function cameraOptions(camera: EstateCamera, flat = false) {
  return { center: camera.center, zoom: camera.zoom, pitch: flat ? 0 : camera.pitch, bearing: camera.bearing }
}

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

export function EstateMap({
  className,
  camera,
  scene,
  hidden,
  padding,
  controls = true,
  interactive = true,
  flat = false,
  basemapStyle = ESTATE_MAP_STYLE,
  controlsClassName,
  focus = null,
  onTowerClick,
  onReady,
  handleRef,
  cameraLink,
  instant = false,
}: {
  className?: string
  camera: EstateCamera
  scene: EstateMapScene
  /** Scene groups switched off in Map Data. */
  hidden: ReadonlySet<string>
  padding: mapboxgl.PaddingOptions
  controls?: boolean
  interactive?: boolean
  /** The 2D projection: no tilt. */
  flat?: boolean
  basemapStyle?: BasemapStyle
  controlsClassName?: string
  focus?: EstateMapFocus | null
  /** Makes the towers and their labels clickable. */
  onTowerClick?: (id: string) => void
  onReady?: (stage: 'loaded' | 'painted') => void
  handleRef?: Ref<EstateMapHandle>
  cameraLink?: StoryCameraLink
  /** Draws the scene at once rather than growing it in, as an off-screen thumbnail wants. */
  instant?: boolean
}) {
  const elRef = useRef<HTMLDivElement>(null)
  const mapRef = useRef<mapboxgl.Map | null>(null)
  const readyRef = useRef(false)
  const labelsRef = useRef<TowerLabels | null>(null)
  const flagsRef = useRef<TowerLabels | null>(null)
  const drawnRef = useRef<{ scene: EstateMapScene; grow: number }>({ scene, grow: 0 })
  const latestRef = useRef({ camera, scene, hidden, padding, flat, focus })
  const tweenRef = useRef(0)
  const detachOptions = useRef<ReturnType<typeof applyBasemapOptions>>(undefined)
  /** False while a basemap loads; its options go on once it has. */
  const styleLoadedRef = useRef(false)
  const styleRef = useRef(basemapStyle)
  const onReadyRef = useRef(onReady)
  const onClickRef = useRef(onTowerClick)
  const instantRef = useRef(instant)
  const waterTimeRef = useRef<number | null>(null)
  const [pin, setPin] = useState<TipPin | null>(null)
  const pinKeyRef = useRef<string | null>(null)
  pinKeyRef.current = pin?.key ?? null
  const closePin = useCallback(() => setPin(null), [])
  const playerTimeRef = useRef<number | null>(null)

  useEffect(() => {
    onReadyRef.current = onReady
    onClickRef.current = onTowerClick
  }, [onReady, onTowerClick])

  useImperativeHandle(handleRef, () => ({
    view: () => {
      const map = mapRef.current
      if (!map) return undefined
      const center = map.getCenter()
      return {
        camera: {
          center: [center.lng, center.lat],
          zoom: map.getZoom(),
          pitch: map.getPitch(),
          bearing: map.getBearing(),
        },
        padding: map.getPadding(),
      } as StoryMapView
    },
    capture: () =>
      new Promise((resolve) => {
        const map = mapRef.current
        if (!map) return resolve(null)
        map.once('render', () => resolve(captureMapView(map)))
        map.triggerRepaint()
      }),
    setWaterTime: (hours) => {
      waterTimeRef.current = hours
      if (mapRef.current) setWaterTime(mapRef.current, hours)
    },
    setPlayerTime: (frame) => {
      playerTimeRef.current = frame
      if (!mapRef.current) return
      setPlayerTime(mapRef.current, frame)
      syncFlags(mapRef.current)
    },
  }))

  // Both read only refs, so they stay the same function for the map's whole life.
  const syncFlags = useCallback((map: mapboxgl.Map) => {
    const { scene, grow } = drawnRef.current
    flagsRef.current?.sync(pillarFlags(scene), grow, pillarFlagsHidden(map, scene, latestRef.current.hidden))
    flagsRef.current?.lift(pillarFlagHeights(map, scene, grow))
  }, [])

  const paint = useCallback(
    (map: mapboxgl.Map) => {
      const drawn = drawnRef.current
      const { hidden: off, focus: focused } = latestRef.current
      drawEstateScene(map, PREFIX, drawn.scene, drawn.grow, off)
      labelsRef.current?.sync(sceneLabels(drawn.scene), drawn.grow, off, focused?.id ?? null)
      syncFlags(map)
    },
    [syncFlags],
  )

  const growIn = (map: mapboxgl.Map) => {
    const reduce = reducedMotion()
    window.cancelAnimationFrame(tweenRef.current)
    const begin = performance.now()
    const grow = (now: number) => {
      const t = reduce || instantRef.current ? 1 : Math.min(1, (now - begin) / GROW_MS)
      drawnRef.current = { scene: latestRef.current.scene, grow: easeOut(t) }
      paint(map)
      if (t < 1) tweenRef.current = window.requestAnimationFrame(grow)
    }
    tweenRef.current = window.requestAnimationFrame(grow)
  }

  useEffect(() => {
    const el = elRef.current
    if (!el || mapRef.current || !MAPBOX_TOKEN) return
    mapboxgl.accessToken = MAPBOX_TOKEN
    const start = latestRef.current
    const map = new mapboxgl.Map({
      container: el,
      transformRequest: basemapRequest,
      style: mapboxStyle(styleRef.current),
      ...cameraOptions(start.camera, start.flat),
      maxPitch: start.flat ? 0 : MAX_PITCH,
      interactive,
      antialias: true,
      attributionControl: false,
    })
    if (import.meta.env.DEV) registerDemoMap(map)
    map.setPadding(start.padding)
    mapRef.current = map
    setWaterTime(map, waterTimeRef.current)
    setPlayerTime(map, playerTimeRef.current)
    const observer = new ResizeObserver(() => map.resize())
    observer.observe(el)
    const labels = new TowerLabels(map, PREFIX, onClickRef.current ? (id) => onClickRef.current?.(id) : undefined)
    labelsRef.current = labels
    const flags = new TowerLabels(map, `${PREFIX}-flags`)
    flagsRef.current = flags

    // A new basemap drops the layers and the towers' states; put them back over it.
    map.on('style.load', () => {
      styleLoadedRef.current = true
      forgetTowers(map)
      mountEstateLayers(map, PREFIX, latestRef.current.scene.towers, mapboxStyle(styleRef.current) === ESTATE_MAP_STYLE)
      detachOptions.current = applyBasemapOptions(map, styleRef.current, CONTRAST_LAYERS)
      labels.mount()
      flags.mount()
      if (readyRef.current) paint(map)
    })

    map.on('load', () => {
      readyRef.current = true
      const latest = latestRef.current
      if (latest.camera !== start.camera && !latest.focus) {
        const options = { ...cameraOptions(latest.camera, latest.flat), padding: latest.padding }
        if (reducedMotion()) map.jumpTo(options)
        else map.flyTo({ ...options, duration: FLY_MS, curve: 1.5, essential: true })
      }
      onReadyRef.current?.('loaded')
      const announce = () => {
        if (!map.areTilesLoaded()) return
        map.off('render', announce)
        onReadyRef.current?.('painted')
      }
      map.on('render', announce)
      growIn(map)
    })
    map.on('idle', () => resolveTowers(map, drawnRef.current.scene.towers))

    const tip = document.createElement('div')
    tip.className = 'estate-tip'
    tip.hidden = true
    map.getContainer().appendChild(tip)
    let tipKey: string | null = null
    const hideTip = () => {
      tip.hidden = true
      tipKey = null
      map.getCanvas().style.cursor = ''
    }
    const shownTowers = () =>
      drawnRef.current.grow < 0.5 ? [] : drawnRef.current.scene.towers.filter((tower) => !latestRef.current.hidden.has(tower.group))
    const camera = new CameraFeedPin(map, MAPBOX_TOKEN)
    const onMove = (event: mapboxgl.MapMouseEvent) => {
      const tower = towerAt(map, event.point, shownTowers(), PREFIX)
      const overlay = tower || drawnRef.current.grow < 0.5 ? null : overlayTipAt(map, event.point, PREFIX)
      const hit = tower ? { key: tower.id, tip: tower.tip } : overlay
      if (!hit) return hideTip()
      /* A camera whose feed is open has its card already; a second tooltip over it would only repeat it. */
      if (hit.key === camera.openKey || hit.key === pinKeyRef.current) {
        hideTip()
        map.getCanvas().style.cursor = 'pointer'
        return
      }
      if (hit.key !== tipKey) {
        tip.innerHTML = estateTipHtml(hit.tip)
        tipKey = hit.key
      }
      tip.hidden = false
      tip.style.left = `${event.point.x}px`
      tip.style.top = `${event.point.y}px`
      map.getCanvas().style.cursor = (tower && onClickRef.current) || hasFeed(hit.tip) || hit.tip.actions ? 'pointer' : 'default'
    }
    const onClick = (event: mapboxgl.MapMouseEvent) => {
      const tower = towerAt(map, event.point, shownTowers(), PREFIX)
      if (tower) return onClickRef.current?.(tower.id)
      const overlay = drawnRef.current.grow < 0.5 ? null : overlayTipAt(map, event.point, PREFIX)
      if (overlay && hasFeed(overlay.tip)) {
        hideTip()
        setPin(null)
        camera.open(overlay.key, overlay.tip, overlay.at ?? [event.lngLat.lng, event.lngLat.lat])
        return
      }
      camera.close()
      if (overlay?.tip.actions) {
        hideTip()
        setPin({ key: overlay.key, tip: overlay.tip, at: overlay.at ?? [event.lngLat.lng, event.lngLat.lat] })
        return
      }
      setPin(null)
    }
    map.on('mousemove', onMove)
    map.on('mouseout', hideTip)
    map.on('movestart', hideTip)
    map.on('click', onClick)

    return () => {
      window.cancelAnimationFrame(tweenRef.current)
      observer.disconnect()
      tip.remove()
      camera.dispose()
      labels.clear()
      flags.clear()
      detachOptions.current?.()
      map.remove()
      mapRef.current = null
      styleLoadedRef.current = false
      readyRef.current = false
    }
    // The map mounts once; later props are read from latestRef.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  /* Linked maps share one camera: a move here is replayed on the others, and a joining map adopts theirs. */
  useEffect(() => {
    const map = mapRef.current
    if (!map || !cameraLink) return
    let following = false
    const read = (): StoryCamera => {
      const center = map.getCenter()
      return { center: [center.lng, center.lat], zoom: map.getZoom(), bearing: map.getBearing(), pitch: map.getPitch() }
    }
    const follow = (shared: StoryCamera) => {
      following = true
      map.jumpTo(shared)
      following = false
    }
    const onMove = () => {
      if (!following) cameraLink.publish(follow, read())
    }
    const shared = cameraLink.join(follow)
    if (shared) follow(shared)
    else cameraLink.publish(follow, read())
    map.on('move', onMove)
    return () => {
      map.off('move', onMove)
      cameraLink.leave(follow)
    }
  }, [cameraLink])

  /*
   * New padding applies at once, ahead of the page's flight below: a linked map's jumps stop that flight
   * before it could ease the padding in.
   */
  useEffect(() => {
    mapRef.current?.setPadding(padding)
  }, [padding])

  /* A new page: fly to its camera, fade the old heat out and the new one in. */
  useEffect(() => {
    const previous = latestRef.current
    latestRef.current = { ...latestRef.current, camera, scene, hidden, padding }
    const map = mapRef.current
    if (!map || !readyRef.current) return
    const moved = previous.camera !== camera
    const swapped = drawnRef.current.scene !== scene
    if (swapped) setPin(null)
    if (!moved && !swapped) {
      paint(map)
      return
    }
    const reduce = reducedMotion()
    if (moved && !latestRef.current.focus) {
      const options = { ...cameraOptions(camera, latestRef.current.flat), padding }
      if (reduce) map.jumpTo(options)
      else map.flyTo({ ...options, duration: FLY_MS, curve: 1.5, essential: true })
    }
    window.cancelAnimationFrame(tweenRef.current)
    const from = drawnRef.current
    const begin = performance.now()
    const growAt = moved ? FLY_MS * 0.45 : SHRINK_MS
    const tween = (now: number) => {
      const elapsed = reduce ? Number.POSITIVE_INFINITY : now - begin
      if (elapsed < SHRINK_MS && from.grow > 0 && swapped) {
        drawnRef.current = { ...from, grow: from.grow * (1 - easeOut(elapsed / SHRINK_MS)) }
      } else {
        const t = Math.max(0, Math.min(1, (elapsed - growAt) / GROW_MS))
        drawnRef.current = { scene, grow: swapped ? easeOut(t) : Math.max(from.grow, easeOut(t)) }
      }
      paint(map)
      if (drawnRef.current.scene !== scene || drawnRef.current.grow < 1) tweenRef.current = window.requestAnimationFrame(tween)
    }
    tweenRef.current = window.requestAnimationFrame(tween)
  }, [camera, scene, hidden, padding, paint])

  /* Frame the open tower beside its panel, or go back to the page's camera when it closes. */
  useEffect(() => {
    const previous = latestRef.current.focus
    latestRef.current = { ...latestRef.current, focus }
    const map = mapRef.current
    if (!map || !readyRef.current) return
    paint(map)
    if (previous?.id === focus?.id) return
    const duration = reducedMotion() ? 0 : ((focus ?? previous)?.duration ?? FOCUS_MS)
    const { camera: pageCamera, padding: pagePadding, flat: flatNow } = latestRef.current
    if (!focus) {
      map.easeTo({ ...cameraOptions(pageCamera, flatNow), padding: pagePadding, duration, easing: easeInOut, essential: true })
      return
    }
    const tower = drawnRef.current.scene.towers.find((item) => item.id === focus.id)
    if (!tower) return
    map.easeTo({
      center: tower.at,
      zoom: Math.max(map.getZoom(), focus.zoom ?? FOCUS_ZOOM),
      pitch: flatNow ? 0 : Math.max(focus.pitch ?? 58, pageCamera.pitch),
      bearing: map.getBearing(),
      padding: focus.padding,
      duration,
      easing: easeInOut,
      essential: true,
    })
  }, [focus, paint])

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

  const lumen = typeof basemapStyle !== 'string'
  useLumenAttribution(mapRef, lumen)

  useEffect(() => {
    const map = mapRef.current
    if (!map || styleRef.current === basemapStyle) return
    const sameStyle = mapboxStyle(styleRef.current) === mapboxStyle(basemapStyle)
    if (sameStyle && !styleLoadedRef.current) {
      styleRef.current = basemapStyle
      return
    }
    detachOptions.current?.(sameStyle)
    styleRef.current = basemapStyle
    if (sameStyle) {
      detachOptions.current = applyBasemapOptions(map, basemapStyle, CONTRAST_LAYERS)
      return
    }
    styleLoadedRef.current = false
    detachOptions.current = undefined
    replaceBasemap(map, basemapStyle)
  }, [basemapStyle])

  const zoom = (delta: number) => mapRef.current?.easeTo({ zoom: mapRef.current.getZoom() + delta, duration: 300 })

  return (
    <>
      <div ref={elRef} data-lumen={lumen || undefined} className={[styles.mapFill, className].filter(Boolean).join(' ')} data-tips={scene.tipStyle} />
      <PinnedTip map={mapRef.current} container={elRef.current} pin={pin} onClose={closePin} />
      {controls ? (
        <MapControls
          className={[styles.controls, controlsClassName].filter(Boolean).join(' ')}
          onZoomIn={() => zoom(1)}
          onZoomOut={() => zoom(-1)}
          onResetNorth={() => mapRef.current?.easeTo({ bearing: 0, pitch: 0, duration: 600 })}
        />
      ) : null}
    </>
  )
}
