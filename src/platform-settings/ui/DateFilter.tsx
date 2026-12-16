import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react'
import { CalendarBlank, CaretDown, CaretLeft, CaretRight } from '@phosphor-icons/react'
import { ANY_DAY, addDays, addMonths, formatDay, formatFullDay, formatMonth, formatRange, isoDay, monthStart, monthWeeks, pressDay, presets, weekStart, type DateRange } from '../data/calendar'
import { Popover } from './Popover'
import { Button, IconButton, TextField } from './controls'
import { SubField } from './layout'
import controls from './controls.module.css'
import styles from './calendar.module.css'

const FIRST_DAY = '2000-01-01'
const LAST_DAY = '2099-12-31'
const WEEKDAYS = [['Mo', 'Monday'], ['Tu', 'Tuesday'], ['We', 'Wednesday'], ['Th', 'Thursday'], ['Fr', 'Friday'], ['Sa', 'Saturday'], ['Su', 'Sunday']]

/** A range of days from a calendar. `inline` is the filter bar's drop-down; without it, a form field. */
export function DateFilter({ label = 'Date', inline, value, onChange }: { label?: string; inline?: boolean; value: DateRange; onChange: (value: DateRange) => void }) {
  const [open, setOpen] = useState(false)
  const anchor = useRef<HTMLButtonElement>(null)
  const set = Boolean(value.from || value.to)
  return (
    <>
      <button
        ref={anchor}
        type="button"
        className={controls.select}
        data-inline={inline || undefined}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={`${label}: ${formatRange(value)}`}
        onClick={() => setOpen((prev) => !prev)}
      >
        {inline ? null : <CalendarBlank size={20} aria-hidden />}
        <span className={controls.selectLabel}>
          {inline && set ? <span className={controls.selectKey}>{label}: </span> : null}
          {set || !inline ? formatRange(value) : label}
        </span>
        <CaretDown size={16} aria-hidden />
      </button>
      {open ? (
        <Popover anchor={anchor} role="dialog" label={label} onClose={() => setOpen(false)}>
          <Calendar
            value={value}
            clearable={inline}
            onCancel={() => setOpen(false)}
            onApply={(next) => {
              setOpen(false)
              onChange(next)
            }}
          />
        </Popover>
      ) : null}
    </>
  )
}

/** One end of the range, typed. A half-typed date stays in the field until it is a real one. */
function EndField({ label, value, onChange }: { label: string; value: string; onChange: (day: string) => void }) {
  const [typed, setTyped] = useState<string | null>(null)
  return (
    <SubField label={label}>
      <TextField
        type="date"
        aria-label={label}
        min={FIRST_DAY}
        max={LAST_DAY}
        value={typed ?? value}
        onChange={(next) => {
          setTyped(next)
          // Years are typed a digit at a time: 0002, 0020, 0202, 2026.
          if (next >= FIRST_DAY && next <= LAST_DAY) onChange(next)
        }}
        onBlur={() => setTyped(null)}
      />
    </SubField>
  )
}

