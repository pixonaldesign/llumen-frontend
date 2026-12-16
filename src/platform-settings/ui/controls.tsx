import { useId, useMemo, useRef, useState, type ButtonHTMLAttributes, type CSSProperties, type InputHTMLAttributes, type ReactNode } from 'react'
import { CaretDown, Check, CircleNotch, CopySimple, MagnifyingGlass, X } from '@phosphor-icons/react'
import { MenuItem, Popover } from './Popover'
import { chipFor, type Tone } from './chips'
import styles from './controls.module.css'

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  icon?: ReactNode
  variant?: 'outline' | 'solid' | 'neutral' | 'danger' | 'flat'
  size?: 'md' | 'sm'
  /** Work in progress: a spinner takes the icon's place and presses do nothing. */
  busy?: boolean
}

export function Button({ icon, variant = 'outline', size = 'md', busy = false, disabled, children, ...rest }: ButtonProps) {
  return (
    <button type="button" {...rest} className={styles.button} data-variant={variant} data-size={size} disabled={disabled || busy}>
      {busy ? <CircleNotch className={styles.spin} size={size === 'sm' ? 16 : 20} aria-hidden /> : icon}
      {children}
    </button>
  )
}

type IconButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & { label: string; size?: 'sm' | 'md'; outline?: boolean }

export function IconButton({ label, size = 'sm', outline, children, ...rest }: IconButtonProps) {
  return (
    <button
      type="button"
      title={label}
      {...rest}
      className={styles.iconButton}
      aria-label={label}
      data-size={size}
      data-outline={outline || undefined}
    >
      {children}
    </button>
  )
}

type FieldProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'onChange' | 'value'> & {
  value: string
  onChange?: (value: string) => void
  invalid?: boolean
  lead?: ReactNode
  tail?: ReactNode
}

export function TextField({ value, onChange, invalid, lead, tail, ...rest }: FieldProps) {
  return (
    <span className={styles.field} data-invalid={invalid || undefined} data-disabled={rest.disabled || undefined}>
      {lead}
      <input
        type="text"
        autoComplete="off"
        {...rest}
        value={value}
        aria-invalid={invalid || undefined}
        onChange={(event) => onChange?.(event.target.value)}
      />
      {tail}
    </span>
  )
}

/** A number typed freely and committed, within its range, when the field is left. */
export function NumberField({
  value,
  onChange,
  min,
  max,
  step = 1,
  unit,
  ...rest
}: Omit<FieldProps, 'value' | 'onChange' | 'tail'> & {
  value: number
  onChange: (value: number) => void
  min?: number
  max?: number
  unit?: string
}) {
  const [typed, setTyped] = useState<string | null>(null)
  const limit = (next: number) => Math.min(max ?? Infinity, Math.max(min ?? -Infinity, next))
  return (
    <TextField
      {...rest}
      type="number"
      inputMode="decimal"
      min={min}
      max={max}
      step={step}
      value={typed ?? String(value)}
      onChange={(next) => {
        setTyped(next)
        const parsed = Number(next)
        // Passed on while typing only when it is already valid, so Save reacts but "1" on the way to "100" isn't clamped.
        if (next.trim() !== '' && Number.isFinite(parsed) && limit(parsed) === parsed) onChange(parsed)
      }}
      onBlur={() => {
        const parsed = Number(typed)
        if (typed !== null && typed.trim() !== '' && Number.isFinite(parsed)) onChange(limit(parsed))
        setTyped(null)
      }}
      tail={unit ? <span className={styles.unit}>{unit}</span> : undefined}
    />
  )
}

/** A stored secret is never shown: the empty field says one is kept, and typing replaces it. */
export function SecretField({ stored, ...rest }: FieldProps & { stored?: boolean }) {
  return (
    <TextField
      type="password"
      autoComplete="new-password"
      placeholder={stored ? 'Secret stored. Leave blank to keep it' : undefined}
      {...rest}
    />
  )
}

export function CopyField({ value, label }: { value: string; label: string }) {
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1600)
    } catch {
      // Clipboard access refused: the text can still be selected in the field.
    }
  }
  return (
    <TextField
      value={value}
      readOnly
      aria-label={label}
      tail={
        <IconButton label={copied ? 'Copied' : `Copy ${label}`} onClick={() => void copy()}>
          {copied ? <Check size={16} aria-hidden /> : <CopySimple size={16} aria-hidden />}
        </IconButton>
      }
    />
  )
}

export function SearchField({ value, onChange, placeholder }: { value: string; onChange: (value: string) => void; placeholder: string }) {
  return (
    <TextField
      type="search"
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      aria-label={placeholder.replace(/(\.\.\.|…)$/, '')}
      lead={<MagnifyingGlass size={16} aria-hidden />}
      tail={
        value ? (
          <IconButton label="Clear search" onClick={() => onChange('')}>
            <X size={14} aria-hidden />
          </IconButton>
        ) : undefined
      }
    />
  )
}

export type Option<T extends string = string> = { value: T; label: string; detail?: string; disabled?: boolean }

