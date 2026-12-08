import { useState } from 'react'
import type { Mark } from './render'
import { assetHref } from './routes'

/** Marks come as `{ b | x,y, t }`, or as the older `[x, y, text]` point. */
export function toMark(m: Mark | [number, number, string]): Mark {
  return Array.isArray(m) ? { x: m[0], y: m[1], t: m[2] } : m
}

export const imgSrc = (img: string) => assetHref(`img/${img}`)

/** Where a mark's number sits: a box's top-left corner, or the point itself. */
export function anchor(m: Mark) {
  return m.b ? { x: m.b[0], y: m.b[1] } : { x: m.x ?? 0, y: m.y ?? 0 }
}

export function useActiveMark() {
  const [state, setState] = useState<{ k: number | null; from: 'img' | 'leg' | null }>({ k: null, from: null })
  return {
    active: state.k,
    from: state.from,
    set: (k: number | null, from: 'img' | 'leg' = 'img') => setState({ k, from: k === null ? null : from }),
  }
}

