import { useEffect, useId, useLayoutEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { Check, Info, WarningCircle, X } from '@phosphor-icons/react'
import { useRevealScrollbarOnScroll } from '../../llumen-assistant/useRevealScrollbarOnScroll'
import { Button, IconButton } from './controls'
import { SubField } from './layout'
import { TextField } from './controls'
import styles from './overlays.module.css'

const FOCUSABLE = 'button:not(:disabled), input:not(:disabled), textarea:not(:disabled), select:not(:disabled), a[href], [tabindex="0"]'

/**
 * A dialog over the page. Focus starts in the first field, stays inside, and goes back where it was on close.
 * Escape and the close button both cancel. Given `onSubmit`, Enter in a field submits it.
 */
export function Dialog({
  title,
  description,
  width = 600,
  onClose,
  onSubmit,
  footer,
  footerStart,
  alert,
  children,
}: {
  title: string
  description?: ReactNode
  /** The icon of an alert: a short question with no header bar or close button. */
  alert?: ReactNode
  width?: number
  onClose: () => void
  onSubmit?: () => void
  footer?: ReactNode
  footerStart?: ReactNode
  children?: ReactNode
}) {
  const ref = useRef<HTMLFormElement>(null)
  const titleId = useId()
  const aboutId = useId()
  const scrollRef = useRevealScrollbarOnScroll()

  useLayoutEffect(() => {
    const before = document.activeElement as HTMLElement | null
    const dialog = ref.current
    const first = dialog?.querySelector<HTMLElement>(
      '[data-autofocus], [data-dialog-body] input:not(:disabled):not([type=file]):not([type=radio]):not([type=range]):not([readonly]), [data-dialog-body] textarea',
    )
    ;(first ?? dialog)?.focus({ preventScroll: true })
    return () => {
      if (before?.isConnected) before.focus({ preventScroll: true })
    }
  }, [])

  const submit = (event: FormEvent) => {
    event.preventDefault()
    event.stopPropagation()
    onSubmit?.()
  }

  return createPortal(
    <div className={styles.scrim} onClick={(event) => event.stopPropagation()}>
      <form
        ref={ref}
        className={styles.dialog}
        style={{ maxWidth: width }}
        role={alert ? 'alertdialog' : 'dialog'}
        data-alert={alert ? true : undefined}
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={description ? aboutId : undefined}
        tabIndex={-1}
        noValidate
        onSubmit={submit}
        onKeyDown={(event) => {
          event.stopPropagation()
          if (event.key === 'Escape') {
            event.preventDefault()
            onClose()
          }
          if (event.key !== 'Tab') return
          const items = [...(ref.current?.querySelectorAll<HTMLElement>(FOCUSABLE) ?? [])].filter((item) => item.offsetParent)
          const edge = event.shiftKey ? items[0] : items[items.length - 1]
          if (document.activeElement !== edge && document.activeElement !== ref.current) return
          event.preventDefault()
          ;(event.shiftKey ? items[items.length - 1] : items[0])?.focus()
        }}
      >
        {alert ? null : (
          <header className={styles.dialogHead}>
            <div className={styles.dialogTitles}>
              <h2 id={titleId}>{title}</h2>
              {description ? <p id={aboutId}>{description}</p> : null}
            </div>
            <IconButton label="Close" onClick={onClose}>
              <X size={16} aria-hidden />
            </IconButton>
          </header>
        )}
        {alert || children ? (
          <div className={styles.dialogBody} ref={scrollRef} data-dialog-body>
            <div className={styles.dialogContent}>
              {alert ? (
                <>
                  <span className={styles.alertIcon}>{alert}</span>
                  <div className={styles.alertText}>
                    <h2 id={titleId}>{title}</h2>
                    <p id={aboutId}>{description}</p>
                  </div>
                </>
              ) : null}
              {children}
            </div>
          </div>
        ) : null}
        {footer || footerStart ? (
          <footer className={styles.dialogFoot}>
            {footerStart ? <div className={styles.dialogFootStart}>{footerStart}</div> : null}
            {footer}
          </footer>
        ) : null}
      </form>
    </div>,
    document.body,
  )
}

/** A dialog with Cancel and one main action. */
export function FormDialog({
  action,
  ready = true,
  busy,
  onSubmit,
  ...rest
}: Omit<Parameters<typeof Dialog>[0], 'footer' | 'onSubmit'> & {
  action: string
  ready?: boolean
  busy?: boolean
  onSubmit: () => void
}) {
  return (
    <Dialog
      {...rest}
      onSubmit={() => {
        if (ready && !busy) onSubmit()
      }}
      footer={
        <>
          <Button onClick={rest.onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="solid" disabled={!ready} busy={busy}>
            {action}
          </Button>
        </>
      }
    />
  )
}

/** Asks before something that can't be taken back. `confirmText` must be typed first when given. */
export function ConfirmDialog({
  title,
  children,
  action,
  danger = true,
  confirmText,
  onConfirm,
  onClose,
}: {
  title: string
  children: ReactNode
  action: string
  danger?: boolean
  confirmText?: string
  onConfirm: () => void
  onClose: () => void
}) {
  const [typed, setTyped] = useState('')
  const ready = confirmText === undefined || typed.trim() === confirmText
  const confirm = () => {
    if (!ready) return
    onClose()
    onConfirm()
  }
  return (
    <Dialog
      title={title}
      description={children}
      alert={danger ? <WarningCircle size={24} aria-hidden /> : <Info size={24} aria-hidden />}
      width={400}
      onClose={onClose}
      onSubmit={confirm}
      footer={
        <>
          <Button size="sm" onClick={onClose} data-autofocus={confirmText === undefined || undefined}>
            Cancel
          </Button>
          <Button type="submit" size="sm" variant={danger ? 'danger' : 'solid'} disabled={!ready}>
            {action}
          </Button>
        </>
      }
    >
      {confirmText === undefined ? null : (
        <SubField label={`Type ${confirmText} to confirm`}>
          <TextField aria-label={`Type ${confirmText} to confirm`} value={typed} onChange={setTyped} />
        </SubField>
      )}
    </Dialog>
  )
}

export type WizardStep = { label: string; ready?: boolean; content: ReactNode; description?: string }

/** A dialog in steps. The last step's button does the work; Back keeps everything entered. */
export function WizardDialog({
  title,
  steps,
  action,
  width = 700,
  onFinish,
  onClose,
}: {
  title: string
  steps: readonly WizardStep[]
  action: string
  width?: number
  onFinish: () => void
  onClose: () => void
}) {
  const [at, setAt] = useState(0)
  const step = steps[Math.min(at, steps.length - 1)]
  const last = at >= steps.length - 1
  const body = useRef<HTMLDivElement>(null)
  const moved = useRef(false)
  useEffect(() => {
    if (moved.current) body.current?.focus({ preventScroll: true })
    moved.current = true
  }, [at])
  const next = () => {
    if (step.ready === false) return
    if (last) onFinish()
    else setAt(at + 1)
  }
  return (
    <Dialog
      title={title}
      description={step.description}
      width={width}
      onClose={onClose}
      onSubmit={next}
      footerStart={`Step ${at + 1} of ${steps.length}`}
      footer={
        <>
          <Button onClick={at === 0 ? onClose : () => setAt(at - 1)}>
            {at === 0 ? 'Cancel' : 'Back'}
          </Button>
          <Button type="submit" variant="solid" disabled={step.ready === false}>
            {last ? action : 'Next'}
          </Button>
        </>
      }
    >
      <ol className={styles.steps} aria-label="Steps">
        {steps.map((item, index) => (
          <li key={item.label} aria-current={index === at ? 'step' : undefined} data-done={index < at || undefined}>
            <span className={styles.stepMarker} aria-hidden>
              <span className={styles.stepDot}>{index < at ? <Check size={12} weight="bold" /> : null}</span>
            </span>
            <span className={styles.stepLabel}>{item.label}</span>
          </li>
        ))}
      </ol>
      <div ref={body} tabIndex={-1} role="group" aria-label={step.label} style={{ display: 'contents' }}>
        {step.content}
      </div>
    </Dialog>
  )
}
