// Reading Rust items from the token stream: the names an item declares, located by position.

import type { RustToken } from './rust-lexer.ts'

const isOpener = ({ kind, text }: RustToken): boolean =>
  kind === 'punctuation' && (text === '(' || text === '[' || text === '{')

const isCloser = ({ kind, text }: RustToken): boolean =>
  kind === 'punctuation' && (text === ')' || text === ']' || text === '}')

/** Calls `visit` for each token inside the bracket group opening at `open` that is not a bracket,
 *  with the openers enclosing it (the group's own first); returns the index of the group's closer. */
export const walkGroup = (
  tokens: RustToken[],
  open: number,
  visit: (index: number, openers: string[]) => void = () => {},
): number => {
  const openers: string[] = []
  for (let index = open; index < tokens.length; index++) {
    const token = tokens[index]!
    if (isOpener(token)) {
      openers.push(token.text)
    } else if (isCloser(token)) {
      openers.pop()
      if (openers.length === 0) return index
    } else {
      visit(index, openers)
    }
  }
  return tokens.length - 1
}

const skipGenerics = (tokens: RustToken[], index: number): number => {
  if (tokens[index]?.text !== '<') return index
  let depth = 0
  for (let at = index; at < tokens.length; at++) {
    const text = tokens[at]!.text
    if (text === '<') depth++
    if (text === '>' && --depth === 0) return at + 1
  }
  return tokens.length
}

const isFollowedByColon = (tokens: RustToken[], index: number): boolean =>
  tokens[index]!.kind === 'identifier' && tokens[index + 1]?.text === ':'

/** The `{` opening the body of the item named at `nameIndex`, or -1 for a tuple or unit item. */
const findBody = (tokens: RustToken[], nameIndex: number): number => {
  let at = skipGenerics(tokens, nameIndex + 1)
  if (tokens[at]?.text === '(') return -1
  for (; at < tokens.length; at++) {
    const text = tokens[at]!.text
    if (text === '{') return at
    if (text === ';') return -1
    if (isOpener(tokens[at]!)) at = walkGroup(tokens, at)
  }
  return -1
}

/** Parameters of the `fn` named at `nameIndex`: identifiers before a single `:` at depth 1. */
export const findParameters = (
  tokens: RustToken[],
  nameIndex: number,
): RustToken[] => {
  const open = skipGenerics(tokens, nameIndex + 1)
  if (tokens[open]?.text !== '(') return []
  const parameters: RustToken[] = []
  walkGroup(tokens, open, (at, openers) => {
    if (openers.length === 1 && isFollowedByColon(tokens, at)) {
      parameters.push(tokens[at]!)
    }
  })
  return parameters
}

export const findStructFields = (
  tokens: RustToken[],
  nameIndex: number,
): RustToken[] => {
  const body = findBody(tokens, nameIndex)
  if (body === -1) return []
  const fields: RustToken[] = []
  walkGroup(tokens, body, (at, openers) => {
    if (openers.length === 1 && isFollowedByColon(tokens, at)) {
      fields.push(tokens[at]!)
    }
  })
  return fields
}

/** Variants of the enum named at `nameIndex`, and the fields of its struct-like variants. */
export const findEnumMembers = (
  tokens: RustToken[],
  nameIndex: number,
): RustToken[] => {
  const body = findBody(tokens, nameIndex)
  if (body === -1) return []
  const members: RustToken[] = []
  walkGroup(tokens, body, (at, openers) => {
    const token = tokens[at]!
    if (token.kind !== 'identifier') return
    const before = tokens[at - 1]!.text
    const isVariant =
      openers.length === 1 &&
      (before === '{' || before === ',' || before === ']')
    const isField =
      openers.length === 2 &&
      openers[1] === '{' &&
      isFollowedByColon(tokens, at)
    if (isVariant || isField) members.push(token)
  })
  return members
}

const patternKeywords = new Set(['mut', 'ref', 'box', 'true', 'false', '_'])

/** Names a `let` at `letIndex` binds: its pattern up to `:` or `=`, variants and paths left out. */
export const findLetBindings = (
  tokens: RustToken[],
  letIndex: number,
): RustToken[] => {
  const bindings: RustToken[] = []
  let depth = 0
  for (let at = letIndex + 1; at < tokens.length; at++) {
    const token = tokens[at]!
    if (isOpener(token)) depth++
    else if (isCloser(token) && depth-- === 0) break
    else if (depth === 0 && [':', '=', ';'].includes(token.text)) break
    if (token.kind !== 'identifier' || patternKeywords.has(token.text)) continue
    const before = tokens[at - 1]?.text
    const after = tokens[at + 1]?.text
    const isNotBinding =
      /^(?:r#)?\p{Lu}/u.test(token.text) ||
      before === '::' ||
      before === '$' ||
      after === '::' ||
      after === '(' ||
      after === '{' ||
      after === '!' ||
      (depth > 0 && after === ':')
    if (!isNotBinding) bindings.push(token)
  }
  return bindings
}

/** Whether the item at `index` starts where an item can, so `impl` there opens an impl block. */
export const isItemStart = (tokens: RustToken[], index: number): boolean => {
  const before = tokens[index - 1]?.text
  return (
    before === undefined ||
    [';', '{', '}', ']', 'unsafe', 'default'].includes(before)
  )
}

/** The `{` opening the body of the `impl` at `implIndex` when it implements a trait, else -1. */
export const findTraitImplBody = (
  tokens: RustToken[],
  implIndex: number,
): number => {
  let implementsTrait = false
  for (let at = implIndex + 1; at < tokens.length; at++) {
    const token = tokens[at]!
    if (token.text === '{') return implementsTrait ? at : -1
    if (token.text === ';') return -1
    if (isOpener(token)) at = walkGroup(tokens, at)
    else if (token.text === 'for' && tokens[at + 1]?.text !== '<') {
      implementsTrait = true
    }
  }
  return -1
}

/** `#[test]`, `#[tokio::test]`, `#[tokio::test(flavor = "multi_thread")]`, from inside the brackets. */
export const isTestAttribute = (inside: RustToken[]): boolean => {
  const end = inside.findIndex(({ text }) => text === '(' || text === '=')
  const path = inside
    .slice(0, end === -1 ? inside.length : end)
    .map(({ text }) => text)
    .join('')
  return path === 'test' || path.endsWith('::test')
}
