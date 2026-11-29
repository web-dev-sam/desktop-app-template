import { findBannedInName, verbs } from '../words.ts'
import { findLine, findLineStarts } from './comments.ts'
import type { Finding } from './report.ts'
import {
  findEnumMembers,
  findLetBindings,
  findParameters,
  findStructFields,
  findTraitImplBody,
  isItemStart,
  isTestAttribute,
  walkGroup,
} from './rust-items.ts'
import type { RustToken } from './rust-lexer.ts'

const namedItems = new Set([
  'struct',
  'enum',
  'union',
  'trait',
  'type',
  'const',
  'static',
  'mod',
])

const notNames = new Set(['fn', 'unsafe', 'async', 'extern', 'mut', '_'])

/** The index of the name the item keyword at `index` declares, or -1 (`const fn`, `const {`). */
const findItemName = (tokens: RustToken[], index: number): number => {
  const keyword = tokens[index]!.text
  const at =
    keyword === 'static' && tokens[index + 1]?.text === 'mut'
      ? index + 2
      : index + 1
  const name = tokens[at]
  if (name?.kind !== 'identifier' || notNames.has(name.text)) return -1
  if (keyword === 'union' && !['{', '<'].includes(tokens[at + 1]?.text ?? ''))
    return -1
  return at
}

/** Banned words in the names Rust code declares, and functions that do not start with a verb. */
export const checkRustNames = (
  path: string,
  text: string,
  tokens: RustToken[],
): Finding[] => {
  const findings: Finding[] = []
  const starts = findLineStarts(text)
  const checkName = (token: RustToken): void => {
    const name = token.text.replace(/^r#/, '')
    for (const { word, hint } of findBannedInName(name)) {
      findings.push({
        path,
        line: findLine(starts, token.start),
        message: `"${word}" in the name "${name}"; ${hint}`,
      })
    }
  }
  const checkVerb = (token: RustToken): void => {
    const name = token.text.replace(/^r#/, '')
    const first = name.split('_').find(word => word !== '') ?? ''
    if (name === 'main' || verbs.has(first.toLowerCase())) return
    findings.push({
      path,
      line: findLine(starts, token.start),
      message: `the function "${name}" should start with a verb (load_, save_, is_ ...); verbs live in frontend/lint/words.json`,
    })
  }
  const isTraitImplBody: boolean[] = []
  let traitImplBody = -1
  let isTest = false
  for (let index = 0; index < tokens.length; index++) {
    const token = tokens[index]!
    const insideTraitImpl = isTraitImplBody.at(-1) === true
    if (token.kind === 'punctuation') {
      if (token.text === '#') {
        const open = tokens[index + 1]?.text === '!' ? index + 2 : index + 1
        if (tokens[open]?.text !== '[') continue
        const close = walkGroup(tokens, open)
        isTest ||= isTestAttribute(tokens.slice(open + 1, close))
        index = close
      } else if (token.text === '{') {
        isTraitImplBody.push(index === traitImplBody)
        isTest = false
      } else if (token.text === '}') {
        isTraitImplBody.pop()
        isTest = false
      } else if (token.text === ';') {
        isTest = false
      }
      continue
    }
    if (token.kind !== 'identifier') continue
    if (token.text === 'impl' && isItemStart(tokens, index)) {
      traitImplBody = findTraitImplBody(tokens, index)
    } else if (
      token.text === 'fn' &&
      tokens[index + 1]?.kind === 'identifier'
    ) {
      const name = tokens[index + 1]!
      if (!insideTraitImpl) checkName(name)
      if (!insideTraitImpl && !isTest) checkVerb(name)
      findParameters(tokens, index + 1).forEach(checkName)
      isTest = false
    } else if (token.text === 'let') {
      findLetBindings(tokens, index).forEach(checkName)
    } else if (namedItems.has(token.text)) {
      const at = findItemName(tokens, index)
      if (at === -1 || insideTraitImpl) continue
      checkName(tokens[at]!)
      if (token.text === 'struct' || token.text === 'union') {
        findStructFields(tokens, at).forEach(checkName)
      } else if (token.text === 'enum') {
        findEnumMembers(tokens, at).forEach(checkName)
      }
    }
  }
  return findings
}
