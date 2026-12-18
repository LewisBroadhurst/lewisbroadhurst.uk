import { defineConfig } from 'cf/config';

// A static-assets-only Worker: `npm run deploy` builds with Astro and uploads ./dist.
export default defineConfig({
	worker: {
		name: 'lewisbroadhurst-uk',
		compatibilityDate: '2026-12-18',
		domains: ['lewisbroadhurst.uk'],
		assets: { htmlHandling: 'auto-trailing-slash', notFoundHandling: '404-page' },
	},
});
