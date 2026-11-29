// tempr's own lint rules, for review findings no stock rule catches. Loaded by .oxlintrc.json; oxlint
// runs them on `.ts` files and on the `<script>` blocks of `.vue` files.

/** Names a request number goes by: `lastSaveRequest`, `generation`. */
const requestNumber = /(request|generation)$/i

/** The name a property access or destructured key spells, computed string keys included. */
const keyName = (key, isComputed) =>
  !isComputed && key.type === 'Identifier'
    ? key.name
    : key.type === 'Literal' && typeof key.value === 'string'
      ? key.value
      : undefined

/** The name a counter goes by; a ref's `.value` goes by the ref's name (`saveRequest.value`). */
const nameOf = node => {
  if (node.type === 'Identifier') return node.name
  if (node.type !== 'MemberExpression') return undefined
  const name = keyName(node.property, node.computed)
  return name === 'value' ? (nameOf(node.object) ?? name) : name
}

const isOne = node => node.type === 'Literal' && node.value === 1

const isRequestNumber = node => requestNumber.test(nameOf(node) ?? '')

const counterMessage =
  'A hand-written request counter: use `LatestRequest.next` and `LatestRequest.isLatest` from src/domain/latestRequest.ts.'

const noHandRolledRequestCounter = {
  meta: { type: 'problem' },
  create: context => ({
    BinaryExpression: node => {
      if (
        node.operator === '+' &&
        ((isOne(node.right) && isRequestNumber(node.left)) ||
          (isOne(node.left) && isRequestNumber(node.right)))
      ) {
        context.report({ node, message: counterMessage })
      }
    },
    AssignmentExpression: node => {
      if (node.operator === '+=' && isRequestNumber(node.left)) {
        context.report({ node, message: counterMessage })
      }
    },
    UpdateExpression: node => {
      if (isRequestNumber(node.argument)) {
        context.report({ node, message: counterMessage })
      }
    },
    CallExpression: node => {
      const [first] = node.arguments
      if (
        nameOf(node.callee) === 'increment' &&
        first !== undefined &&
        isRequestNumber(first)
      ) {
        context.report({ node, message: counterMessage })
      }
    },
  }),
}

/** Imports that hide a dependency from a component's props: Vue's own, and the helpers built on it. */
const injectionImports = {
  vue: new Set(['provide', 'inject']),
  '@vueuse/core': new Set([
    'createInjectionState',
    'provideLocal',
    'injectLocal',
  ]),
  'reka-ui': new Set(['createContext']),
}

/** Calls that set up the Options API's `provide`/`inject`. */
const componentDefinitions = new Set(['defineComponent', 'defineOptions'])

const injectionMessage = name =>
  `\`${name}\` hides a dependency from the component's props. Pass it down as a prop, send it up as an event, or share it through a composable or store a module imports explicitly.`

const noProvideInject = {
  meta: { type: 'problem' },
  create: context => ({
    ImportDeclaration: node => {
      const banned = injectionImports[node.source.value]
      if (banned === undefined) return
      for (const specifier of node.specifiers) {
        const name =
          specifier.type === 'ImportSpecifier'
            ? keyName(specifier.imported, false)
            : undefined
        if (name !== undefined && banned.has(name)) {
          context.report({ node: specifier, message: injectionMessage(name) })
        }
      }
    },
    CallExpression: node => {
      // `app.provide(...)`, `vm.inject(...)`.
      if (node.callee.type === 'MemberExpression') {
        const name = keyName(node.callee.property, node.callee.computed)
        if (name === 'provide' || name === 'inject') {
          context.report({ node, message: injectionMessage(name) })
        }
        return
      }
      // `defineComponent({ provide, inject })`, `defineOptions({ inject: [...] })`.
      const [options] = node.arguments
      if (
        !componentDefinitions.has(nameOf(node.callee) ?? '') ||
        options?.type !== 'ObjectExpression'
      ) {
        return
      }
      for (const property of options.properties) {
        const name =
          property.type === 'Property'
            ? keyName(property.key, property.computed)
            : undefined
        if (name === 'provide' || name === 'inject') {
          context.report({ node: property, message: injectionMessage(name) })
        }
      }
    },
  }),
}

export default {
  meta: { name: 'tempr' },
  rules: {
    'no-hand-rolled-request-counter': noHandRolledRequestCounter,
    'no-provide-inject': noProvideInject,
  },
}
