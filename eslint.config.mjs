import js from '@eslint/js';
import { defineConfig, globalIgnores } from 'eslint/config';
import globals from 'globals';
import tseslint from 'typescript-eslint';

export default defineConfig([
    // the webpack configs carry inline rule comments for eslint-plugin-import, which is not installed
    globalIgnores(['dist/', 'webpack.*.js']),
    js.configs.recommended,
    tseslint.configs.recommended,
    {
        languageOptions: {
            globals: globals.browser,
            parserOptions: {
                jsxPragma: 'h',
            },
        },
        rules: {
            '@typescript-eslint/no-empty-object-type': ['error', { allowInterfaces: 'with-single-extends' }],
            // a destructured name left unused on purpose omits it from the rest object
            '@typescript-eslint/no-unused-vars': ['error', { ignoreRestSiblings: true }],
            // older code casts the Kaltura globals to any where their shipped types fall short
            '@typescript-eslint/no-explicit-any': 'warn',
        },
    },
]);
