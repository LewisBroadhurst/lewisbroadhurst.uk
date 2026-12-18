// @ts-check
import { fileURLToPath } from 'node:url';

import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'astro/config';

// A fully static site: every page is built ahead of time and served from Cloudflare as static assets.
// The live data (shipping record, project facts) is refreshed by a scheduled rebuild; see .github/workflows/deploy.yml.
export default defineConfig({
	site: 'https://lewisbroadhurst.uk',
	output: 'static',
	trailingSlash: 'never',
	// /experience.html rather than /experience/index.html, so Cloudflare serves /experience without a trailing slash.
	build: { format: 'file' },
	integrations: [react()],
	vite: {
		plugins: [tailwindcss()],
		resolve: { alias: { '@': fileURLToPath(new URL('.', import.meta.url)) } },
		// @big-shared/ui ships TypeScript source.
		ssr: { noExternal: ['@big-shared/ui'] },
	},
});
