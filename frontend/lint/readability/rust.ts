import type { SgNode } from '@ast-grep/napi'

import { findBannedInName, verbs } from '../words.ts'
import type { Finding } from './report.ts'

const functionKinds = ['function_item', 'function_signature_item']
const namedKinds = [
  ...functionKinds,
  'struct_item',
  'enum_item',
  'union_item',
  'trait_item',
  'type_item',
  'const_item',
  'static_item',
  'mod_item',
  'enum_variant',
  'field_declaration',
]
const bindingKinds = ['identifier', 'shorthand_field_identifier']

const matchKinds = (kinds: string[]) => ({
  rule: { any: kinds.map(kind => ({ kind })) },
})

const isInTraitImpl = (item: SgNode): boolean => {
  const impl = item.parent()?.parent()
  return impl?.kind() === 'impl_item' && impl.field('trait') !== null
}

const isTest = (item: SgNode): boolean => {
  for (let before = item.prev(); before !== null; before = before.prev()) {
    if (before.kind() !== 'attribute_item') return false
    if (/\btest\b/.test(before.text())) return true
  }
  return false
}

// `(a, b)`, `Point { x: name, y }` and `Color(red, _)` bind a, b, name, y and red, not `Color`.
// `findAll` includes the pattern itself when it is a plain name.
const findBindings = (pattern: SgNode): SgNode[] =>
  pattern.findAll(matchKinds(bindingKinds)).filter(node => {
    const parent = node.parent()
    return (
      parent?.kind() !== 'scoped_identifier' &&
      parent?.field('type')?.range().start.index !== node.range().start.index
    )
  })

export const checkRustNames = (path: string, root: SgNode): Finding[] => {
  const findings: Finding[] = []
  const report = (node: SgNode, message: string): void => {
    findings.push({ path, line: node.range().start.line + 1, message })
  }
  const checkName = (node: SgNode): void => {
    const name = node.text().replace(/^r#/, '')
    for (const { word, hint } of findBannedInName(name)) {
      report(node, `"${word}" in the name "${name}"; ${hint}`)
    }
  }
  for (const item of root.findAll(matchKinds(namedKinds))) {
    const name = item.field('name')
    if (name === null || isInTraitImpl(item)) continue
    checkName(name)
    const text = name.text().replace(/^r#/, '')
    const [first = ''] = text.split('_').filter(word => word !== '')
    if (
      functionKinds.includes(String(item.kind())) &&
      text !== 'main' &&
      !isTest(item) &&
      !verbs.has(first.toLowerCase())
    ) {
      report(
        name,
        `the function "${text}" should start with a verb (load_, save_, is_ ...); verbs live in frontend/lint/words.json`,
      )
    }
  }
  for (const holder of root.findAll(
    matchKinds(['parameter', 'let_declaration']),
  )) {
    const pattern = holder.field('pattern')
    if (pattern !== null) findBindings(pattern).forEach(checkName)
  }
  return findings
}
