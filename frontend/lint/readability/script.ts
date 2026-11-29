// TypeScript comments from the scanner alone, without a parse: a `/` or `}` is read again as a
// regular expression or a template's continuation from the token before it.

import ts from 'typescript'

import type { Range } from './comments.ts'

const { SyntaxKind } = ts

/** Tokens after which `/` divides; after anything else it starts a regular expression. */
const valueEnds = new Set<ts.SyntaxKind>([
  SyntaxKind.Identifier,
  SyntaxKind.PrivateIdentifier,
  SyntaxKind.NumericLiteral,
  SyntaxKind.BigIntLiteral,
  SyntaxKind.StringLiteral,
  SyntaxKind.RegularExpressionLiteral,
  SyntaxKind.NoSubstitutionTemplateLiteral,
  SyntaxKind.TemplateTail,
  SyntaxKind.CloseParenToken,
  SyntaxKind.CloseBracketToken,
  SyntaxKind.CloseBraceToken,
  SyntaxKind.PlusPlusToken,
  SyntaxKind.MinusMinusToken,
  SyntaxKind.ThisKeyword,
  SyntaxKind.SuperKeyword,
  SyntaxKind.TrueKeyword,
  SyntaxKind.FalseKeyword,
  SyntaxKind.NullKeyword,
])

// Keywords past the reserved and future-reserved words (`type`, `of`, `get`...) can be names.
const isValueEnd = (kind: ts.SyntaxKind): boolean =>
  valueEnds.has(kind) ||
  (kind > SyntaxKind.LastFutureReservedWord && kind <= SyntaxKind.LastKeyword)

/** Comment ranges in `text`, shifted by `offset` (where `text` starts in its file). */
export const findScriptComments = (text: string, offset: number): Range[] => {
  const scanner = ts.createScanner(
    ts.ScriptTarget.Latest,
    false,
    ts.LanguageVariant.Standard,
    text,
  )
  const comments: Range[] = []
  const openBracesPerTemplate: number[] = []
  let previous: ts.SyntaxKind = SyntaxKind.Unknown
  for (
    let kind = scanner.scan();
    kind !== SyntaxKind.EndOfFileToken;
    kind = scanner.scan()
  ) {
    if (
      kind === SyntaxKind.SingleLineCommentTrivia ||
      kind === SyntaxKind.MultiLineCommentTrivia
    ) {
      comments.push({
        start: offset + scanner.getTokenStart(),
        end: offset + scanner.getTokenEnd(),
      })
      continue
    }
    if (
      kind === SyntaxKind.WhitespaceTrivia ||
      kind === SyntaxKind.NewLineTrivia
    ) {
      continue
    }
    const depth = openBracesPerTemplate.length - 1
    if (
      (kind === SyntaxKind.SlashToken ||
        kind === SyntaxKind.SlashEqualsToken) &&
      !isValueEnd(previous)
    ) {
      kind = scanner.reScanSlashToken()
    } else if (kind === SyntaxKind.TemplateHead) {
      openBracesPerTemplate.push(0)
    } else if (kind === SyntaxKind.OpenBraceToken && depth >= 0) {
      openBracesPerTemplate[depth]!++
    } else if (kind === SyntaxKind.CloseBraceToken && depth >= 0) {
      if (openBracesPerTemplate[depth] === 0) {
        kind = scanner.reScanTemplateToken(false)
        if (kind === SyntaxKind.TemplateTail) openBracesPerTemplate.pop()
      } else {
        openBracesPerTemplate[depth]!--
      }
    }
    previous = kind
  }
  return comments
}
