---
title: Hosting
description: Choosing a host and browser editing (CMS).
order: 6
tags: [guide, hosting]
date: 2026-12-28
updated: 2026-12-28
stableId: 3e0ade87-b7e4-4fcb-9369-4136911fc95a
---
snsn-wiki is a purely static site. Any host that can serve the build output `dist/` works.

## Common contract
- Build: `npm ci && npm run build`, output: `dist/`, Node `>=22.23.4`
- Always set the `SITE_URL` environment variable (your site's origin). Without it, canonical / OGP / sitemap are wrong
- For subpath hosting (such as GitHub Pages project pages), also set `BASE_PATH`

## Candidates
The repository's `docs/hosting/` has guides and configuration templates for Cloudflare / GitHub Pages / Netlify / Vercel / Azure Static Web Apps. The default recommendation is Cloudflare (Workers Static Assets), for its balance of bandwidth, PR previews, and co-located auth proxy.

| Aspect | Cloudflare | GitHub Pages | Netlify | Vercel | Azure SWA |
|---|---|---|---|---|---|
| PR previews | Standard | None | Standard | Standard | Standard |
| `public/_headers` | Works | No | Works | No | No |
| Access control | Access | No | Paid | Paid | Built-in auth |

Templates ship in a disabled state. Follow your chosen host's guide to copy them and replace placeholders with your values.

## Browser editing (CMS)
Sveltia CMS lets you edit articles from the browser. The auth route can be chosen independently of the hosting provider. See `docs/hosting/cms-auth.md`. Edits land as Git commits/PRs, so review-based workflows also work.

## Note
Do not commit user-specific values such as real domains or tokens; pass them via environment variables and secrets.