function Calendar({ value, clearable, onCancel, onApply }: { value: DateRange; clearable?: boolean; onCancel: () => void; onApply: (value: DateRange) => void }) {
  const [today] = useState(() => isoDay(Date.now()))
  const [range, setRange] = useState(value)
  const [hovered, setHovered] = useState('')
  /** The day the arrow keys are on, always inside a month that shows. */
  const [cursor, setCursor] = useState(value.to || value.from || today)
  /** One month where two don't fit. The calendar closes when the window is resized, so this holds while it is open. */
  const [count] = useState(() => (window.matchMedia('(max-width: 900px)').matches ? 1 : 2))
  const [month, setMonth] = useState(() => addMonths(monthStart(value.to || value.from || today), 1 - count))
  const grids = useRef<HTMLDivElement>(null)
  const moved = useRef(false)
  const id = useId()

  useEffect(() => {
    if (!moved.current) return
    moved.current = false
    grids.current?.querySelector<HTMLElement>('[data-day][tabindex="0"]')?.focus()
  }, [cursor])

  /** Turns the months so that `day` shows, and no further than it must. */
  const reveal = (day: string) => {
    const wanted = monthStart(day)
    if (wanted < month) setMonth(wanted)
    else if (wanted > addMonths(month, count - 1)) setMonth(addMonths(wanted, 1 - count))
  }
  const pick = (next: DateRange, day: string) => {
    setRange(next)
    setHovered('')
    setCursor(day)
    reveal(day)
  }
  const turn = (step: number) => {
    const next = addMonths(month, step)
    setMonth(next)
    if (monthStart(cursor) < next || monthStart(cursor) > addMonths(next, count - 1)) setCursor(addMonths(cursor, step))
  }
  const onKeyDown = (event: KeyboardEvent) => {
    const to: Record<string, () => string> = {
      ArrowLeft: () => addDays(cursor, -1),
      ArrowRight: () => addDays(cursor, 1),
      ArrowUp: () => addDays(cursor, -7),
      ArrowDown: () => addDays(cursor, 7),
      Home: () => weekStart(cursor),
      End: () => addDays(weekStart(cursor), 6),
      PageUp: () => addMonths(cursor, -1),
      PageDown: () => addMonths(cursor, 1),
    }
    const next = to[event.key]?.()
    if (!next) return
    event.preventDefault()
    moved.current = true
    setCursor(next)
    reveal(next)
  }

  /** Until the second press, the range runs to the day under the pointer. */
  const shown = range.from && !range.to && hovered ? pressDay(range, hovered) : range
  const end = shown.to || (range.from && !range.to ? shown.from : '')
  const chosen = presets(today).find(([, item]) => item.from === range.from && item.to === range.to)?.[0]

  return (
    <div className={styles.calendar}>
      <div className={styles.body}>
        <div className={styles.presets} role="group" aria-label="Ready-made ranges">
          {presets(today).map(([name, item]) => (
            <button
              key={name}
              type="button"
              aria-pressed={name === chosen}
              onClick={() => pick(item, item.to)}
            >
              {name}
            </button>
          ))}
        </div>
        <div className={styles.range}>
          <div className={styles.ends}>
            <EndField label="Start date" value={range.from} onChange={(from) => pick({ from, to: range.to && range.to < from ? from : range.to }, from)} />
            <EndField label="End date" value={range.to} onChange={(to) => pick({ from: !range.from || range.from > to ? to : range.from, to }, to)} />
          </div>
          <div ref={grids} className={styles.months} onKeyDown={onKeyDown} onPointerLeave={() => setHovered('')}>
            {Array.from({ length: count }, (_, index) => addMonths(month, index)).map((shownMonth, index) => (
              <div key={index} className={styles.month}>
                <div className={styles.monthHead}>
                  <IconButton label="Earlier month" data-hidden={index > 0 || undefined} onClick={() => turn(-1)}>
                    <CaretLeft size={16} aria-hidden />
                  </IconButton>
                  <strong id={`${id}-${index}`} aria-live="polite">
                    {formatMonth(shownMonth)}
                  </strong>
                  <IconButton label="Later month" data-hidden={index < count - 1 || undefined} onClick={() => turn(1)}>
                    <CaretRight size={16} aria-hidden />
                  </IconButton>
                </div>
                <table role="grid" aria-labelledby={`${id}-${index}`}>
                  <thead>
                    <tr>
                      {WEEKDAYS.map(([short, long]) => (
                        <th key={short} scope="col" abbr={long}>
                          {short}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {monthWeeks(shownMonth).map((week) => (
                      <tr key={week[0]}>
                        {week.map((day) => {
                          // A neighbouring month's days are drawn faint; the month they belong to is where they are chosen.
                          if (monthStart(day) !== shownMonth) {
                            return (
                              <td key={day} data-outside>
                                <span aria-hidden>{Number(day.slice(8))}</span>
                              </td>
                            )
                          }
                          const ends = day === shown.from || day === end
                          const within = Boolean(shown.from && end) && day >= shown.from && day <= end
                          return (
                            <td key={day} data-within={(within && shown.from !== end) || undefined}>
                              <button
                                type="button"
                                data-day
                                data-today={day === today || undefined}
                                tabIndex={day === cursor ? 0 : -1}
                                aria-label={`${formatFullDay(day)}${day === today ? ', today' : ''}`}
                                aria-pressed={ends}
                                onPointerEnter={() => setHovered(day)}
                                onFocus={() => setHovered(day)}
                                onClick={() => {
                                  setRange(pressDay(range, day))
                                  setCursor(day)
                                }}
                              >
                                {Number(day.slice(8))}
                              </button>
                            </td>
                          )
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className={styles.foot}>
        <p aria-live="polite">
          Selected Range
          <strong>{range.from && !range.to ? `${formatDay(range.from)} – …` : formatRange(range)}</strong>
        </p>
        {clearable && (range.from || range.to) ? (
          <Button variant="flat" onClick={() => onApply(ANY_DAY)}>
            Any date
          </Button>
        ) : null}
        <Button onClick={onCancel}>Cancel</Button>
        <Button variant="solid" disabled={!range.from} onClick={() => onApply({ from: range.from, to: range.to || range.from })}>
          Apply
        </Button>
      </div>
    </div>
  )
}
