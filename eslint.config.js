import js from '@eslint/js';
import { defineConfig, globalIgnores } from 'eslint/config';
import jsxA11y from 'eslint-plugin-jsx-a11y';
import reactHooks from 'eslint-plugin-react-hooks';
import globals from 'globals';
import tseslint from 'typescript-eslint';
import logicalClasses from './eslint-rules/logical-classes.js';

export default defineConfig(
  globalIgnores([
    'out/',
    'dist/',
    'site/dist/',
    'site/.astro/',
    'test-results/',
    'playwright-report/',
  ]),
  js.configs.recommended,
  {
    files: ['**/*.{ts,tsx}'],
    extends: [tseslint.configs.recommendedTypeChecked],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.web.json'],
        tsconfigRootDir: import.meta.dirname,
      },
    },
    rules: {
      '@typescript-eslint/consistent-type-imports': 'error',
      '@typescript-eslint/switch-exhaustiveness-check': 'error',
    },
  },
  {
    // Only the browse guard makes a `GuardedCall` (voice rule V-1): a type assertion to it
    // anywhere else would let an unchecked call reach the browser. Caught: `as GuardedCall`,
    // `<GuardedCall>x`, qualified (`as browse.GuardedCall`), `import('..').GuardedCall`, and
    // GuardedCall inside a larger asserted type (`as GuardedCall[]`). A type alias of it is not.
    files: ['**/*.{ts,tsx}'],
    ignores: ['src/main/harness/guards/browse.ts', 'src/renderer/**'],
    rules: {
      'no-restricted-syntax': [
        'error',
        {
          selector:
            ':matches(TSAsExpression, TSTypeAssertion) :matches(TSTypeReference[typeName.name="GuardedCall"], TSTypeReference[typeName.right.name="GuardedCall"], TSImportType[qualifier.name="GuardedCall"], TSImportType[qualifier.right.name="GuardedCall"])',
          message:
            'Only guards/browse.ts makes a GuardedCall: use checkAction, readCall or openCall.',
        },
      ],
    },
  },
  {
    // Where the browser is driven (the MCP client, the guards and the graphs that hold the browser), a blanket assertion could hide an unchecked call from the
    // type that `AgentBrowser.call` takes (V-1): no `as any`, `as never` or `as unknown as`.
    files: [
      'src/main/mcp/**/*.ts',
      'src/main/harness/guards/**/*.ts',
      'src/main/harness/graphs/apply.ts',
      'src/main/harness/graphs/context.ts',
    ],
    ignores: ['src/main/harness/guards/browse.ts'],
    rules: {
      'no-restricted-syntax': [
        'error',
        {
          selector:
            ':matches(TSAsExpression, TSTypeAssertion) :matches(TSTypeReference[typeName.name="GuardedCall"], TSTypeReference[typeName.right.name="GuardedCall"], TSImportType[qualifier.name="GuardedCall"], TSImportType[qualifier.right.name="GuardedCall"])',
          message:
            'Only guards/browse.ts makes a GuardedCall: use checkAction, readCall or openCall.',
        },
        {
          selector:
            'TSAsExpression[typeAnnotation.type=/^TS(Any|Never)Keyword$/], TSTypeAssertion[typeAnnotation.type=/^TS(Any|Never)Keyword$/], TSAsExpression[expression.type="TSAsExpression"][expression.typeAnnotation.type="TSUnknownKeyword"]',
          message:
            'No `as any`, `as never` or `as unknown as` where the browser is driven: it could hide an unchecked call (V-1).',
        },
      ],
    },
  },
  { files: ['**/*.js', '**/*.mjs'], languageOptions: { globals: globals.node } },
  {
    files: ['src/main/jobs/in-page.js'],
    languageOptions: { globals: { document: 'readonly', Readability: 'readonly' } },
  },
  {
    files: ['src/renderer/**/*.tsx'],
    extends: [jsxA11y.flatConfigs.strict, reactHooks.configs.flat['recommended-latest']],
    plugins: { local: { rules: { 'logical-classes': logicalClasses } } },
    languageOptions: { globals: globals.browser },
    rules: {
      'local/logical-classes': 'error',
      'no-restricted-syntax': [
        'error',
        {
          selector: 'JSXText[value=/[A-Za-z]/]',
          message: 'Interface text must come from t().',
        },
        {
          selector:
            'JSXAttribute[name.name=/^(aria-label|aria-description|alt|title|placeholder)$/] > Literal[value=/[A-Za-z]/]',
          message: 'Interface text must come from t().',
        },
      ],
    },
  },
  {
    files: ['src/renderer/**/*.{ts,tsx}', 'src/preload/**/*.ts', 'src/shared/**/*.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [{ group: ['node:*', '**/main/**', '**/worker/**'], message: 'No Node here.' }],
        },
      ],
    },
  },
);
