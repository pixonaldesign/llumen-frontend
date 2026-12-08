import { Marked, type Token, type Tokens } from 'marked'
import { getPage } from './content'
import { assetHref, helpHref, oldHelpTarget } from './routes'

/**
 * Markdown → the article's sections. The body is split at each `##` into a section (one rail entry);
 * text before the first `##` is the intro. A ```walkthrough fence (JSON) becomes the walkthrough component.
 */

/**
 * A mark on a screenshot, in % of the image: a box `b: [x, y, w, h]` or a point `x, y`.
 * `t` is the legend text (inline markdown).
 */
export type Mark = { b?: [number, number, number, number]; x?: number; y?: number; t: string }

export type WalkthroughStep = {
  /** Step title. */
  t: string
  /** One-line description (inline markdown). */
  d: string
  /** Image file under public/help/img/. */
  img: string
  /** Image size in px, so the frame keeps its shape before the image loads. */
  w?: number
  h?: number
  /** Optional step. */
  o?: boolean
  /** Marks. The older `[x, y, text]` point form is still read. */
  p: (Mark | [number, number, string])[]
}
export type WalkthroughData = { label?: string; ratio?: string; steps: WalkthroughStep[] }

/** One annotated screenshot: the image with its marks, and the legend beside it. */
export type ShotData = { img: string; alt?: string; w: number; h: number; p: Mark[]; cap?: string }

export type Part =
  | { kind: 'html'; html: string }
  | { kind: 'walkthrough'; data: WalkthroughData }
  | { kind: 'shot'; data: ShotData }
  | { kind: 'diagram'; name: string }
export type Section = { id: string; title: string; subs: { id: string; title: string }[]; parts: Part[] }
export type Rendered = { intro: Part[]; sections: Section[]; brokenLinks: string[] }

export function slugify(text: string) {
  return (
    text
      .toLowerCase()
      .replace(/<[^>]+>/g, '')
      .replace(/&[a-z]+;/g, '')
      .replace(/[^\p{L}\p{N}\s-]/gu, '')
      .trim()
      .replace(/\s+/g, '-') || 'section'
  )
}

const esc = (v: string) =>
  v.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!)

// Phosphor regular, 256 viewBox: the note and checklist icons inside rendered markdown.
const PATH = {
  Info: 'M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm0,192a88,88,0,1,1,88-88A88.1,88.1,0,0,1,128,216Zm16-40a8,8,0,0,1-8,8,16,16,0,0,1-16-16V128a8,8,0,0,1,0-16,16,16,0,0,1,16,16v40A8,8,0,0,1,144,176ZM112,84a12,12,0,1,1,12,12A12,12,0,0,1,112,84Z',
  Warning:
    'M236.8,188.09,149.35,36.22h0a24.76,24.76,0,0,0-42.7,0L19.2,188.09a23.51,23.51,0,0,0,0,23.72A24.35,24.35,0,0,0,40.55,224h174.9a24.35,24.35,0,0,0,21.33-12.19A23.51,23.51,0,0,0,236.8,188.09ZM222.93,203.8a8.5,8.5,0,0,1-7.48,4.2H40.55a8.5,8.5,0,0,1-7.48-4.2,7.59,7.59,0,0,1,0-7.72L120.52,44.21a8.75,8.75,0,0,1,15,0l87.45,151.87A7.59,7.59,0,0,1,222.93,203.8ZM120,144V104a8,8,0,0,1,16,0v40a8,8,0,0,1-16,0Zm20,36a12,12,0,1,1-12-12A12,12,0,0,1,140,180Z',
  Lightbulb:
    'M176,232a8,8,0,0,1-8,8H88a8,8,0,0,1,0-16h80A8,8,0,0,1,176,232Zm40-128a87.55,87.55,0,0,1-33.64,69.21A16.24,16.24,0,0,0,176,186v6a16,16,0,0,1-16,16H96a16,16,0,0,1-16-16v-6a16,16,0,0,0-6.23-12.66A87.59,87.59,0,0,1,40,104.49C39.74,56.83,78.26,17.14,125.88,16A88,88,0,0,1,216,104Zm-16,0a72,72,0,0,0-73.74-72c-39,.92-70.47,33.39-70.26,72.39a71.65,71.65,0,0,0,27.64,56.3A32,32,0,0,1,96,186v6h64v-6a32.15,32.15,0,0,1,12.47-25.35A71.65,71.65,0,0,0,200,104Zm-16.11-9.34a57.6,57.6,0,0,0-46.56-46.55,8,8,0,0,0-2.66,15.78c16.57,2.79,30.63,16.85,33.44,33.45A8,8,0,0,0,176,104a9,9,0,0,0,1.35-.11A8,8,0,0,0,183.89,94.66Z',
  CheckCircle:
    'M173.66,98.34a8,8,0,0,1,0,11.32l-56,56a8,8,0,0,1-11.32,0l-24-24a8,8,0,0,1,11.32-11.32L112,148.69l50.34-50.35A8,8,0,0,1,173.66,98.34ZM232,128A104,104,0,1,1,128,24,104.11,104.11,0,0,1,232,128Zm-16,0a88,88,0,1,0-88,88A88.1,88.1,0,0,0,216,128Z',
}
const svg = (name: keyof typeof PATH) =>
  `<svg class="ic" viewBox="0 0 256 256" aria-hidden="true"><path d="${PATH[name]}"/></svg>`

