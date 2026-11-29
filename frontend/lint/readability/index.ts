// Readability checks over the app's code: the comment budget, banned words in comments, file and
// folder names and Rust names, and Rust functions named by a verb. Word lists: `lint/words.json`.
// `node lint/readability/index.ts [root]` checks the git repository at `root`, by default this one.

import { readFileSync } from 'node:fs'
import { join } from 'node:path'

import { checkComments, findStyleComments } from './comments.ts'
import type { Range } from './comments.ts'
import { checkPathNames, findRoot, listCheckedFiles } from './files.ts'
import { printFindings } from './report.ts'
import type { Finding } from './report.ts'
import { lexRust } from './rust-lexer.ts'
import { checkRustNames } from './rust.ts'
import { findScriptComments } from './script.ts'
import { findVueComments } from './vue.ts'

const root = process.argv[2] ?? findRoot()
const paths = listCheckedFiles(root)
const findings: Finding[] = checkPathNames(paths)

for (const path of paths) {
  const text = readFileSync(join(root, path), 'utf8')
  let comments: Range[]
  if (path.endsWith('.rs')) {
    const lexed = lexRust(text)
    comments = lexed.comments
    findings.push(...checkRustNames(path, text, lexed.tokens))
  } else if (path.endsWith('.vue')) {
    comments = findVueComments(text)
  } else if (path.endsWith('.css')) {
    comments = findStyleComments(text, 0)
  } else {
    comments = findScriptComments(text, 0)
  }
  findings.push(...checkComments(path, text, comments))
}

printFindings(findings)
