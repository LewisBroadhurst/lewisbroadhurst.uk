import type { APIRoute } from 'astro';

import { projects } from '@/lib/projects';
import { SITE_URL } from '@/lib/site';

const paths = ['', '/experience', '/how-i-build', '/work-with-me', ...projects.map(p => `/projects/${p.slug}`)];

export const GET: APIRoute = () => {
	const urls = paths
		.map(
			path =>
				`<url>\n<loc>${SITE_URL}${path}</loc>\n<changefreq>weekly</changefreq>\n<priority>${path === '' ? 1 : 0.7}</priority>\n</url>`,
		)
		.join('\n');
	return new Response(
		`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
		{
			headers: { 'Content-Type': 'application/xml' },
		},
	);
};