const NOTE_TYPES: Record<string, { icon: keyof typeof PATH; cls: string; label: string }> = {
  NOTE: { icon: 'Info', cls: 'note', label: 'Note' },
  IMPORTANT: { icon: 'Info', cls: 'note', label: 'Important' },
  TIP: { icon: 'Lightbulb', cls: 'note tip', label: 'Tip' },
  WARNING: { icon: 'Warning', cls: 'note warn', label: 'Warning' },
  CAUTION: { icon: 'Warning', cls: 'note warn', label: 'Caution' },
}

type Ctx = { section: string; broken: string[] }
let ctx: Ctx = { section: '', broken: [] }

type Img = Tokens.Image & { caption?: string }

function imgSrc(href: string) {
  return href.startsWith('/help/') ? assetHref(href.slice('/help/'.length)) : href
}

function figure(img: Img) {
  const src = imgSrc(img.href)
  const alt = esc(img.text || '')
  const cap = img.caption ? `<figcaption>${esc(img.caption)}</figcaption>` : ''
  return `<figure class="fig"><a class="plate" href="${esc(src)}" target="_blank" rel="noreferrer" aria-label="Open image full size"><span class="frame"><img src="${esc(src)}" alt="${alt}" loading="lazy" decoding="async"></span></a>${cap}</figure>`
}

const isBlank = (t: Token) => t.type === 'text' && !(t as Tokens.Text).text.trim()
const isBr = (t: Token) => t.type === 'br'

const md: Marked = new Marked({
  gfm: true,
  renderer: {
    heading({ tokens, depth, ...rest }) {
      const id = (rest as { hid?: string }).hid
      const level = Math.min(Math.max(depth, 3), 4)
      return `<h${level}${id ? ` id="${id}"` : ''}>${this.parser.parseInline(tokens)}</h${level}>\n`
    },
    paragraph({ tokens }) {
      const parts = tokens.filter((t) => !isBlank(t) && !isBr(t))
      if (parts.length && parts.every((t) => t.type === 'image')) return parts.map((t) => figure(t as Img)).join('')
      return `<p>${this.parser.parseInline(tokens)}</p>\n`
    },
    // Tight list items hold their content as block `text`; a screenshot there still gets a figure.
    text(token) {
      const inner = (token as Tokens.Text).tokens
      if (!inner?.some((t) => t.type === 'image')) return false as unknown as string
      let html = ''
      let run: Token[] = []
      const flush = () => {
        if (run.some((t) => !isBlank(t) && !isBr(t))) html += `<p>${this.parser.parseInline(run)}</p>`
        run = []
      }
      for (const t of inner) {
        if (t.type === 'image') {
          flush()
          html += figure(t as Img)
        } else run.push(t)
      }
      flush()
      return html
    },
    image(token) {
      return `<img class="inline" src="${esc(imgSrc(token.href))}" alt="${esc(token.text || '')}" loading="lazy">`
    },
    link({ href, title, tokens }) {
      const text = this.parser.parseInline(tokens)
      const t = title ? ` title="${esc(title)}"` : ''
      if (href.startsWith('#')) return `<a href="${esc(href)}"${t}>${text}</a>`
      const old = oldHelpTarget(href)
      if (old) {
        if (getPage(old.id)) return `<a href="${esc(helpHref(old.id) + old.hash)}"${t}>${text}</a>`
        ctx.broken.push(href)
        return `<span class="na" title="Not in the new help yet: ${esc(old.id)}">${text}</span>`
      }
      if (/^https?:/.test(href)) return `<a href="${esc(href)}"${t} target="_blank" rel="noreferrer">${text}</a>`
      if (href.startsWith('mailto:')) return `<a href="${esc(href)}"${t}>${text}</a>`
      ctx.broken.push(href)
      return `<span class="na" title="Unresolved link: ${esc(href)}">${text}</span>`
    },
    blockquote({ text }): string {
      const m = /^\s*\[!(NOTE|TIP|WARNING|IMPORTANT|CAUTION)\][ \t]*\n?/i.exec(text)
      if (!m) return `<blockquote>${this.parser.parse(md.lexer(text))}</blockquote>\n`
      const type = NOTE_TYPES[m[1].toUpperCase()]
      let rest = text.slice(m[0].length)
      // A bold line on its own is the note's title.
      const title = /^\*\*(.+?)\*\*[ \t]*(?:\n|$)/.exec(rest)
      if (title) rest = rest.slice(title[0].length)
      const body = this.parser.parse(md.lexer(rest.trim()))
      return `<aside class="${type.cls}" aria-label="${type.label}">${svg(type.icon)}${
        title ? `<b>${this.parser.parseInline(md.Lexer.lexInline(title[1]))}</b>` : ''
      }<div class="nb">${body}</div></aside>\n`
    },
    list(token) {
      if (ctx.section !== 'before-you-start' || token.ordered) return false
      const items = token.items
        .map((item) => `<li>${svg('CheckCircle')}<div>${this.parser.parse(item.tokens, !!item.loose)}</div></li>`)
        .join('')
      return `<ul class="check">${items}</ul>\n`
    },
  },
})

