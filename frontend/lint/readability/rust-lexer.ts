import type { Range } from './comments.ts'

export type RustToken = {
  kind: 'identifier' | 'literal' | 'lifetime' | 'punctuation'
  text: string
  start: number
}

const twoCharacterPunctuation = new Set([
  '::',
  '->',
  '=>',
  '==',
  '!=',
  '<=',
  '>=',
])

const rawStringStart = /(?:b|c)?r(#*)"/y
const stringStart = /(?:b|c)?"/y
const characterStart = /b?'/y
const identifier = /(?:r#)?[\p{XID_Start}_]\p{XID_Continue}*/uy
const lifetime = /'[\p{XID_Start}_]\p{XID_Continue}*/uy
const number = /[0-9][0-9a-zA-Z_]*(?:\.[0-9][0-9a-zA-Z_]*)?/y

const matchAt = (pattern: RegExp, text: string, at: number) => {
  pattern.lastIndex = at
  return pattern.exec(text)
}

/** The end of a block comment starting at `at`; Rust block comments nest. */
const findBlockCommentEnd = (text: string, at: number): number => {
  let depth = 0
  let offset = at
  while (offset < text.length) {
    if (text.startsWith('/*', offset)) {
      depth++
      offset += 2
    } else if (text.startsWith('*/', offset)) {
      depth--
      offset += 2
      if (depth === 0) return offset
    } else {
      offset++
    }
  }
  return text.length
}

/** The end of a quoted string whose body starts at `at`, backslash escapes skipped. */
const findQuoteEnd = (text: string, at: number, quote: string): number => {
  let offset = at
  while (offset < text.length && text[offset] !== quote) {
    offset += text[offset] === '\\' ? 2 : 1
  }
  return Math.min(offset + 1, text.length)
}

/** The end of a string or character literal starting at `at`, or -1 (a lifetime, or no literal). */
const findLiteralEnd = (text: string, at: number): number => {
  const raw = matchAt(rawStringStart, text, at)
  if (raw !== null) {
    const closing = `"${raw[1]}`
    const end = text.indexOf(closing, at + raw[0].length)
    return end === -1 ? text.length : end + closing.length
  }
  const quoted = matchAt(stringStart, text, at)
  if (quoted !== null) return findQuoteEnd(text, at + quoted[0].length, '"')
  const character = matchAt(characterStart, text, at)
  if (character === null) return -1
  const body = at + character[0].length
  if (text[body] === '\\') return findQuoteEnd(text, body, "'")
  const width = (text.codePointAt(body) ?? 0) > 0xffff ? 2 : 1
  if (text[body + width] === "'") return body + width + 1
  return character[0] === "b'" ? findQuoteEnd(text, body, "'") : -1
}

/** Rust source as tokens, with its comments as ranges; whitespace is dropped. */
export const lexRust = (
  text: string,
): { tokens: RustToken[]; comments: Range[] } => {
  const tokens: RustToken[] = []
  const comments: Range[] = []
  let at = 0
  const push = (kind: RustToken['kind'], end: number): void => {
    tokens.push({ kind, text: text.slice(at, end), start: at })
    at = end
  }
  while (at < text.length) {
    const character = text[at]!
    if (/\s/.test(character)) {
      at++
      continue
    }
    if (text.startsWith('//', at)) {
      const newline = text.indexOf('\n', at)
      const end = newline === -1 ? text.length : newline
      comments.push({ start: at, end })
      at = end
      continue
    }
    if (text.startsWith('/*', at)) {
      const end = findBlockCommentEnd(text, at)
      comments.push({ start: at, end })
      at = end
      continue
    }
    const literalEnd = findLiteralEnd(text, at)
    if (literalEnd > at) {
      push('literal', literalEnd)
      continue
    }
    const word =
      matchAt(lifetime, text, at) ??
      matchAt(identifier, text, at) ??
      matchAt(number, text, at)
    if (word !== null) {
      const kind =
        character === "'"
          ? 'lifetime'
          : /[0-9]/.test(character)
            ? 'literal'
            : 'identifier'
      push(kind, at + word[0].length)
      continue
    }
    const pair = text.slice(at, at + 2)
    push('punctuation', at + (twoCharacterPunctuation.has(pair) ? 2 : 1))
  }
  return { tokens, comments }
}
