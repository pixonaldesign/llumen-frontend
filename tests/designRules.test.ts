import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

const SRC = join(import.meta.dirname, '../src')
/** Every path under src, with forward slashes on Windows too, so it matches the paths named below. */
const FILES = readdirSync(SRC, { recursive: true, encoding: 'utf8' }).map((file) => file.replaceAll('\\', '/'))

/** Every way to bring the browser's own resize grip back. */
const NATIVE_RESIZE = [
  { files: /\.css$/, pattern: /(?<![-\w.])resize\s*:\s*(?!none\b)[\w-]+/g },
  { files: /\.tsx?$/, pattern: /(?<![-\w.])resize\s*:\s*['"`](?!none\b)[\w-]+/g },
]

describe('design rules', () => {
  it('never shows the native resize grip (.cursor/rules/text-area-resize.mdc)', () => {
    const offenders = FILES.flatMap((file) =>
      NATIVE_RESIZE.filter((rule) => rule.files.test(file)).flatMap((rule) =>
        (readFileSync(join(SRC, file), 'utf8').match(rule.pattern) ?? []).map((hit) => `${file}: ${hit}`),
      ),
    )
    expect(offenders).toEqual([])
  })

  it('turns the native grip off for every textarea', () => {
    const css = readFileSync(join(SRC, 'index.css'), 'utf8')
    expect(css).toMatch(/^textarea \{\s*resize: none;/m)
    expect(css).toMatch(/::-webkit-resizer \{\s*display: none;/)
  })

  it('never slides a panel open when an option or tab is chosen', () => {
    const offenders = readdirSync(SRC, { recursive: true, encoding: 'utf8' })
      .filter((file) => file.endsWith('.css'))
      .flatMap((file) =>
        (readFileSync(join(SRC, file), 'utf8').match(/transition(?:-property)?\s*:[^;}]*grid-template-rows/g) ?? []).map(
          (hit) => `${file}: ${hit}`,
        ),
      )
    expect(offenders).toEqual([])
  })
})

/**
 * The tokens are the variables (312), text styles (19) and effect styles (11) of the Figma file "Llumen Design System
 * V1", and nothing else. Update the number only when one is added to or removed from that file.
 */
const FIGMA_TOKEN_COUNT = 342

/** The only shared variables outside tokens.css. Each file says why it exists and when to delete it. */
const EXCEPTIONS: Record<string, string[]> = {
  'styles/motion.css': ['--layout-split-transition', '--lc-duration', '--lc-ease', '--lc-rail-enter-duration'],
  'styles/display-sizes.css': [26, 27, 33, 34, 44].map((size) => `--display-size-${size}`),
  'styles/asset-surfaces.css': ['--asset-surface', '--asset-surface-story'],
}

/** Prefixes of the token layers that were removed, and of the Figma token groups: a local variable uses neither. */
const RESERVED =
  /^--(?:lc|st|ac|ds|color|bg|text|font|line-height|space|spacing|radius|blur|shadow|focus|border|surface|background|foreground|base|neutral|brand|positive|negative|warning|data|opacity|input|form)-/

/** The help site has its own brand palette, scoped to its root. */
const OWN_PALETTE = 'help/help.css'

const blankComments = (text: string) => text.replace(/\/\*[\s\S]*?\*\//g, (hit) => hit.replace(/[^\n]/g, ' '))

const sources = FILES.filter((file) => /\.(css|tsx?)$/.test(file)).map((file) => ({
  file,
  css: file.endsWith('.css'),
  text: blankComments(readFileSync(join(SRC, file), 'utf8')),
}))

/** Every `--name: value` in a stylesheet, plus the names registered with @property. */
const definitions = (text: string) => [
  ...[...text.matchAll(/(?<=[{;\s])(--[\w-]+)\s*:\s*([^;{}]*)/g)].map(([, name, value]) => ({ name, value: value.trim() })),
  ...[...text.matchAll(/@property\s+(--[\w-]+)/g)].map(([, name]) => ({ name, value: '' })),
]

const namesIn = (file: string) => [
  ...new Set(definitions(sources.find((source) => source.file === file)!.text).map(({ name }) => name)),
]

describe('design tokens (.cursor/rules/design-tokens.mdc)', () => {
  const tokens = new Set(namesIn('styles/tokens.css'))
  const shared = new Set([...tokens, ...Object.keys(EXCEPTIONS).flatMap(namesIn)])
  const locals = sources
    .filter(({ file, css }) => css && file !== 'styles/tokens.css' && file !== OWN_PALETTE && !(file in EXCEPTIONS))
    .flatMap(({ file, text }) => definitions(text).map((definition) => ({ file, ...definition })))
  /** Names a component sets at runtime: `'--name'` in a style object or setProperty, or `--name:` in an HTML string. */
  const runtime = new Set(
    sources
      .filter(({ css }) => !css)
      .flatMap(({ text }) => [...text.matchAll(/(?<!var\(\s*)(?<![\w-])--[a-zA-Z][\w-]*/g)].map(([name]) => name)),
  )

  it('holds exactly the Figma tokens', () => {
    expect(tokens.size).toBe(FIGMA_TOKEN_COUNT)
  })

  it.each(Object.entries(EXCEPTIONS))('keeps %s to its agreed variables', (file, names) => {
    expect(namesIn(file).sort()).toEqual([...names].sort())
  })

  it('resolves every var() to a token, an agreed exception, or a variable a component sets', () => {
    const known = new Set([...shared, ...namesIn(OWN_PALETTE), ...locals.map(({ name }) => name), ...runtime])
    const unresolved = sources.flatMap(({ file, text }) =>
      [...text.matchAll(/var\(\s*(--[\w-]+)/g)].filter(([, name]) => !known.has(name)).map(([, name]) => `${file}: ${name}`),
    )
    expect(unresolved).toEqual([])
  })

  it('redefines no token and brings back no parallel token layer', () => {
    const offenders = [
      ...locals.map(({ file, name }) => ({ file, name })),
      ...sources.filter(({ css }) => !css).flatMap(({ file, text }) =>
        [...text.matchAll(/(?:setProperty\(\s*['"`](--[\w-]+)|['"`](--[\w-]+)['"`](?:\s+as\s+\w+)?\s*\]?\s*:)/g)].map(
          ([, set, key]) => ({ file, name: set ?? key }),
        ),
      ),
    ].filter(({ name }) => shared.has(name) || RESERVED.test(name))
    expect(offenders.map(({ file, name }) => `${file}: ${name}`)).toEqual([])
  })

  it('gives no token a second name', () => {
    const values = new Map<string, Set<string>>()
    for (const { name, value } of locals) values.set(name, (values.get(name) ?? new Set()).add(value))
    // A variable that switches between values (a state, a tone) or that a component sets is doing real work.
    const aliases = [...values].filter(([name, set]) => {
      const only = [...set][0].match(/^var\((--[\w-]+)\)$/)?.[1]
      return set.size === 1 && only !== undefined && shared.has(only) && !runtime.has(name)
    })
    expect(aliases.map(([name, set]) => `${name} = ${[...set][0]}`)).toEqual([])
  })
})
