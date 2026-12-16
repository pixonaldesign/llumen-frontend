import { useRef, useState, type DragEvent } from 'react'
import { CircleNotch, Crop, Swap, Trash, UploadSimple } from '@phosphor-icons/react'
import { LOGO_ACCEPT, logoFileError, readLogoSize } from '../../organization-logo/logoFile'
import { defaultFraming } from '../../organization-logo/logoFraming'
import type { OrganizationLogo } from '../../organization-logo/logoStore'
import { OrganizationLogoImage } from '../../organization-logo/OrganizationLogoImage'
import { Button } from '../ui/controls'
import controls from '../ui/controls.module.css'
import { ErrorText } from '../ui/layout'
import { LogoEditor } from './LogoEditor'
import { tileLogoHeight } from './tileLogoHeight'
import styles from './LogoField.module.css'

/** Uploading, framing, replacing and removing the organization logo. The page decides when it is saved. */
export function LogoField({ value, onChange }: { value: OrganizationLogo | null; onChange: (logo: OrganizationLogo | null) => void }) {
  const input = useRef<HTMLInputElement>(null)
  const field = useRef<HTMLDivElement>(null)
  const [error, setError] = useState<string | null>(null)
  const [reading, setReading] = useState(false)
  const [over, setOver] = useState(false)
  const [editing, setEditing] = useState<OrganizationLogo | null>(null)

  const take = async (file: File | undefined) => {
    if (!file) return
    const problem = logoFileError(file)
    setError(problem)
    if (problem) return
    setReading(true)
    const src = URL.createObjectURL(file)
    try {
      const size = await readLogoSize(file, src)
      setEditing({ src, file, name: file.name, size, framing: defaultFraming(size) })
    } catch {
      URL.revokeObjectURL(src)
      setError(`${file.name} can't be read as an image. It may be damaged; try exporting it again.`)
    } finally {
      setReading(false)
    }
  }

  const dropProps = {
    'data-over': over || undefined,
    onDragOver: (event: DragEvent) => {
      event.preventDefault()
      setOver(true)
    },
    onDragLeave: () => setOver(false),
    onDrop: (event: DragEvent) => {
      event.preventDefault()
      setOver(false)
      void take(event.dataTransfer.files[0])
    },
  }
  const browse = () => input.current?.click()

  /** Adding or removing a logo swaps the buttons, so the one that had focus may be gone. */
  const change = (logo: OrganizationLogo | null) => {
    onChange(logo)
    requestAnimationFrame(() => {
      if (document.activeElement === document.body) field.current?.querySelector('button')?.focus()
    })
  }

  return (
    <div ref={field} className={styles.field}>
      <input
        ref={input}
        type="file"
        hidden
        accept={LOGO_ACCEPT}
        onChange={(event) => {
          void take(event.target.files?.[0])
          // Cleared so picking the same file again still counts as a change.
          event.target.value = ''
        }}
      />
      {value ? (
        <div className={styles.saved}>
          <div className={styles.tile} {...dropProps}>
            <OrganizationLogoImage logo={value} height={tileLogoHeight(value)} alt="Organization logo" />
          </div>
          <span className={styles.about} title={value.name}>
            {value.name}
          </span>
          <div className={styles.actions}>
            <Button icon={<Crop size={20} aria-hidden />} disabled={!value.src} onClick={() => setEditing(value)}>
              Edit
            </Button>
            <Button icon={<Swap size={20} aria-hidden />} busy={reading} onClick={browse}>
              Replace
            </Button>
            <Button
              variant="flat"
              icon={<Trash size={20} aria-hidden />}
              onClick={() => {
                setError(null)
                change(null)
              }}
            >
              Remove
            </Button>
          </div>
        </div>
      ) : (
        <button type="button" className={styles.drop} {...dropProps} aria-busy={reading} onClick={browse}>
          {reading ? <CircleNotch className={controls.spin} size={24} aria-hidden /> : <UploadSimple size={24} aria-hidden />}
          Upload Image
        </button>
      )}
      <p className={styles.hint}>
        Supported formats: JPEG, PNG, SVG, WebP <i aria-hidden /> Max size: 5MB
      </p>
      {error ? <ErrorText>{error}</ErrorText> : null}
      {editing ? (
        <LogoEditor
          logo={editing}
          onClose={() => {
            // A picked file that isn't kept has no further use for its URL.
            if (editing.src && editing.src !== value?.src) URL.revokeObjectURL(editing.src)
            setEditing(null)
          }}
          onApply={(framing) => {
            setEditing(null)
            change({ ...editing, framing })
          }}
        />
      ) : null}
    </div>
  )
}
