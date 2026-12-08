import { useEffect, useState } from 'react'

const KEY = 'llumen-help-grid'

/** Dev builds only: the brand grid (same .wrap margins, --cols and --g as the layout). Toggle with G. */
export function GridOverlay() {
  const [on, setOn] = useState(() => {
    try {
      return localStorage.getItem(KEY) === '1'
    } catch {
      return false
    }
  })
  const [cols, setCols] = useState(12)

  useEffect(() => {
    try {
      localStorage.setItem(KEY, on ? '1' : '0')
    } catch {
      /* storage unavailable */
    }
  }, [on])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'g' && e.key !== 'G') return
      if (e.ctrlKey || e.metaKey || e.altKey) return
      if ((e.target as HTMLElement).closest('input,textarea,select,[contenteditable]')) return
      setOn((v) => !v)
    }
    const sync = () => {
      const root = document.querySelector('.hp')
      setCols(root ? Number(getComputedStyle(root).getPropertyValue('--cols')) || 12 : 12)
    }
    sync()
    window.addEventListener('keydown', onKey)
    window.addEventListener('resize', sync)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('resize', sync)
    }
  }, [])

  return (
    <>
      {on ? (
        <div className="gridov" aria-hidden="true">
          <div className="wrap">
            {Array.from({ length: cols }, (_, k) => (
              <i key={k} data-n={k + 1} />
            ))}
          </div>
        </div>
      ) : null}
      <button type="button" className="gridbtn" aria-pressed={on} onClick={() => setOn((v) => !v)}>
        Grid · {on ? 'on' : 'off'} <kbd>G</kbd>
      </button>
    </>
  )
}
