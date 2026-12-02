# @shan-you-mu/core

Shared Astro integration, routes, layouts, schema, taxonomy, and SEO for the five HTML sites.

The site repos are configuration shells. They pass a `site.config.mjs` object into `shanYouMu()` and receive the same page implementations from this package.

## Exports

- `@shan-you-mu/core` — schema, taxonomy, site config helper, content loader
- `@shan-you-mu/core/integration` — Astro integration used by `astro.config.mjs`
- `@shan-you-mu/core/schema` — Zod schemas for stories and images

## Build contract

- `src/schema.ts` is the single schema source. The content repo validates against it; do not maintain a second JSON Schema.
- `src/routes/*.astro` are injected into site repos by `integration.mjs`.
- `src/content.ts` resolves `@shan-you-mu/content` and `@shan-you-mu/images` from the site's `node_modules`.
- `src/styles/global.css` is the shared visual system.
- `.github/workflows/deploy-static.yml` is the reusable deploy workflow called by each site repo.

## Local development

From the workspace root:

```bash
npm install
npm run build:main
npm run build:love
```

Astro 7.4.x requires Node `>=22.23.4`.
