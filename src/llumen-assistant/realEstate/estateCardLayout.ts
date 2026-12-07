import styles from '../story/StoryView.module.css'
import type { EstateCard } from './estateTypes'
import css from './EstateCards.module.css'

const isBlock = (card: EstateCard) => card.span === 'block'
const isCell = (card: EstateCard) => card.span === 'cell' || (card.kind === 'cell' && card.span === undefined)

/** Cells a card covers in a `columns`-wide sidebar: one cell, two, or the full row, one to three rows tall. */
export function cardFootprint(card: EstateCard, columns: number) {
  return (isCell(card) ? 1 : isBlock(card) ? 2 : columns) * (card.height ?? 1)
}

const TALL = { 1: '', 2: css.tall, 3: css.tall3 } as const

const HUG_KINDS = new Set<EstateCard['kind']>([
  'summary',
  'kpis',
  'progress',
  'hbars',
  'split',
  'table',
  'note',
  'specs',
  'intervention',
  'scenario',
])

/** Cards of text, tiles and rows take their content's height; charts keep whole 184px cells. */
export const hugsContent = (card: EstateCard) =>
  HUG_KINDS.has(card.kind) || (card.kind === 'cell' && !card.spark?.length)

/**
 * The Grid layout's cards in render order, those that hug their content and share an area's columns gathered
 * into one stack over the rows they span together, so each takes its own height from the top.
 */
export function gridStacks(cards: EstateCard[]) {
  const groups: { area?: string; cards: EstateCard[] }[] = []
  const byColumns = new Map<string, { rows: number[][]; group: (typeof groups)[number] }>()
  for (const card of cards) {
    if (!card.area || !hugsContent(card)) {
      groups.push({ area: card.area, cards: [card] })
      continue
    }
    const [r0, c0, r1 = '-1', c1 = '-1'] = card.area.split('/').map((part) => part.trim())
    const key = `${c0}/${c1}`
    const stack = byColumns.get(key)
    if (stack) {
      stack.group.cards.push(card)
      stack.rows.push([Number(r0), Number(r1)])
    } else {
      const group = { cards: [card] }
      groups.push(group)
      byColumns.set(key, { rows: [[Number(r0), Number(r1)]], group })
    }
  }
  for (const [key, { rows, group }] of byColumns) {
    const [c0, c1] = key.split('/')
    const start = Math.min(...rows.map(([r0]) => r0))
    const end = rows.some(([, r1]) => r1 < 0) ? -1 : Math.max(...rows.map(([, r1]) => r1))
    group.area = `${start} / ${c0} / ${end} / ${c1}`
  }
  return groups
}

/** The card's shell among the story card classes, and its place on the 184px grid. */
export function cardClass(card: EstateCard) {
  if (card.kind === 'section') return `${css.section} ${css.full}`
  const shell = card.kind === 'summary' ? styles.summaryCard : card.kind === 'cell' ? styles.kpiCellCard : styles.visualCard
  const place = isCell(card) ? css.cell : isBlock(card) ? css.block : css.full
  const hug = hugsContent(card)
  return [shell, css.card, place, hug ? css.hug : TALL[card.height ?? 1], card.kind === 'summary' ? css.summary : '']
    .filter(Boolean)
    .join(' ')
}
