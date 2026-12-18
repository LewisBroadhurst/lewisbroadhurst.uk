# lewisbroadhurst.uk

Lewis Broadhurst's portfolio: projects as case studies, a live shipping record from GitHub, the work timeline and CV.

Astro 7, fully static, with React components rendered at build time (no client JavaScript), Tailwind 4 and `@big-shared/ui`, the
design system shared with StratDeck and Crypto Charts. Hosted on Cloudflare Workers as static assets.

## Run it

```bash
npm install
npm run dev
```

`npm test` (Vitest), `npm run lint`, `npm run typecheck`, `npm run format:check`, `npm run build`. CI runs all five on every
pull request, plus a Cloudflare deploy dry run.

## Where things live

| Path                             | What                                                                          |
| -------------------------------- | ----------------------------------------------------------------------------- |
| `lib/projects.ts`                | The case studies: outcomes, problem, decisions, architecture, what I'd change |
| `lib/experience.ts`              | The work timeline, skills and education. Keep in step with the CV PDF         |
| `public/Lewis_Broadhurst_CV.pdf` | The CV the site links to                                                      |
| `lib/github/`                    | The shipping record: GitHub data shaping (tested) and its loader              |
| `lib/live/`                      | The live fact on each project card (tested shaping, fetched at build)         |
| `lib/og.tsx`                     | Share images for every page, rendered to PNG at build time                    |
| `src/pages/`                     | Routes, page titles and descriptions                                          |
| `src/views/`                     | Each page's body                                                              |
| `public/_redirects`              | Old URLs and where they go                                                    |

## Deploy

`.github/workflows/deploy.yml` builds and deploys to Cloudflare on every push to `main`, and once a day so the shipping record
and the project cards' live facts stay current. It needs these repository secrets:

| Secret                  | What                                                                            |
| ----------------------- | ------------------------------------------------------------------------------- |
| `CLOUDFLARE_API_TOKEN`  | A token with Workers Scripts: Edit                                              |
| `CLOUDFLARE_ACCOUNT_ID` | The Cloudflare account                                                          |
| `SHIPPING_GITHUB_TOKEN` | Read-only GitHub token with access to the private repos. Used as `GITHUB_TOKEN` |

To deploy by hand: `npm run deploy` (signed in with `cf auth login`).

## Environment

| Variable               | Needed for                                                                                                                                                               |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `GITHUB_TOKEN`         | A live shipping record, read at build time. Read-only; needs access to the private repos for their PRs to count. Without it the site uses `data/shipping-snapshot.json`. |
| `PUBLIC_GOOGLE_TAG_ID` | Google Analytics. Optional.                                                                                                                                              |

Refresh the snapshot now and then:

```bash
GITHUB_TOKEN=$(gh auth token) node scripts/refresh-shipping-snapshot.ts
```
