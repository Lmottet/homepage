import routerPlugin from '@tanstack/eslint-plugin-router';

import eslintReact from '@eslint-react/eslint-plugin';
import eslint from '@eslint/js';
import prettier from 'eslint-plugin-prettier/recommended';
import reactHooks from 'eslint-plugin-react-hooks';
import sonarjs from 'eslint-plugin-sonarjs';
import unicorn from 'eslint-plugin-unicorn';
import { defineConfig, globalIgnores } from 'eslint/config';
import tseslint from 'typescript-eslint';

export default defineConfig([
  globalIgnores([
    'dist/**',
    'node_modules/**',
    '.wrangler/**',
    '.tanstack/**',
    '.claude/**',
    '.playwright-mcp/**',
    'src/routeTree.gen.ts',
    'src/paraglide/**',
    '*.config.*',
  ]),

  eslint.configs.recommended,
  reactHooks.configs.flat.recommended,
  unicorn.configs.recommended,
  sonarjs.configs.recommended,

  ...routerPlugin.configs['flat/recommended'],

  ...tseslint.configs.strictTypeChecked,
  ...tseslint.configs.stylisticTypeChecked,

  {
    files: ['**/*.{ts,tsx}'],
    extends: [eslintReact.configs['recommended-type-checked'], eslintReact.configs['disable-conflict-eslint-plugin-react-hooks']],
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
    rules: {
      '@typescript-eslint/only-throw-error': [
        'error',
        {
          allow: [{ from: 'package', package: '@tanstack/router-core', name: 'Redirect' }],
        },
      ],
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/no-unsafe-assignment': 'error',
      '@typescript-eslint/no-unsafe-call': 'error',
      '@typescript-eslint/no-unsafe-member-access': 'error',
      '@typescript-eslint/no-unsafe-return': 'error',
      '@typescript-eslint/no-misused-promises': ['error', { checksVoidReturn: false }],
      '@typescript-eslint/no-floating-promises': ['error', { ignoreVoid: true }],
      '@typescript-eslint/restrict-template-expressions': ['error', { allowNumber: true }],
      '@typescript-eslint/switch-exhaustiveness-check': 'error',
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],

      'unicorn/filename-case': 'off',
      'unicorn/no-null': 'off',
      'unicorn/no-array-reduce': 'off',
      'unicorn/switch-case-braces': 'off',
      'unicorn/number-literal-case': 'off',
      'unicorn/prefer-module': 'off',
      'unicorn/prevent-abbreviations': 'off',
      'unicorn/prefer-iterator-to-array': 'off',
      'unicorn/prefer-iterator-helpers': 'off',
      'unicorn/name-replacements': 'off',
      'unicorn/single-line-block-comment-style': 'off',
      'unicorn/no-top-level-side-effects': 'off',

      'sonarjs/todo-tag': 'warn',
      'sonarjs/no-commented-code': 'warn',
      'sonarjs/function-return-type': 'warn',

      'no-restricted-syntax': [
        'error',
        {
          selector: 'TSEnumDeclaration',
          message: 'Enums are discouraged. Prefer union types or `as const`.',
        },
      ],
    },
  },

  {
    files: ['**/*.ts'],
    rules: {
      'unicorn/filename-case': [
        'warn',
        {
          case: 'kebabCase',
          checkDirectories: false,
          ignore: [/^use[A-Z]/],
        },
      ],
    },
  },
  {
    files: ['scripts/**/*.ts', 'site-check/**/*.ts'],
    rules: {
      'unicorn/no-process-exit': 'off',
    },
  },
  {
    files: ['**/*.tsx'],
    ignores: ['**/routes/**', 'src/router.tsx'],
    rules: {
      'unicorn/filename-case': [
        'error',
        {
          case: 'pascalCase',
          checkDirectories: false,
          ignore: [/^use[A-Z]/],
        },
      ],
    },
  },

  prettier,
  {
    rules: {
      'prettier/prettier': 'warn',
    },
  },
]);
