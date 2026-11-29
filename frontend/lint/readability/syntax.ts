import rust from '@ast-grep/lang-rust'
import { Lang, parse, registerDynamicLanguage } from '@ast-grep/napi'
import type { SgNode } from '@ast-grep/napi'

import type { Range } from './comments.ts'

registerDynamicLanguage({ rust })

export const parseCode = (
  language: 'rust' | Lang.TypeScript | Lang.Css,
  text: string,
): SgNode => parse(language, text).root()

// Rust names them `line_comment` and `block_comment`, TypeScript and CSS `comment`.
export const findCommentRanges = (node: SgNode, offset = 0): Range[] =>
  String(node.kind()).endsWith('comment')
    ? [
        {
          start: offset + node.range().start.index,
          end: offset + node.range().end.index,
        },
      ]
    : node.children().flatMap(child => findCommentRanges(child, offset))
