import { useRef, useState, type ReactNode } from 'react'
import { UploadSimple } from '@phosphor-icons/react'
import { Button } from './controls'
import styles from './upload.module.css'

/** The Figma file upload: a box to drop files on or browse from. */
export function Upload({
  title,
  help,
  hint,
  accept,
  multiple,
  action = 'Browse files',
  onFiles,
}: {
  title: string
  help?: ReactNode
  hint: string
  accept?: string
  multiple?: boolean
  action?: string
  onFiles: (files: File[]) => void
}) {
  const input = useRef<HTMLInputElement>(null)
  const [over, setOver] = useState(false)
  return (
    <div
      className={styles.drop}
      data-over={over || undefined}
      onDragOver={(event) => {
        event.preventDefault()
        setOver(true)
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(event) => {
        event.preventDefault()
        setOver(false)
        const files = [...event.dataTransfer.files]
        if (files.length) onFiles(multiple ? files : files.slice(0, 1))
      }}
    >
      <UploadSimple size={24} aria-hidden />
      <strong>{title}</strong>
      {help ? <span>{help}</span> : null}
      <small>{hint}</small>
      <input
        ref={input}
        type="file"
        hidden
        accept={accept}
        multiple={multiple}
        onChange={(event) => {
          const files = [...(event.target.files ?? [])]
          if (files.length) onFiles(files)
          event.target.value = ''
        }}
      />
      <Button size="sm" onClick={() => input.current?.click()}>
        {action}
      </Button>
    </div>
  )
}
