/** The case studies, in the order the home page shows them. */

export type DiagramNode = { title: string; note?: string };
/** A diagram reads left to right (top to bottom on a phone): each stage feeds the next. */
export type DiagramStage = { label: string; nodes: DiagramNode[] };

export type Project = {
	slug: string;
	name: string;
	/** One line on the card and under the title. */
	tagline: string;
	kind: string;
	year: string;
	role: string;
	status: string;
	links: { label: string; href: string }[];
	stack: string[];
	outcomes: string[];
	problem: string[];
	decisions: { title: string; body: string }[];
	diagram: { caption: string; stages: DiagramStage[] };
	differently: string[];
};

export const projects: Project[] = [
	{
		slug: 'stratdeck',
		name: 'StratDeck',
		tagline: 'Stock research for self-directed investors: find the stocks worth a look and learn each one’s story in minutes.',
		kind: 'Product · founder-engineer',
		year: '2026',
		role: 'Solo, from zero to production',
		status: 'Live, early access',
		links: [{ label: 'stratdeck.uk', href: 'https://www.stratdeck.uk' }],
		stack: [
			'Next.js 16',
			'TypeScript',
			'Tailwind 4',
			'Postgres (Neon)',
			'Drizzle',
			'Auth.js',
			'Python',
			'Claude API',
			'Nx',
			'Expo',
			'Vercel',
			'GitHub Actions',
		],
		outcomes: [
			'A daily shortlist of stocks across the US, UK, Europe and Asia, each with its reasons in one line, like “Keeps 22p per £1 of sales; peers 10p”.',
			'Six checks on every stock (trend, growth, profitability, value, analysts, earnings), each a clear pass or watch with the figures behind it.',
			'Weekly AI-written stories on four market themes, every claim tied to a source and every AI-written line labelled.',
			'An iPhone and Android app and three emails a week, all served from the same site.',
		],
		problem: [
			'There’s no shortage of financial data. What’s hard is knowing what matters. Screeners drown a new investor in columns; tips skip the reasons.',
			'StratDeck had to be opinionated enough to say “look at these three today”, and honest enough to show every figure behind that, with its source, in a page someone can read in minutes.',
		],
		decisions: [
			{
				title: 'Pipelines publish, the site only reads',
				body: 'Two Python pipelines run on a schedule: one fetches prices and filings and classifies every stock against its 200-day trend, the other writes the research. They publish to Postgres, and the Next.js site never computes a reading on request, so pages are fast and hosting stays cheap.',
			},
			{
				title: 'One monorepo, one change',
				body: 'The web app, both pipelines, the phone app and the shared packages live in one Nx workspace with data contracts between them. A change to what a pipeline writes lands in the same pull request as the pages that read it.',
			},
			{
				title: 'AI text is held to its sources',
				body: 'Every AI draft is checked against its citations, then read by a second call looking for phrases that claim more than their facts. A draft that fails goes back. Every figure links to SEC EDGAR or Yahoo Finance.',
			},
			{
				title: 'The phone app reads the site’s routes',
				body: 'The Expo app draws what the site’s mobile endpoints return, so a rule like what counts as a pass is written once, on the server, and the app can’t disagree with the site.',
			},
		],
		diagram: {
			caption: 'Scheduled pipelines write; the site and the phone app read.',
			stages: [
				{
					label: 'Sources',
					nodes: [
						{ title: 'Market data', note: 'Prices, fundamentals' },
						{ title: 'SEC EDGAR', note: 'Filings' },
						{ title: 'Claude API', note: 'Research drafts' },
					],
				},
				{
					label: 'Pipelines',
					nodes: [
						{ title: 'Trend board', note: 'Python · 200-day trend, checks' },
						{ title: 'Research', note: 'Python · feed, briefings, stories' },
					],
				},
				{ label: 'Store', nodes: [{ title: 'Postgres', note: 'Neon · Drizzle schema' }] },
				{
					label: 'Readers',
					nodes: [
						{ title: 'Next.js site', note: 'Vercel · pages, share cards, email' },
						{ title: 'Phone app', note: 'Expo · /api/mobile' },
					],
				},
			],
		},
		differently: [
			'Write the data contracts between the pipelines and the site as typed schemas on day one. They grew out of JSON files on disk, and moving to Postgres as the store of record meant untangling those files later.',
			'Put real users on it sooner. The checks and the copy got much sharper once founding users started telling me what they skipped.',
		],
	},
	{
		slug: 'raptor',
		name: 'Raptor',
		tagline: 'A smaller React and router for the browser half of a Next.js site: 51% less JavaScript on StratDeck, with no code changes.',
		kind: 'Open source · package',
		year: '2026',
		role: 'Solo, built with Claude Opus 5.6',
		status: 'Experimental',
		links: [
			{ label: 'GitHub', href: 'https://github.com/LewisBroadhurst/raptor' },
			{ label: 'npm', href: 'https://www.npmjs.com/package/@big-shared/raptor' },
		],
		stack: ['React 19', 'Next.js 16', 'Preact', 'JavaScript', 'React Server Components', 'Playwright', 'GitHub Actions'],
		outcomes: [
			'JavaScript for an average StratDeck page drops from 191 KB to 94 KB gzipped, measured on a production build. The live site still runs React.',
			'Between 21% and 68% less on five open-source Next.js sites, from a small blog to large admin dashboards.',
			'One command to install and one to undo. The site’s own code stays the same.',
			'59 checks compare it with real React in Chromium and WebKit, on every Next.js release from 16.5.',
		],
		problem: [
			'Every Next.js site sends React and Next’s router to the browser before any of its own code. On a light page, that’s most of the JavaScript a visitor downloads.',
			'I wanted to see how much of it a site really needs, without asking anyone to rewrite theirs. That meant copying React’s behaviour closely enough that other people’s components and libraries can’t tell the difference.',
		],
		decisions: [
			{
				title: 'Only the browser half changes',
				body: 'The server and next dev keep the real React. Raptor replaces what visitors download, so pages are still rendered by the code Next was built for, and undoing it is one command and a rebuild.',
			},
			{
				title: 'Start from Preact, write the router',
				body: 'The library is a fork of Preact, taught to read React Server Components and to attach to a page in parts. It’s 16 KB, where the react-dom file it replaces is 73 KB. The router is new, and fetches a built page as one file.',
			},
			{
				title: 'React itself is the spec',
				body: 'Each check runs the same steps on the same site, once with React and once with Raptor, and compares the results. The known gaps, such as view transition animations, are listed in the README.',
			},
			{
				title: 'Tested on sites I didn’t write',
				body: 'A script opens every page of five open-source sites in both versions, presses the controls, follows the links and lists what differs. It runs each week and whenever Raptor’s code changes.',
			},
		],
		diagram: {
			caption: 'The server keeps React; only what the browser downloads changes.',
			stages: [
				{ label: 'Your site', nodes: [{ title: 'Next.js app', note: 'App Router, 16.5 or newer' }] },
				{ label: 'Install', nodes: [{ title: 'npx @big-shared/raptor', note: 'Replaces files inside Next' }] },
				{ label: 'Build', nodes: [{ title: 'next build', note: 'As usual' }] },
				{
					label: 'Runs',
					nodes: [
						{ title: 'Server', note: 'React, unchanged' },
						{ title: 'Browser', note: 'Raptor’s library and router' },
					],
				},
			],
		},
		differently: [
			'Test on other people’s sites sooner. The last two I added found three bugs that my own site and tests had missed, including a crash with React Aria.',
			'Copy Next’s rules for fetching pages ahead from the start. Raptor first fetched every linked page in full, which made one dashboard download more than it did with React.',
		],
	},
	{
		slug: 'in-office',
		name: 'In Office',
		tagline: 'Desk booking and office attendance for hybrid teams: see who’s in before you go in.',
		kind: 'Product · founder-engineer',
		year: '2026',
		role: 'Solo, from zero to production',
		status: 'Live',
		links: [{ label: 'inoffice.uk', href: 'https://inoffice.uk' }],
		stack: [
			'Next.js 16',
			'TypeScript',
			'FastAPI',
			'Postgres',
			'SQLAlchemy 2',
			'Alembic',
			'Tailwind 4',
			'TanStack Query',
			'React Three Fiber',
			'Vercel',
			'GitHub Actions',
		],
		outcomes: [
			'A week view of who’s going in, where and when, for every office and team, with live desk availability per office.',
			'Desk booking in one tap: one booking per person per day, and an office can never go over its capacity.',
			'Private workspaces with owner, admin and member roles, teams linked to offices, and invite links that can be reset or turned off.',
			'Passwordless sign-in with an email code or link, Google or GitHub.',
		],
		problem: [
			'Hybrid teams lose the point of going in when nobody else does. The question each morning is simple, “who’s in today?”, but the answer usually lives in a chat thread or a spreadsheet nobody updates.',
			'In Office had to answer it at a glance, stop an office from being overbooked, and keep each company’s attendance private to its own people.',
		],
		decisions: [
			{
				title: 'The browser only talks to one origin',
				body: 'Next.js serves the pages and proxies /api to FastAPI, so the session cookie is first-party and there is no CORS to configure. Every state-changing request must carry an Origin that matches the site.',
			},
			{
				title: 'The last desk can’t be taken twice',
				body: 'Booking locks the office row in Postgres before counting what’s taken, so two people racing for the last desk can’t both get it. One booking per person per day is a database constraint, not a hope.',
			},
			{
				title: 'Sessions and codes are stored hashed',
				body: 'Sessions are random tokens kept only as SHA-256 hashes, in a __Host- cookie. Sign-in codes expire in 15 minutes with limited attempts, and email links need a click to complete, so mail scanners can’t use them up.',
			},
			{
				title: 'Every query is scoped to a workspace',
				body: 'Each read and write is checked against the workspaces the user belongs to. Asking for someone else’s returns 404, so a workspace can’t be found by guessing its address.',
			},
		],
		diagram: {
			caption: 'The browser talks to Next.js only; FastAPI sits behind its /api proxy.',
			stages: [
				{ label: 'Browser', nodes: [{ title: 'Reader', note: 'Week view, booking, 3D landing page' }] },
				{ label: 'Web', nodes: [{ title: 'Next.js', note: 'Pages, SEO, /api proxy' }] },
				{
					label: 'API',
					nodes: [
						{ title: 'FastAPI', note: 'Auth, workspaces, planning' },
						{ title: 'Email', note: 'Sign-in codes and links' },
					],
				},
				{ label: 'Store', nodes: [{ title: 'Postgres', note: 'SQLAlchemy 2 · Alembic migrations' }] },
			],
		},
		differently: [
			'Run the tests against Postgres, not only in-memory SQLite. The row lock that guards the last desk only exists on Postgres, so the test suite can’t exercise it; today CI only checks that the migrations apply and roll back there.',
			'Write the guides alongside the product. They are the main way new teams find it, and each one is added to the sitemap automatically.',
		],
	},
	{
		slug: 'crypto-charts',
		name: 'Crypto Charts',
		tagline: 'Free live crypto charts with drawing tools, indicators, replay, and Python backtests that run in your own browser.',
		kind: 'Product · open source to read',
		year: '2026',
		role: 'Solo',
		status: 'Live',
		links: [
			{ label: 'cryptocharts.stratdeck.uk', href: 'https://cryptocharts.stratdeck.uk' },
			{ label: 'GitHub', href: 'https://github.com/LewisBroadhurst/cryptocharts' },
		],
		stack: ['Next.js 16', 'TypeScript', 'Lightweight Charts', 'Pyodide', 'Vitest', 'Playwright', 'Vercel', 'GitHub Actions'],
		outcomes: [
			'Live charts straight from Kraken, with drawings, indicators and bar-by-bar replay.',
			'Backtests written in Python, with numpy, that run in the reader’s own browser: no server cost, no queue.',
			'Sign in with StratDeck to keep layouts, drawings and scripts across devices, without this site ever holding a secret.',
			'Every coin’s link unfurls into its own share card.',
		],
		problem: [
			'Charting sites keep backtesting behind a paid server, because running a stranger’s code is a cost and a security risk.',
			'The aim was a free site with no running costs that could still run anyone’s Python safely, and stay within the exchanges’ terms and the UK’s crypto promotion rules.',
		],
		decisions: [
			{
				title: 'The browser talks straight to the exchange',
				body: 'History and live bars come from Kraken’s public APIs in the reader’s browser. No server, no database and no API keys, so the first version had no secrets at all.',
			},
			{
				title: 'Python runs in a sandbox with its own origin',
				body: 'Backtests run in Pyodide inside a frame served from its own origin, with a content security policy that lets it load Pyodide from this site and reach nothing else. A script can’t touch the page, its storage or the network.',
			},
			{
				title: 'Sign in with StratDeck, holding nothing',
				body: 'The browser calls StratDeck directly with StratDeck’s own session cookie, which this site never sees. Accounts come for free and there is no key here to leak.',
			},
			{
				title: 'Checked the terms before writing code',
				body: 'A short first phase read each exchange’s market-data terms and measured their history depth. Coinbase stays locked in the menu until it agrees to its prices being shown, and nothing on the site nudges anyone to trade.',
			},
		],
		diagram: {
			caption: 'Everything runs in the reader’s browser; Vercel only serves files.',
			stages: [
				{ label: 'Exchange', nodes: [{ title: 'Kraken', note: 'REST history · WebSocket live' }] },
				{
					label: 'Reader’s browser',
					nodes: [
						{ title: 'Chart workspace', note: 'Indicators, drawings, replay' },
						{ title: 'Sandboxed frame', note: 'Pyodide + numpy · own origin, strict CSP' },
					],
				},
				{
					label: 'Services',
					nodes: [
						{ title: 'StratDeck', note: 'Account · saved workspace' },
						{ title: 'Vercel', note: 'Static pages, share cards' },
					],
				},
			],
		},
		differently: [
			'Design the exchange interface around paging back years of history from the start. Kraken returns only the last 720 bars per interval, which backtests feel first.',
			'Extract the shared UI package before copying StratDeck’s chart components across, not after. Two copies drifted within weeks.',
		],
	},
	{
		slug: 'big-shared-ui',
		name: '@big-shared/ui',
		tagline: 'The design tokens and UI primitives that make StratDeck, Crypto Charts and this site look like one family.',
		kind: 'Design system · package',
		year: '2026',
		role: 'Solo',
		status: 'In use by StratDeck and this site',
		links: [{ label: 'npm', href: 'https://www.npmjs.com/package/@big-shared/ui' }],
		stack: ['Tailwind 4', 'CSS custom properties', 'React 19', 'TypeScript', 'class-variance-authority', 'Radix Slot'],
		outcomes: [
			'One palette change is one edit, picked up by every site that uses it. Crypto Charts is moving onto it next.',
			'Seventeen entry points (button, card, dialog, popover, tooltip and their styles), each importable on its own.',
			'This site is built on it: the colours, type scale and the buttons and cards you’re looking at come from the package.',
		],
		problem: [
			'Crypto Charts started by copying StratDeck’s components, and the two copies began to drift: a fixed tooltip here, a different grey there.',
			'A third site on the way meant a third copy unless the look became a package with one source of truth.',
		],
		decisions: [
			{
				title: 'Tokens are CSS variables, mapped into Tailwind',
				body: 'Colours live once as CSS custom properties and reach Tailwind through an inline theme, so utilities resolve to the variables rather than copying their values, and a token can be redefined further down the tree.',
			},
			{
				title: 'Scales are closed',
				body: 'Each scale (type, leading, tracking, radius, shadow) is cleared and given only its steps, so a class off the scale draws nothing, and a lint rule flags one-off values. The look can’t drift by accident.',
			},
			{
				title: 'Shipped as TypeScript source',
				body: 'No build step: apps list it in transpilePackages and compile it with their own code, so a change is tested in StratDeck the moment it’s made.',
			},
			{
				title: 'Dark only, on purpose',
				body: 'Neither app has a light mode, so there is no second set of values to keep in step. A light theme would redefine the same names under one selector.',
			},
		],
		diagram: {
			caption: 'Built in StratDeck’s workspace; every other site installs it.',
			stages: [
				{ label: 'Source', nodes: [{ title: 'packages/ui', note: 'theme.css tokens · primitives' }] },
				{
					label: 'Delivery',
					nodes: [
						{ title: 'Workspace link', note: 'StratDeck, instantly' },
						{ title: 'npm', note: '@big-shared/ui' },
					],
				},
				{
					label: 'Sites',
					nodes: [
						{ title: 'StratDeck', note: 'stratdeck.uk' },
						{ title: 'Crypto Charts', note: 'Moving over next' },
						{ title: 'This portfolio', note: 'Tailwind 4' },
					],
				},
			],
		},
		differently: [
			'Start the package the day a second app copies a component. By the time I extracted it, Crypto Charts had its own copies of a dozen primitives to unwind.',
			'Add a live showcase page alongside the package from the start, so a change can be reviewed visually rather than only in the apps.',
		],
	},
	{
		slug: 'acropolis-rising',
		name: 'Acropolis Rising',
		tagline: 'A browser city-builder set in ancient Greece. Nothing to install: open it and play.',
		kind: 'Game',
		year: '2026',
		role: 'Solo',
		status: 'Playable',
		links: [
			{ label: 'Play it', href: 'https://lewisbroadhurst.github.io/acropolis-rising/' },
			{ label: 'GitHub', href: 'https://github.com/LewisBroadhurst/acropolis-rising' },
		],
		stack: ['React', 'TypeScript', 'Canvas', 'Vite', 'Vitest', 'GitHub Pages'],
		outcomes: [
			'A playable city-builder: lay out a city on a tile map, feed and house its people, run its industries and win the gods’ favour.',
			'Your city saves in the browser, so there’s no account and nothing to download.',
			'CI checks formatting, lint, types and tests on every push, and main publishes itself to GitHub Pages.',
		],
		problem: [
			'This was my first project built with an agentic workflow. The question was whether an agent-driven loop could ship something with real state and rules, not just pages.',
			'A city-builder is a hard test: dozens of interacting rules (paths, food delivery, housing growth, workers), a game loop, and a save file that has to survive changes.',
		],
		decisions: [
			{
				title: 'A pure simulation core',
				body: 'Map generation, the random number generator, the tick loop, pathing and saving are plain TypeScript, covered by unit tests, with a single hook connecting them to the UI. The rules can be changed and checked without a browser.',
			},
			{
				title: 'A thin UI over it',
				body: 'React draws the side panels and a canvas draws the map; neither holds game rules. That split is what made it safe to let an agent work on either half.',
			},
			{
				title: 'Seeded randomness',
				body: 'Maps and events come from a seeded generator, so a bug report is reproducible and a test can pin an exact map.',
			},
			{
				title: 'Saves that refuse to load blindly',
				body: 'A save is versioned and every field is validated on load, so a save from an older version of the game is rejected cleanly instead of corrupting a city.',
			},
		],
		diagram: {
			caption: 'The rules know nothing about React; the UI knows nothing about the rules.',
			stages: [
				{
					label: 'Simulation',
					nodes: [
						{ title: 'Game core', note: 'Map, RNG, tick loop, pathing' },
						{ title: 'Save', note: 'Versioned, validated, local storage' },
					],
				},
				{ label: 'Bridge', nodes: [{ title: 'useGame hook', note: 'Ticks the core, hands state to the view' }] },
				{
					label: 'View',
					nodes: [
						{ title: 'Canvas renderer', note: 'Tiles, walkers, carts' },
						{ title: 'React panels', note: 'Palette, city readout' },
					],
				},
			],
		},
		differently: [
			'Write the game’s rules down as a spec before the first prompt. The agent was fastest when the rules were explicit, and slowest when it had to guess what “food reaches a house” meant.',
			'Start it in its own repo. It began inside a shared Nx workspace and had to be split out once it became a real project.',
		],
	},
];

export const getProject = (slug: string) => projects.find(p => p.slug === slug);