const asOption = <T extends string>(option: T | Option<T>): Option<T> =>
  typeof option === 'string' ? { value: option, label: option } : option

/** A single choice from a menu: the Figma drop-down. `inline` sizes it to its text, as in a filter bar. */
export function Select<T extends string>({
  label,
  options,
  value,
  onChange,
  placeholder = 'Select',
  icon,
  inline,
  align = 'start',
  disabled,
}: {
  label: string
  options: readonly (T | Option<T>)[]
  value: T | ''
  onChange: (value: T) => void
  placeholder?: string
  icon?: ReactNode
  inline?: boolean
  align?: 'start' | 'end'
  disabled?: boolean
}) {
  const [open, setOpen] = useState(false)
  const anchor = useRef<HTMLButtonElement>(null)
  const list = options.map(asOption)
  const chosen = list.find((option) => option.value === value)
  return (
    <>
      <button
        ref={anchor}
        type="button"
        className={styles.select}
        data-inline={inline || undefined}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`${label}: ${chosen?.label ?? placeholder}`}
        disabled={disabled}
        onClick={() => setOpen(!open)}
        onKeyDown={(event) => {
          if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return
          event.preventDefault()
          setOpen(true)
        }}
      >
        {icon}
        <span className={styles.selectLabel} data-placeholder={chosen ? undefined : true}>
          {chosen?.label ?? placeholder}
        </span>
        <CaretDown size={16} aria-hidden />
      </button>
      {open ? (
        <Popover anchor={anchor} onClose={() => setOpen(false)} role="listbox" label={label} align={align} matchWidth={!inline}>
          {list.map((option) => (
            <MenuItem
              key={option.value}
              role="option"
              selected={option.value === value}
              disabled={option.disabled}
              detail={option.detail}
              onPick={() => {
                onChange(option.value)
                setOpen(false)
              }}
            >
              {option.label}
            </MenuItem>
          ))}
        </Popover>
      ) : null}
    </>
  )
}

/** A filter that takes any number of values: none picked means all. The menu stays open while ticking. */
export function MultiSelect({
  label,
  options,
  value,
  onChange,
  inline,
}: {
  label: string
  options: readonly string[]
  value: readonly string[]
  onChange: (value: string[]) => void
  inline?: boolean
}) {
  const [open, setOpen] = useState(false)
  const anchor = useRef<HTMLButtonElement>(null)
  const picked = options.filter((option) => value.includes(option))
  return (
    <>
      <button
        ref={anchor}
        type="button"
        className={styles.select}
        data-inline={inline || undefined}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        <span className={styles.selectLabel}>
          {picked.length ? (
            <>
              <span className={styles.selectKey}>{label}: </span>
              {picked.slice(0, 2).join(', ')}
            </>
          ) : (
            label
          )}
        </span>
        {picked.length > 2 ? <span className={styles.count}>+{picked.length - 2}</span> : null}
        <CaretDown size={16} aria-hidden />
      </button>
      {open ? (
        <Popover anchor={anchor} onClose={() => setOpen(false)} role="listbox" label={label} multiple matchWidth={!inline}>
          {options.map((option) => {
            const checked = value.includes(option)
            return (
              <MenuItem
                key={option}
                role="option"
                selected={checked}
                checkbox
                onPick={() => onChange(checked ? picked.filter((pick) => pick !== option) : [...picked, option])}
              >
                {option}
              </MenuItem>
            )
          })}
        </Popover>
      ) : null}
    </>
  )
}

export function Toggle({
  checked,
  onChange,
  label,
  disabled,
  title,
}: {
  checked: boolean
  onChange: (checked: boolean) => void
  label: string
  disabled?: boolean
  title?: string
}) {
  return (
    <button
      type="button"
      role="switch"
      className={styles.toggle}
      aria-checked={checked}
      aria-label={label}
      title={title}
      disabled={disabled}
      onClick={() => onChange(!checked)}
    />
  )
}

export function Checkbox({
  checked,
  onChange,
  children,
  label,
  help,
  disabled,
  mixed,
}: {
  checked: boolean
  onChange: (checked: boolean) => void
  children?: ReactNode
  /** For a checkbox with no text beside it. */
  label?: string
  help?: ReactNode
  disabled?: boolean
  mixed?: boolean
}) {
  return (
    <label className={styles.choice} data-disabled={disabled || undefined}>
      <input
        type="checkbox"
        checked={checked}
        disabled={disabled}
        aria-label={label}
        ref={(node) => {
          if (node) node.indeterminate = Boolean(mixed)
        }}
        onChange={(event) => onChange(event.target.checked)}
      />
      {children ? (
        <span className={styles.choiceText}>
          {children}
          {help ? <small>{help}</small> : null}
        </span>
      ) : null}
    </label>
  )
}

