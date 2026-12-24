import playwright from 'eslint-plugin-playwright'
import type { UserConfig } from 'vite-plus'

type LintConfig = NonNullable<UserConfig['lint']>

// Warnings are banned: every rule is either an error or off.
type Rules = Record<string, 'error' | 'off' | ['error', ...unknown[]]>

const rules: Rules = {
  'vite-plus/prefer-vite-plus-imports': 'error',

  curly: ['error', 'all'],
  'import/no-unassigned-import': 'off',
  'import/no-named-as-default-member': 'off',

  'object-shorthand': ['error', 'always', { avoidQuotes: true, ignoreConstructors: false }],
  'no-else-return': ['error', { allowElseIf: false }],
  'prefer-arrow-callback': ['error', { allowNamedFunctions: true }],
  'no-duplicate-imports': ['error', { allowSeparateTypeImports: true }],
  'no-restricted-exports': ['error', { restrictDefaultExports: { direct: true } }],
  'unicorn/prefer-global-this': 'error',

  'typescript/consistent-type-imports': [
    'error',
    { prefer: 'type-imports', fixStyle: 'separate-type-imports' },
  ],
  'typescript/consistent-type-exports': 'error',
  'typescript/method-signature-style': 'error',
  'typescript/no-import-type-side-effects': 'error',

  // Hand-picked rules (whole-category `style`/`restriction` enable was tried and
  // rejected: it turns on rules that ban core language
  // features this codebase relies on — `oxc/no-async-await`, `oxc/no-optional-chaining` —
  // and mutually contradictory ones — `import/no-named-export` vs `import/prefer-default-export`.
  // This list keeps only the genuinely valuable, non-conflicting ones.
  'typescript/no-explicit-any': 'error',
  'typescript/no-non-null-assertion': 'error',
  'typescript/no-dynamic-delete': 'error',
  'typescript/no-empty-object-type': 'error',
  'typescript/no-invalid-void-type': 'error',
  'typescript/no-namespace': 'error',
  'typescript/no-restricted-types': 'error',
  'typescript/non-nullable-type-assertion-style': 'error',
  'typescript/prefer-literal-enum-member': 'error',
  'typescript/promise-function-async': 'error',
  'typescript/use-unknown-in-catch-callback-variable': 'error',
  'typescript/explicit-function-return-type': 'off',
  'typescript/explicit-module-boundary-types': 'error',
  'typescript/explicit-member-accessibility': 'error',
  'typescript/no-require-imports': 'error',
  'typescript/no-var-requires': 'error',
  'typescript/consistent-type-definitions': ['error', 'interface'],

  'unicorn/prefer-node-protocol': 'error',
  'unicorn/prefer-module': 'error',
  'unicorn/prefer-number-properties': 'error',
  'unicorn/prefer-modern-math-apis': 'error',
  'unicorn/no-process-exit': 'error',
  'unicorn/no-abusive-eslint-disable': 'error',
  'unicorn/no-anonymous-default-export': 'error',
  'unicorn/no-length-as-slice-end': 'error',
  'unicorn/no-magic-array-flat-depth': 'error',
  'unicorn/no-document-cookie': 'error',

  'import/no-cycle': 'error',
  'import/no-dynamic-require': 'error',
  'import/no-amd': 'error',
  'import/no-commonjs': 'error',
  'import/no-webpack-loader-syntax': 'error',

  'no-var': 'error',
  'no-implicit-globals': 'error',
  'no-param-reassign': 'error',
  'no-alert': 'error',
  'no-sequences': 'error',
  'no-empty': 'error',
  'no-empty-function': 'error',
  'logical-assignment-operators': 'error',
  complexity: 'error',
  'max-params': ['error', { max: 4 }],

  'oxc/bad-bitwise-operator': 'error',
  'oxc/no-const-enum': 'error',
  'oxc/no-barrel-file': 'error',

  // Type-aware rules (require `options.typeAware`, see below)
  'typescript/no-unnecessary-condition': 'error',
  'typescript/prefer-optional-chain': 'error',
  'typescript/prefer-readonly': 'error',
  'typescript/prefer-string-starts-ends-with': 'error',

  // Picked from the `restriction` category (the whole category is too noisy).
  'no-console': 'error',
  'no-plusplus': 'error',

  'typescript/prefer-readonly-parameter-types': 'off',
  'require-await': 'off',

  // Rules outside the enabled categories, picked one by one: likely mistakes first, then habits
  // the code already follows.
  'prefer-const': 'error',
  'no-unreachable-loop': 'error',
  'no-useless-assignment': 'error',
  'no-template-curly-in-string': 'error',
  'no-return-assign': 'error',
  'no-multi-assign': 'error',
  'no-implicit-coercion': 'error',
  'no-nested-ternary': 'error',
  'no-script-url': 'error',
  'no-new-func': 'error',
  'no-bitwise': 'error',
  'guard-for-in': 'error',
  'default-case': 'error',
  'default-case-last': 'error',
  'no-label-var': 'error',
  'no-extra-label': 'error',
  'no-lone-blocks': 'error',
  'no-useless-computed-key': 'error',
  'no-proto': 'error',
  'no-regex-spaces': 'error',
  'no-div-regex': 'error',
  'prefer-object-has-own': 'error',
  'prefer-object-spread': 'error',
  'prefer-rest-params': 'error',
  'prefer-spread': 'error',
  'prefer-template': 'error',
  'prefer-exponentiation-operator': 'error',
  'prefer-numeric-literals': 'error',
  'prefer-regex-literals': 'error',
  'operator-assignment': 'error',
  'unicode-bom': 'error',
  yoda: 'error',
  'grouped-accessor-pairs': 'error',
  'default-param-last': 'error',
  'func-name-matching': 'error',

  'import/export': 'error',
  'import/no-duplicates': 'error',
  'import/no-mutable-exports': 'error',
  'import/first': 'error',
  'import/newline-after-import': 'error',
  'import/no-named-default': 'error',

  'promise/catch-or-return': 'error',
  'promise/no-nesting': 'error',
  'promise/no-return-in-finally': 'error',
  'promise/no-return-wrap': 'error',
  'promise/param-names': 'error',
  'promise/spec-only': 'error',

  // `string[]`, but `Array<…>` and `ReadonlyArray<…>` around anything longer.
  'typescript/array-type': ['error', { default: 'array-simple' }],
  'typescript/adjacent-overload-signatures': 'error',
  'typescript/ban-tslint-comment': 'error',
  'typescript/class-literal-property-style': 'error',
  'typescript/consistent-generic-constructors': 'error',
  'typescript/consistent-type-assertions': 'error',
  'typescript/dot-notation': 'error',
  'typescript/no-empty-interface': 'error',
  'typescript/no-inferrable-types': 'error',
  'typescript/no-unnecessary-qualifier': 'error',
  'typescript/prefer-find': 'error',
  'typescript/prefer-for-of': 'error',
  'typescript/prefer-function-type': 'error',
  'typescript/prefer-reduce-type-parameter': 'error',
  'typescript/prefer-regexp-exec': 'error',
  'typescript/prefer-return-this-type': 'error',
  'typescript/unified-signatures': 'error',
  'typescript/consistent-indexed-object-style': 'error',

  'unicorn/catch-error-name': 'error',
  'unicorn/consistent-date-clone': 'error',
  'unicorn/consistent-existence-index-check': 'error',
  'unicorn/custom-error-definition': 'error',
  'unicorn/error-message': 'error',
  'unicorn/explicit-timer-delay': 'error',
  'unicorn/throw-new-error': 'error',
  'unicorn/no-useless-iterator-to-array': 'error',
  'unicorn/no-useless-collection-argument': 'error',
  'unicorn/prefer-structured-clone': 'error',
  'unicorn/prefer-negative-index': 'error',
  'unicorn/prefer-includes': 'error',
  'unicorn/prefer-array-index-of': 'error',
  'unicorn/prefer-object-from-entries': 'error',
  'unicorn/prefer-optional-catch-binding': 'error',
  'unicorn/prefer-default-parameters': 'error',
  'unicorn/prefer-keyboard-event-key': 'error',
  'unicorn/prefer-modern-dom-apis': 'error',
  'unicorn/prefer-classlist-toggle': 'error',
  'unicorn/prefer-logical-operator-over-ternary': 'error',
  'unicorn/prefer-response-static-json': 'error',
  'unicorn/require-array-join-separator': 'error',
  'unicorn/no-array-for-each': 'error',
  'unicorn/no-array-reduce': 'error',
  'unicorn/no-array-method-this-argument': 'error',
  'unicorn/switch-case-braces': 'error',
  'unicorn/relative-url-style': 'error',
  'unicorn/number-literal-case': 'error',
  'unicorn/text-encoding-identifier-case': 'error',

  'jsx-a11y/anchor-ambiguous-text': 'error',

  'vitest/no-identical-title': 'error',
  'vitest/no-duplicate-hooks': 'error',
  'vitest/no-test-prefixes': 'error',
  'vitest/no-test-return-statement': 'error',
  'vitest/no-alias-methods': 'error',
  'vitest/no-import-node-test': 'error',
  'vitest/no-mocks-import': 'error',
  'vitest/no-interpolation-in-snapshots': 'error',
  'vitest/no-unneeded-async-expect-function': 'error',
  'vitest/prefer-strict-equal': 'error',
  'vitest/prefer-to-be': 'error',
  'vitest/prefer-to-contain': 'error',
  'vitest/prefer-to-have-length': 'error',
  'vitest/prefer-comparison-matcher': 'error',
  'vitest/prefer-equality-matcher': 'error',
  'vitest/prefer-expect-resolves': 'error',
  'vitest/prefer-spy-on': 'error',
  'vitest/prefer-mock-promise-shorthand': 'error',
  'vitest/prefer-mock-return-shorthand': 'error',
  'vitest/prefer-hooks-in-order': 'error',
  'vitest/prefer-hooks-on-top': 'error',
  'vitest/prefer-todo': 'error',
  'vitest/consistent-test-it': 'error',

  // Functions may be called above where they are written.
  'no-use-before-define': ['error', { functions: false }],
}

