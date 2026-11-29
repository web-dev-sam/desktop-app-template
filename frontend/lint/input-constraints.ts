// Fails `pnpm lint` on an input constraint in a `.vue` template: oxlint does not read templates.
// A rule lives once, in Rust; the page sends the text and shows Rust's refusal.

import { globSync, readFileSync } from 'node:fs'

import compilerDom from '@vue/compiler-dom'
import type { ElementNode, TemplateChildNode } from '@vue/compiler-dom'

const { NodeTypes, parse } = compilerDom

/** Attributes that make an input check what it accepts, by their names without case or dashes. */
const constraints = new Set([
  'min',
  'max',
  'step',
  'required',
  'pattern',
  'minlength',
  'maxlength',
])

/** Elements that take input: the native ones and shadcn-vue's `Input`, `Textarea`, `NumberField`. */
const inputs = new Set(['input', 'textarea', 'select', 'numberfield'])

const escape = 'tempr-allow-input-constraint:'

/** `maxLength`, `max-length` and `maxlength` alike. */
const normalized = (name: string): string =>
  name.toLowerCase().replaceAll('-', '')

const message = (name: string): string =>
  `\`${name}\` makes the input re-validate a rule Rust owns, and can block a save Rust would take. Send the text; show Rust's refusal. (On a <progress>, <meter> or slider it only shapes the display: allow it with \`<!-- ${escape} why -->\` directly before the element.)`

/** The constraint attributes on `element`, static (`min`) or bound (`:min`, `v-bind:min`). */
const constraintsOn = (element: ElementNode) =>
  element.props.flatMap(prop => {
    const name =
      prop.type === NodeTypes.ATTRIBUTE
        ? prop.name
        : prop.name === 'bind' &&
            prop.arg?.type === NodeTypes.SIMPLE_EXPRESSION &&
            prop.arg.isStatic
          ? prop.arg.content
          : undefined
    return name !== undefined && constraints.has(normalized(name))
      ? [{ name, start: prop.loc.start }]
      : []
  })

/** Whether the sibling before `children[index]`, blank text aside, is the escape comment with a
 *  reason. */
const isAllowed = (children: TemplateChildNode[], index: number): boolean => {
  for (const sibling of children.slice(0, index).reverse()) {
    if (sibling.type === NodeTypes.TEXT && sibling.content.trim() === '') {
      continue
    }
    if (sibling.type !== NodeTypes.COMMENT) return false
    const content = sibling.content.trim()
    return (
      content.startsWith(escape) && content.slice(escape.length).trim() !== ''
    )
  }
  return false
}

const findings: string[] = []

const visit = (file: string, children: TemplateChildNode[]): void => {
  children.forEach((node, index) => {
    if (node.type !== NodeTypes.ELEMENT) return
    if (inputs.has(normalized(node.tag)) && !isAllowed(children, index)) {
      for (const { name, start } of constraintsOn(node)) {
        findings.push(`${file}:${start.line}:${start.column}: ${message(name)}`)
      }
    }
    visit(file, node.children)
  })
}

for (const file of globSync('src/**/*.vue', {
  exclude: ['src/generated/**'],
})) {
  const root = parse(readFileSync(file, 'utf8'), {
    parseMode: 'sfc',
    comments: true,
  })
  for (const block of root.children) {
    if (block.type === NodeTypes.ELEMENT && block.tag === 'template') {
      visit(file, block.children)
    }
  }
}

if (findings.length > 0) {
  console.error(findings.join('\n'))
  console.error(`\n${findings.length} input constraint(s) found.`)
  process.exit(1)
}