export function RadioGroup<T extends string>({
  label,
  options,
  value,
  onChange,
  inline,
}: {
  label: string
  options: readonly (T | Option<T>)[]
  value: T
  onChange: (value: T) => void
  inline?: boolean
}) {
  const name = useId()
  return (
    <div className={styles.choices} role="radiogroup" aria-label={label} data-inline={inline || undefined}>
      {options.map(asOption).map((option) => (
        <label key={option.value} className={styles.choice} data-disabled={option.disabled || undefined}>
          <input
            type="radio"
            name={name}
            checked={option.value === value}
            disabled={option.disabled}
            onChange={() => onChange(option.value)}
          />
          <span className={styles.choiceText}>
            {option.label}
            {option.detail ? <small>{option.detail}</small> : null}
          </span>
        </label>
      ))}
    </div>
  )
}

export function CheckList({ children, inline }: { children: ReactNode; inline?: boolean }) {
  return (
    <div className={styles.choices} data-inline={inline || undefined}>
      {children}
    </div>
  )
}

export function Slider({
  label,
  value,
  onChange,
  min,
  max,
  step = 1,
  disabled,
}: {
  label: string
  value: number
  onChange: (value: number) => void
  min: number
  max: number
  step?: number
  disabled?: boolean
}) {
  return (
    <div className={styles.sliderRow}>
      <div className={styles.slider} style={{ '--slider-at': (value - min) / (max - min) } as CSSProperties}>
        <span className={styles.sliderFill} aria-hidden />
        <input
          type="range"
          aria-label={label}
          min={min}
          max={max}
          step={step}
          value={value}
          disabled={disabled}
          onChange={(event) => onChange(Number(event.target.value))}
        />
      </div>
      <div className={styles.sliderValue}>
        <NumberField aria-label={`${label}, value`} value={value} onChange={onChange} min={min} max={max} step={step} disabled={disabled} />
      </div>
    </div>
  )
}

const HEX = /^#[0-9a-f]{6}$/i

export function ColorField({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
  const [typed, setTyped] = useState<string | null>(null)
  const shown = typed ?? value
  return (
    <div className={styles.inline}>
      <span className={styles.swatch}>
        <input type="color" aria-label={`${label}, picker`} value={value} onChange={(event) => onChange(event.target.value)} />
      </span>
      <TextField
        aria-label={`${label}, hex value`}
        value={shown}
        maxLength={7}
        invalid={!HEX.test(shown)}
        onChange={(next) => {
          setTyped(next)
          if (HEX.test(next)) onChange(next.toLowerCase())
        }}
        onBlur={() => setTyped(null)}
      />
    </div>
  )
}

/** Whole days, both ends included. */
export type DateRange = { from: string; to: string }

export function DateRangeField({ value, onChange }: { value: DateRange; onChange: (value: DateRange) => void }) {
  return (
    <div className={styles.dateRange} role="group" aria-label="Date range">
      <TextField type="date" aria-label="From" value={value.from} max={value.to || undefined} onChange={(from) => onChange({ ...value, from })} />
      to
      <TextField type="date" aria-label="To" value={value.to} min={value.from || undefined} onChange={(to) => onChange({ ...value, to })} />
    </div>
  )
}

export type Tab<T extends string = string> = { value: T; label: string; count?: number; icon?: ReactNode }

/** Switches what a page shows in place. With `icon`, the label is read out rather than drawn. */
export function Tabs<T extends string>({
  label,
  tabs,
  value,
  onChange,
}: {
  label: string
  tabs: readonly Tab<T>[]
  value: T
  onChange: (value: T) => void
}) {
  const ref = useRef<HTMLDivElement>(null)
  const move = (step: number) => {
    const next = (tabs.findIndex((tab) => tab.value === value) + step + tabs.length) % tabs.length
    onChange(tabs[next].value)
    ref.current?.querySelectorAll<HTMLElement>('[role=radio]')[next]?.focus()
  }
  return (
    <div
      ref={ref}
      className={styles.tabs}
      role="radiogroup"
      aria-label={label}
      onKeyDown={(event) => {
        const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key]
        if (!step) return
        event.preventDefault()
        move(step)
      }}
    >
      {tabs.map((tab) => (
        <button
          key={tab.value}
          type="button"
          role="radio"
          className={styles.tab}
          aria-checked={tab.value === value}
          aria-label={tab.icon ? tab.label : undefined}
          title={tab.icon ? tab.label : undefined}
          data-icon={tab.icon ? true : undefined}
          tabIndex={tab.value === value ? 0 : -1}
          onClick={() => onChange(tab.value)}
        >
          {tab.icon ?? tab.label}
          {tab.count === undefined ? null : <span className={styles.tabCount}>{tab.count}</span>}
        </button>
      ))}
    </div>
  )
}

/** A status or a tag. Known statuses bring their own tone and icon. */
export function Chip({ children, tone, icon }: { children: string; tone?: Tone; icon?: ReactNode }) {
  const known = useMemo(() => chipFor(children), [children])
  return (
    <span className={styles.chip} data-tone={tone ?? known.tone}>
      {icon === undefined ? known.icon : icon}
      {children}
    </span>
  )
}

export function Chips({ items, tone }: { items: readonly string[]; tone?: Tone }) {
  return (
    <span className={styles.chips}>
      {items.map((item) => (
        <Chip key={item} tone={tone} icon={null}>
          {item}
        </Chip>
      ))}
    </span>
  )
}