export const lintConfig: LintConfig = {
  env: {
    builtin: true,
  },
  ignorePatterns: ['dist', '.astro', '.cloudflare', '.claude'],
  plugins: ['typescript', 'unicorn', 'oxc', 'import', 'jsx-a11y', 'vitest', 'promise'],
  categories: {
    correctness: 'error',
    suspicious: 'error',
    perf: 'error',
    pedantic: 'error',
  },
  jsPlugins: [{ name: 'vite-plus', specifier: 'vite-plus/oxlint-plugin' }],
  rules,
  overrides: [
    {
      // Frameworks and tools load these files through their default export.
      files: ['*.config.ts', '**/*.astro', 'src/env.d.ts'],
      rules: { 'no-restricted-exports': 'off' },
      env: {
        browser: true,
      },
    },
    {
      // A page or a test of one brings in every part of it.
      files: ['**/*.astro', '**/*.test.ts'],
      rules: { 'import/max-dependencies': 'off' },
    },
    {
      // Tests build fixtures and stubs where narrowing assertions and sequential awaits are fine.
      files: ['**/*.test.ts', 'e2e/**', '**/*.spec.ts'],
      rules: {
        'typescript/no-unsafe-type-assertion': 'off',
        'typescript/no-non-null-assertion': 'off',
        'no-await-in-loop': 'off',
        // Async stubs satisfy Promise-returning signatures without awaiting anything.
        'typescript/require-await': 'off',
        'max-lines-per-function': 'off',
      },
    },
    {
      files: ['e2e/**'],
      jsPlugins: ['eslint-plugin-playwright'],
      rules: {
        ...playwright.configs['flat/recommended'].rules,
        // Helpers that assert on a test's behalf.
        'playwright/expect-expect': ['error', { assertFunctionNames: ['expectBelowHeader'] }],
      },
    },
    {
      // Build scripts run one image/file at a time, log to the console and exit with a status code.
      files: ['scripts/**'],
      rules: {
        'no-await-in-loop': 'off',
        'unicorn/no-process-exit': 'off',
        'no-console': 'off',
      },
    },
  ],
  options: {
    typeAware: true,
    typeCheck: true,
    // Some of the plugins' own rules only warn, so this is what makes them fail the check.
    denyWarnings: true,
    reportUnusedDisableDirectives: 'error',
  },
}
