/** Saves text as a file from this browser. */
export function downloadText(name: string, text: string, type = 'text/plain') {
  const url = URL.createObjectURL(new Blob([text], { type: `${type};charset=utf-8` }))
  const link = document.createElement('a')
  link.href = url
  link.download = name
  link.click()
  URL.revokeObjectURL(url)
}

/** Quotes every value. One that a spreadsheet would run as a formula is kept as text. */
const csvCell = (value: string) => `"${(/^[=+\-@\t\r]/.test(value) ? `'${value}` : value).replace(/"/g, '""')}"`

export const toCsv = (header: readonly string[], rows: readonly (readonly string[])[]) => [header, ...rows].map((row) => row.map(csvCell).join(',')).join('\r\n')
