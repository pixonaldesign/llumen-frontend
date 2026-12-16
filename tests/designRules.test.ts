import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

const SRC = join(import.meta.dirname, '../src')

/** Every way to bring the browser's own resize grip back. */
const NATIVE_RESIZE = [
  { files: /\.css$/, pattern: /(?<![-\w.])resize\s*:\s*(?!none\b)[\w-]+/g },
  { files: /\.tsx?$/, pattern: /(?<![-\w.])resize\s*:\s*['"`](?!none\b)[\w-]+/g },
]

describe('design rules', () => {
  it('never shows the native resize grip (.cursor/rules/text-area-resize.mdc)', () => {
    const offenders = readdirSync(SRC, { recursive: true, encoding: 'utf8' }).flatMap((file) =>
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
})
