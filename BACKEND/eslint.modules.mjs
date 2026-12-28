// @ts-check
import tseslint from 'typescript-eslint';

/**
 * A module reads the tables of another one through its service. Only entities import each other, for their relations.
 * `npm run lint:modules` checks this rule alone, and so does CI.
 */
export default tseslint.config({
  files: ['src/{modules,common}/**/*.ts'],
  ignores: ['src/modules/*/entities/**'],
  languageOptions: { parser: tseslint.parser },
  plugins: { '@typescript-eslint': tseslint.plugin },
  rules: {
    '@typescript-eslint/no-restricted-imports': [
      'error',
      {
        patterns: [
          {
            regex: '^(\\.\\./|src/).+/entities/',
            allowTypeImports: true,
            message: 'Call the service of that module. For a type, write "import type".',
          },
        ],
      },
    ],
  },
});
