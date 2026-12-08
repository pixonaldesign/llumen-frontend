/**
 * A place's tooltip pinned open over the map when a place that takes actions is clicked: its rows, then an
 * Actions button that opens the president's directives menu. Directives issued from it stay listed on the
 * place's tooltip while the map is open. It follows its place as the map moves, and closes on its own
 * button, on Escape or on a click elsewhere on the map.
 */
import { CaretDown, Check, X } from '@phosphor-icons/react'
import type { Map as MapboxMap } from 'mapbox-gl'
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import type { LngLat } from './estateGeo'
import { estateTipHtml, type EstateTip } from './estateMapLayers'
import { DirectiveMenu, type Directive } from './RadialDetailModal'

export type TipPin = { key: string; tip: EstateTip; at: LngLat }

export function PinnedTip({
  map,
  container,
  pin,
  onClose,
}: {
  map: MapboxMap | null
  container: HTMLElement | null
  pin: TipPin | null
  onClose: () => void
}) {
  const [sent, setSent] = useState<Record<string, Directive[]>>({})
  /* The pin whose menu is open, so a new pin opens with its menu closed. */
  const [menuFor, setMenuFor] = useState<string | null>(null)
  const [point, setPoint] = useState<{ x: number; y: number } | null>(null)
  const cardRef = useRef<HTMLDivElement>(null)
  const closeMenu = useCallback(() => setMenuFor(null), [])

  useLayoutEffect(() => {
    if (!map || !pin) return
    const place = () => setPoint(map.project(pin.at))
    place()
    map.on('move', place)
    return () => {
      map.off('move', place)
    }
  }, [map, pin])

  /* Escape closes the menu first (it takes the key in capture), then the tooltip. */
  useEffect(() => {
    if (!pin) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !event.defaultPrevented) onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [pin, onClose])

  /* The map under the card would otherwise read its clicks, drags and wheel. */
  useEffect(() => {
    const card = cardRef.current
    if (!card) return
    const stop = (event: Event) => event.stopPropagation()
    const types = ['mousedown', 'click', 'dblclick', 'wheel', 'touchstart'] as const
    for (const type of types) card.addEventListener(type, stop)
    return () => {
      for (const type of types) card.removeEventListener(type, stop)
    }
  })

  if (!map || !container || !pin || !point) return null
  const issued = sent[pin.key] ?? []
  const menuOpen = menuFor === pin.key
  return createPortal(
    <div
      ref={cardRef}
      className="estate-tip estate-tip-pinned"
      role="dialog"
      aria-label={pin.tip.title}
      style={{ left: point.x, top: point.y }}
    >
      <button type="button" className="estate-tip-close" aria-label="Close" onClick={onClose}>
        <X size={12} weight="bold" aria-hidden />
      </button>
      <div dangerouslySetInnerHTML={{ __html: estateTipHtml({ ...pin.tip, actions: undefined }) }} />
      {issued.length ? (
        <ul className="estate-tip-issued" aria-label="Directives issued">
          {issued.map((directive) => (
            <li key={directive.id}>
              <Check size={12} weight="bold" aria-hidden />
              {directive.done}
              <span>· just now</span>
            </li>
          ))}
        </ul>
      ) : null}
      <div className="estate-tip-actions">
        <button
          type="button"
          className="estate-tip-action"
          aria-haspopup="menu"
          aria-expanded={menuOpen}
          onClick={() => setMenuFor(menuOpen ? null : pin.key)}
        >
          Actions
          <CaretDown size={12} weight="bold" aria-hidden />
        </button>
        {menuOpen ? (
          <DirectiveMenu
            project={pin.tip.title}
            sent={issued.map((directive) => directive.id)}
            onClose={closeMenu}
            onPick={(directive) => {
              setSent((current) => {
                const list = current[pin.key] ?? []
                return list.some((entry) => entry.id === directive.id) ? current : { ...current, [pin.key]: [...list, directive] }
              })
              setMenuFor(null)
            }}
          />
        ) : null}
      </div>
    </div>,
    container,
  )
}
