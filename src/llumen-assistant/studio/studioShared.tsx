import { useEffect } from 'react'
import { createPortal } from 'react-dom'
import { CaretLeft, CaretRight, ChatCircleText, PencilSimple, X } from '@phosphor-icons/react'
import type { StudioAsset } from './studioData'
import { CATEGORY_COLOR, initials, ownerOf } from './studioAssetMeta'
import { StudioAssetVisual } from './StudioAssetVisual'
import { Button, StatusChip } from './studioUi'
import s from './StudioScenarios.module.css'

/* Pieces the default Studio shares with the prototype experiences, so those can load on their own. */


/** The asset's live chart at its artwork's proportions. */
export function ChartFrame({
  asset,
  delay = 0,
  className,
}: {
  asset: StudioAsset
  delay?: number
  className?: string
}) {
  return (
    <div className={`${s.frame}${className ? ` ${className}` : ''}`}>
      <StudioAssetVisual asset={asset} delay={delay} />
    </div>
  )
}

export function Avatar({ name }: { name: string }) {
  return (
    <span className={s.avatar} title={name} aria-label={name}>
      {initials(name)}
    </span>
  )
}

export function Dot({ color }: { color: string }) {
  return <span className={s.dot} style={{ background: color }} aria-hidden />
}

export function Lightbox({
  list,
  index,
  onIndex,
  onClose,
  onEdit,
}: {
  list: StudioAsset[]
  index: number
  onIndex: (index: number) => void
  onClose: () => void
  onEdit: () => void
}) {
  const asset = list[index]
  const step = (by: number) => onIndex((index + by + list.length) % list.length)
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
      if (event.key === 'ArrowRight') onIndex((index + 1) % list.length)
      if (event.key === 'ArrowLeft') onIndex((index - 1 + list.length) % list.length)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [index, list.length, onClose, onIndex])
  return createPortal(
    <div className={s.lightbox} onPointerDown={(event) => event.target === event.currentTarget && onClose()}>
      <div className={s.lightboxPanel} role="dialog" aria-modal="true" aria-label={asset.title}>
        <div className={s.lightboxStage}>
          <ChartFrame key={asset.id} asset={asset} className={s.lightboxChart} />
          {list.length > 1 ? (
            <div className={s.lightboxNav}>
              <button type="button" className={s.iconButton} aria-label="Previous asset" onClick={() => step(-1)}>
                <CaretLeft size={18} aria-hidden />
              </button>
              <span className={s.muted}>
                {index + 1} of {list.length}
              </span>
              <button type="button" className={s.iconButton} aria-label="Next asset" onClick={() => step(1)}>
                <CaretRight size={18} aria-hidden />
              </button>
            </div>
          ) : null}
        </div>
        <aside className={s.lightboxSide}>
          <button type="button" className={`${s.iconButton} ${s.lightboxClose}`} aria-label="Close" onClick={onClose}>
            <X size={18} aria-hidden />
          </button>
          <span className={s.eyebrow}>
            <Dot color={CATEGORY_COLOR[asset.category] ?? 'var(--foreground-primary)'} />
            {asset.category}
          </span>
          <h2 className={s.inspectorTitle}>{asset.title}</h2>
          <p className={s.inspectorLede}>{asset.description}</p>
          <dl className={s.factsStack}>
            <div className={s.fact}>
              <dt>Status</dt>
              <dd>
                <StatusChip label={asset.status} />
              </dd>
            </div>
            <div className={s.fact}>
              <dt>Type</dt>
              <dd>{asset.type}</dd>
            </div>
            <div className={s.fact}>
              <dt>Owner</dt>
              <dd className={s.factOwner}>
                <Avatar name={ownerOf(asset).name} />
                {ownerOf(asset).name}
              </dd>
            </div>
            <div className={s.fact}>
              <dt>Last updated</dt>
              <dd>{asset.updated}</dd>
            </div>
          </dl>
          <div className={s.lightboxActions}>
            <Button variant="solid" icon={<PencilSimple size={18} aria-hidden />} onClick={onEdit}>
              Edit asset
            </Button>
            <Button icon={<ChatCircleText size={18} aria-hidden />}>Ask Llumen</Button>
          </div>
        </aside>
      </div>
    </div>,
    document.body,
  )
}