/** Inline markdown (legend and step text) → HTML, with the same link handling as the body. */
export function inline(text: string) {
  return md.parseInline(text) as string
}

/** Image paragraph followed by a paragraph repeating its alt text (the old site's captions) → one figure with a caption. */
function mergeCaptions(tokens: Token[]) {
  const out: Token[] = []
  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i]
    out.push(t)
    if (t.type !== 'paragraph') continue
    const imgs = (t as Tokens.Paragraph).tokens.filter((x) => !isBlank(x) && !isBr(x))
    if (imgs.length !== 1 || imgs[0].type !== 'image') continue
    let j = i + 1
    while (tokens[j]?.type === 'space') j++
    const next = tokens[j]
    const img = imgs[0] as Img
    if (next?.type === 'paragraph' && (next as Tokens.Paragraph).text.trim() === img.text.trim()) {
      img.caption = img.text
      i = j
    }
  }
  return out
}

function toParts(tokens: Token[], section: string): Part[] {
  ctx.section = section
  const parts: Part[] = []
  let run: Token[] = []
  const flush = () => {
    if (run.every((t) => t.type === 'space')) return void (run = [])
    const html = md.parser(run as never).replace(/<table>/g, '<div class="tbl"><table>').replace(/<\/table>/g, '</table></div>')
    parts.push({ kind: 'html', html })
    run = []
  }
  for (const t of tokens) {
    const lang = t.type === 'code' ? (t as Tokens.Code).lang : ''
    if (lang === 'diagram') {
      flush()
      parts.push({ kind: 'diagram', name: (t as Tokens.Code).text.trim() })
      continue
    }
    if (lang === 'walkthrough' || lang === 'shot') {
      flush()
      try {
        const data = JSON.parse((t as Tokens.Code).text)
        parts.push(lang === 'shot' ? { kind: 'shot', data } : { kind: 'walkthrough', data })
      } catch (e) {
        parts.push({ kind: 'html', html: `<pre class="err">${lang} JSON error: ${esc(String(e))}</pre>` })
      }
      continue
    }
    run.push(t)
  }
  flush()
  return parts
}

export function renderPage(body: string): Rendered {
  ctx = { section: '', broken: [] }
  const tokens = mergeCaptions(md.lexer(body))
  const used = new Set<string>()
  const uid = (text: string) => {
    const base = slugify(text)
    let id = base
    for (let n = 2; used.has(id); n++) id = `${base}-${n}`
    used.add(id)
    return id
  }
  const intro: Token[] = []
  const raw: { id: string; title: string; subs: { id: string; title: string }[]; tokens: Token[] }[] = []
  for (const t of tokens) {
    if (t.type === 'heading') {
      const h = t as Tokens.Heading & { hid?: string }
      if (h.depth === 1) continue
      if (h.depth === 2) {
        raw.push({ id: uid(h.text), title: h.text.replace(/\*\*|`/g, ''), subs: [], tokens: [] })
        continue
      }
      h.hid = uid(h.text)
      raw.at(-1)?.subs.push({ id: h.hid, title: h.text.replace(/\*\*|`/g, '') })
    }
    ;(raw.length ? raw[raw.length - 1].tokens : intro).push(t)
  }
  const result: Rendered = {
    intro: toParts(intro, ''),
    sections: raw.map((s) => ({ id: s.id, title: s.title, subs: s.subs, parts: toParts(s.tokens, s.id) })),
    brokenLinks: ctx.broken,
  }
  return result
}
