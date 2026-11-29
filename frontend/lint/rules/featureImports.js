// `tempr/feature-imports`: a screen lives in `src/features/<feature>/`, is reached only through its
// route in `src/router.ts`, and never reaches into another feature or the app root.
import path from 'node:path'

const sourceRoot = path.resolve(import.meta.dirname, '../../src')

/** The app root's files, as an import names them from the folder holding `features/`. */
const rootFiles = new Set(['App.vue', 'main', 'main.ts', 'router', 'router.ts'])

const anotherFeature =
  'a feature never imports another feature; share through src/domain or src/components'
const appRoot = 'a feature never imports the app root'
const outsideFeatures =
  'only src/router.ts imports features: a feature is reached through its route'

/** Where a file under src/ sits: the folder holding `features/`, the feature, the rest of the path. */
const locateFile = file => {
  const parts = path.relative(sourceRoot, file).split(path.sep)
  if (parts[0] === '..' || path.isAbsolute(parts[0])) return undefined
  const at = parts.indexOf('features')
  if (at === -1 || at + 1 >= parts.length) return { feature: undefined }
  return {
    root: path.join(sourceRoot, ...parts.slice(0, at)),
    feature: parts[at + 1],
  }
}

/** The file an import names, for relative and `@/` imports; packages resolve to nothing. */
const resolveSource = (importer, source) => {
  if (source.startsWith('.'))
    return path.resolve(path.dirname(importer), source)
  if (source.startsWith('@/')) return path.join(sourceRoot, source.slice(2))
  return undefined
}

const findProblem = (importer, target) => {
  const from = locateFile(importer)
  const to = locateFile(target)
  if (from === undefined || to === undefined) return undefined
  if (from.feature !== undefined) {
    if (
      to.feature !== undefined &&
      to.root === from.root &&
      to.feature !== from.feature
    ) {
      return anotherFeature
    }
    return rootFiles.has(path.relative(from.root, target)) ? appRoot : undefined
  }
  if (to.feature === undefined) return undefined
  return importer === path.join(to.root, 'router.ts')
    ? undefined
    : outsideFeatures
}

export const featureImports = {
  meta: { type: 'problem' },
  create: context => {
    const importer = path.resolve(context.filename)
    const checkSource = node => {
      const source = node.source
      if (source?.type !== 'Literal' || typeof source.value !== 'string') return
      const target = resolveSource(importer, source.value)
      const message = target && findProblem(importer, target)
      if (message) context.report({ node: source, message })
    }
    return {
      ImportDeclaration: checkSource,
      ExportNamedDeclaration: checkSource,
      ExportAllDeclaration: checkSource,
      ImportExpression: checkSource,
    }
  },
}
