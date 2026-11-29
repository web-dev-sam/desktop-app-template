import { execFileSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { join } from 'node:path'

import { findBannedInName } from '../words.ts'
import type { Finding } from './report.ts'

const codeFolders = ['crates/', 'src-tauri/src/', 'frontend/src/']

const gitOptions = { encoding: 'utf8', maxBuffer: 1 << 28 } as const

export const findRoot = (): string =>
  execFileSync('git', ['rev-parse', '--show-toplevel'], gitOptions).trim()

const isChecked = (path: string): boolean =>
  (path.startsWith('crates/') && path.endsWith('.rs')) ||
  (path.startsWith('src-tauri/src/') && path.endsWith('.rs')) ||
  (path.startsWith('frontend/src/') &&
    !path.startsWith('frontend/src/generated/') &&
    !path.endsWith('.d.ts') &&
    /\.(ts|vue|css)$/.test(path))

/** Paths relative to `root` of the files git tracks or would track, deleted ones aside. */
export const listCheckedFiles = (root: string): string[] =>
  [
    ...new Set(
      execFileSync(
        'git',
        [
          '-C',
          root,
          'ls-files',
          '-z',
          '--cached',
          '--others',
          '--exclude-standard',
        ],
        gitOptions,
      ).split('\0'),
    ),
  ]
    .filter(path => isChecked(path) && existsSync(join(root, path)))
    .sort()

/** Each banned word once per file or folder, reported at that file or folder. */
export const checkPathNames = (paths: string[]): Finding[] => {
  const seen = new Set<string>()
  const findings: Finding[] = []
  for (const path of paths) {
    const folder = codeFolders.find(prefix => path.startsWith(prefix))
    if (folder === undefined) continue
    const segments = path.slice(folder.length).split('/')
    segments.forEach((segment, position) => {
      const named = folder + segments.slice(0, position + 1).join('/')
      for (const { word, hint } of findBannedInName(segment)) {
        const key = `${named}\0${word}`
        if (seen.has(key)) continue
        seen.add(key)
        findings.push({
          path: named,
          line: 0,
          message: `"${word}" in a file or folder name; ${hint}`,
        })
      }
    })
  }
  return findings
}
