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
    // anywhere else would let an unchecked call reach the browser.
    files: ['**/*.{ts,tsx}'],
    ignores: ['src/main/harness/guards/browse.ts', 'src/renderer/**'],
    rules: {
      'no-restricted-syntax': [
        'error',
        {
          selector:
            ':matches(TSAsExpression, TSTypeAssertion) > .typeAnnotation TSTypeReference[typeName.name="GuardedCall"], :matches(TSAsExpression, TSTypeAssertion) > TSTypeReference.typeAnnotation[typeName.name="GuardedCall"]',
          message:
            'Only guards/browse.ts makes a GuardedCall: use checkAction, readCall or openCall.',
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
