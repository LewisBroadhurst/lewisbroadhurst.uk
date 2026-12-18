import js from '@eslint/js';
import astro from 'eslint-plugin-astro';
import reactHooks from 'eslint-plugin-react-hooks';
import { defineConfig } from 'eslint/config';
import globals from 'globals';
import tseslint from 'typescript-eslint';

export default defineConfig(
	{ ignores: ['dist/', '.astro/', '.cloudflare/', 'node_modules/'] },
	{ languageOptions: { globals: { ...globals.node } } },
	js.configs.recommended,
	tseslint.configs.recommended,
	astro.configs.recommended,
	{ files: ['**/*.tsx'], plugins: { 'react-hooks': reactHooks }, rules: reactHooks.configs.recommended.rules },
);
