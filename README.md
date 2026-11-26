# Postgres Hacking

Public workbench for the [Hacking Postgres](https://www.youtube.com/playlist?list=PLH8y1BNPAKjKDdJA7sDmFWUkbbYux3TRz) sessions: responsible agentic hacking, progress, blockers, TODOs, videos, patches, pgsql-hackers threads, and CommitFest entries.

We use AI agents heavily, then inspect the relevant code paths, reproduce the problem, test the ugly edges, and take full responsibility for the result. GitHub and GitLab forks are useful for pre-review; PostgreSQL patches are submitted to pgsql-hackers, with CommitFest used in addition for tracking and review.

## Local development

```sh
npm install
npm run dev
```

The production build is static:

```sh
npm run build
```

## Data

- `src/data/sessions.ts` — session and artifact index
- `src/data/work.ts` — active work lines, lifecycle states, blockers, and next steps
- `TODO` — the entire TODO list, deliberately kept as plain text

## Deployment

GitHub Actions deploys `dist/` to GitHub Pages. The custom domain is declared in `public/CNAME` as `hacking.postgres.tv`.

## Community

Join <https://t.me/postgres_hacking>.

## Social previews and discovery

Every production build generates 1200 × 630 PNG social cards and complete
Open Graph / Twitter image metadata for every canonical page. Existing local
session covers are preserved without cropping; other pages receive branded
cards based on their current titles. Images use content-hashed URLs so changed
artwork gets a new URL. No remote thumbnail service is needed during builds.

`scripts/check-social.mjs` validates every page's image reference, card metadata,
and actual PNG dimensions. Preview production cards with `npm run build` followed
by `npm run preview`; the development server does not run post-build generators.

The same build regenerates `robots.txt`, `sitemap.xml`, and `llms.txt`. Additions,
edits, and deletions in site content therefore require no manual index or card
maintenance. Social platforms may cache previews of already-shared URLs.

The bundled Postgres elephant artwork comes from the
[official PostgreSQL wiki](https://wiki.postgresql.org/images/a/a4/PostgreSQL_logo.3colors.svg).
PostgreSQL and the elephant logo are trademarks of the PostgreSQL Community
Association of Canada; their use here identifies the subject of this community site.
