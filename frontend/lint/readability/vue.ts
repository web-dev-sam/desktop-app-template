import compilerDom from '@vue/compiler-dom'
import type { RootNode, TemplateChildNode } from '@vue/compiler-dom'
import compilerSfc from '@vue/compiler-sfc'

import { findStyleComments } from './comments.ts'
import type { Range } from './comments.ts'
import { findScriptComments } from './script.ts'

const { NodeTypes } = compilerDom

const collectMarkupComments = (
  nodes: (RootNode | TemplateChildNode)[],
  comments: Range[],
): void => {
  for (const node of nodes) {
    if (node.type === NodeTypes.COMMENT) {
      comments.push({ start: node.loc.start.offset, end: node.loc.end.offset })
    } else if (
      node.type === NodeTypes.ROOT ||
      node.type === NodeTypes.ELEMENT
    ) {
      collectMarkupComments(node.children, comments)
    }
  }
}

/** Comments in a single-file component: `<script>` and `<style>` blocks, and HTML comments. */
export const findVueComments = (text: string): Range[] => {
  const { descriptor } = compilerSfc.parse(text, { ignoreEmpty: false })
  const comments: Range[] = []
  for (const block of [descriptor.script, descriptor.scriptSetup]) {
    if (block === null) continue
    comments.push(...findScriptComments(block.content, block.loc.start.offset))
  }
  for (const block of descriptor.styles) {
    comments.push(...findStyleComments(block.content, block.loc.start.offset))
  }
  const root = compilerDom.parse(text, { parseMode: 'sfc', comments: true })
  collectMarkupComments([root], comments)
  return comments
}
