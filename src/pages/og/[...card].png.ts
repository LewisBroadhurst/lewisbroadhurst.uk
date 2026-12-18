import type { APIRoute, GetStaticPaths } from 'astro';

import { shareImage } from '@/lib/og';
import { projects } from '@/lib/projects';

type Card = { eyebrow: string; title: string; subtitle?: string };

/** One share card per page, keyed by its path under /og/. */
const cards: Record<string, Card> = {
	home: {
		eyebrow: 'Portfolio',
		title: 'Lewis Broadhurst',
		subtitle: 'Trading and portfolio tools at Citi, Vanguard and Mahi Markets. Founder-engineer of StratDeck.',
	},
	experience: {
		eyebrow: 'Experience',
		title: 'Citi · Vanguard · Mahi Markets',
		subtitle: 'Four years building tools for traders and portfolio managers.',
	},
	'how-i-build': {
		eyebrow: 'How I build',
		title: 'A product’s worth of output, from one engineer',
		subtitle: 'Specs, parallel Claude Code sessions, a pull request per feature, CI that decides.',
	},
	'work-with-me': {
		eyebrow: 'Work with me',
		title: 'Mentoring, lessons and websites',
		subtitle: 'A small amount of outside work, by arrangement.',
	},
	...Object.fromEntries(projects.map(p => [`projects/${p.slug}`, { eyebrow: 'Case study', title: p.name, subtitle: p.tagline }])),
};

export const getStaticPaths = (() => Object.entries(cards).map(([card, props]) => ({ params: { card }, props }))) satisfies GetStaticPaths;

export const GET: APIRoute = ({ props }) => shareImage(props as Card);
