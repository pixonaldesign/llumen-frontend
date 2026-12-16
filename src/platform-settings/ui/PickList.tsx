import { useState, type ReactNode } from 'react'
import { useRevealScrollbarOnScroll } from '../../llumen-assistant/useRevealScrollbarOnScroll'
import { CheckList, Checkbox, SearchField } from './controls'
import { Note, SubField } from './layout'
import styles from './layout.module.css'

/** A searchable list to tick any number of things from. `end` sits beside the search. */
export function PickList({
  label,
  placeholder,
  items,
  picked,
  onChange,
  end,
}: {
  label: string
  placeholder: string
  items: readonly { id: string; label: string; detail?: string }[]
  picked: readonly string[]
  onChange: (ids: string[]) => void
  end?: ReactNode
}) {
  const [query, setQuery] = useState('')
  const scrollRef = useRevealScrollbarOnScroll()
  const needle = query.trim().toLowerCase()
  const shown = items.filter((item) => `${item.label} ${item.detail ?? ''}`.toLowerCase().includes(needle))
  return (
    <SubField label={label} help={`${picked.length} of ${items.length} selected`}>
      <div className={styles.pickHead}>
        <SearchField value={query} onChange={setQuery} placeholder={placeholder} />
        {end}
      </div>
      <div ref={scrollRef} className={styles.pickList}>
        <CheckList>
          {shown.length === 0 ? <Note>Nothing matches.</Note> : null}
          {shown.map((item) => (
            <Checkbox key={item.id} help={item.detail} checked={picked.includes(item.id)} onChange={(on) => onChange(on ? [...picked, item.id] : picked.filter((id) => id !== item.id))}>
              {item.label}
            </Checkbox>
          ))}
        </CheckList>
      </div>
    </SubField>
  )
}
