import { CHAPTERS, type Chapter } from './chapters'

/** Page types from the plan: each page is one of these. */
export type PageType = 'task' | 'concept' | 'tutorial' | 'reference'

export type Page = {
  id: string
  title: string
  summary: string
  type: PageType
  for?: string
  where?: string
  skipIf?: string
  related: string[]
  source?: string
  body: string
  chapter: Chapter
  /** Plain text of the body, for search. */
  text: string
}

// Only the chapters that are built. Add a folder here when its chapter moves into CHAPTERS.
const files = import.meta.glob('./content/{getting-started,findings,studio}/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>

type FrontMatter = Record<string, string | string[]>

/** The small YAML subset the content uses: `key: value`, quoted values, and `- item` lists. */
export function parseFrontMatter(raw: string): { data: FrontMatter; body: string } {
  const m = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/.exec(raw)
  if (!m) return { data: {}, body: raw }
  const data: FrontMatter = {}
  let listKey: string | null = null
  for (const line of m[1].split(/\r?\n/)) {
    const item = /^\s+-\s+(.*)$/.exec(line)
    if (item && listKey) {
      ;(data[listKey] as string[]).push(unquote(item[1]))
      continue
    }
    const kv = /^([A-Za-z][\w-]*):\s*(.*)$/.exec(line)
    if (!kv) continue
    const [, key, value] = kv
    if (value === '') {
      data[key] = []
      listKey = key
    } else {
      data[key] = unquote(value)
      listKey = null
    }
  }
  return { data, body: raw.slice(m[0].length) }
}

function unquote(v: string) {
  const t = v.trim()
  if ((t.startsWith('"') && t.endsWith('"')) || (t.startsWith("'") && t.endsWith("'"))) {
    return t.slice(1, -1).replace(/\\"/g, '"')
  }
  return t
}

const str = (v: string | string[] | undefined) => (typeof v === 'string' && v ? v : undefined)
const list = (v: string | string[] | undefined) => (Array.isArray(v) ? v : typeof v === 'string' && v ? [v] : [])

function toText(md: string) {
  return md
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[#>*_`|[\]-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

const pages = new Map<string, Page>()
for (const chapter of CHAPTERS) {
  for (const id of chapter.pages) {
    const raw = files[`./content/${id}.md`]
    if (raw == null) continue
    const { data, body } = parseFrontMatter(raw)
    pages.set(id, {
      id,
      title: str(data.title) ?? id,
      summary: str(data.summary) ?? str(data.description) ?? '',
      type: (str(data.type) as PageType) ?? 'task',
      for: str(data.for),
      where: str(data.where),
      skipIf: str(data.skipIf),
      related: list(data.related),
      source: str(data.source),
      body,
      chapter,
      text: toText(body),
    })
  }
}

export const getPage = (id: string) => pages.get(id)
export const allPages = () => [...pages.values()]
export const chapterPages = (c: Chapter) => c.pages.map((id) => pages.get(id)).filter((p): p is Page => !!p)
export const getChapter = (id: string) => CHAPTERS.find((c) => c.id === id)

/** Previous and next in reading order across all built chapters. */
export function neighbours(id: string) {
  const order = CHAPTERS.flatMap((c) => c.pages).filter((p) => pages.has(p))
  const i = order.indexOf(id)
  return {
    prev: i > 0 ? pages.get(order[i - 1]) : undefined,
    next: i >= 0 && i < order.length - 1 ? pages.get(order[i + 1]) : undefined,
  }
}

export const TYPE_LABEL: Record<PageType, string> = {
  task: 'Task',
  concept: 'Concept',
  tutorial: 'Tutorial',
  reference: 'Reference',
}
