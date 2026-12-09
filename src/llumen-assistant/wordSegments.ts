export type WordSegment = {
  text: string
  isWord: boolean
  /** The word's position for its reveal delay, counted from `firstWord`; on a whitespace run, the next word's. */
  wordIndex: number
}

/** Splits text into alternating word / whitespace runs (keeps spaces and line breaks) and numbers the words. */
export function splitWordSpaceSegments(text: string, firstWord = 0): WordSegment[] {
  const segments: WordSegment[] = []
  const re = /\S+|\s+/g
  let next = firstWord
  let m: RegExpExecArray | null
  while ((m = re.exec(text)) !== null) {
    const isWord = /\S/.test(m[0])
    segments.push({ text: m[0], isWord, wordIndex: next })
    if (isWord) next += 1
  }
  return segments
}

export function countWords(text: string) {
  return splitWordSpaceSegments(text).filter((seg) => seg.isWord).length
}
