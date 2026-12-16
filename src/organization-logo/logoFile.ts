import type { Size } from './logoFraming'

export const LOGO_MAX_BYTES = 5 * 1024 * 1024
export const LOGO_ACCEPT = 'image/jpeg,image/png,image/svg+xml,image/webp'

const TYPES = LOGO_ACCEPT.split(',')
const MEGABYTE = 1024 * 1024

/** Why a file can't be the logo, or null when its type and size are fine. */
export function logoFileError(file: { type: string; size: number; name: string }): string | null {
  if (!TYPES.includes(file.type)) return `${file.name} is not a supported format. Use a JPEG, PNG, SVG or WebP image.`
  if (file.size === 0) return `${file.name} is empty. Choose another image.`
  if (file.size > LOGO_MAX_BYTES) {
    // Rounded up, so a file just over the limit never reads as exactly 5 MB.
    return `${file.name} is ${(Math.ceil((file.size / MEGABYTE) * 10) / 10).toFixed(1)} MB. The largest size is 5 MB.`
  }
  return null
}

const LENGTH = /^\s*([\d.]+)(?:px)?\s*$/

/**
 * An SVG's own size, read from its opening tag as text: browsers disagree on the natural size of one that has
 * only a viewBox. The markup is untrusted, so it is never parsed into the page or run.
 */
export function svgSize(markup: string): Size | null {
  const tag = /<svg\b[^>]*>/i.exec(markup)?.[0]
  if (!tag) return null
  const attribute = (name: string) => new RegExp(`\\s${name}\\s*=\\s*["']([^"']*)["']`, 'i').exec(tag)?.[1] ?? ''
  const width = Number(LENGTH.exec(attribute('width'))?.[1])
  const height = Number(LENGTH.exec(attribute('height'))?.[1])
  if (width > 0 && height > 0) return { width, height }
  const box = attribute('viewBox').trim().split(/[\s,]+/).map(Number)
  return box.length === 4 && box[2] > 0 && box[3] > 0 ? { width: box[2], height: box[3] } : null
}

/** The image's size, found by decoding it in an <img>. Rejects when the browser can't read the file. */
export async function readLogoSize(file: Blob, src: string): Promise<Size> {
  const image = new Image()
  image.src = src
  await image.decode()
  const declared = file.type === 'image/svg+xml' ? svgSize(await file.text()) : null
  const size = declared ?? { width: image.naturalWidth, height: image.naturalHeight }
  if (!(size.width > 0 && size.height > 0)) throw new Error('The image has no size')
  return size
}
