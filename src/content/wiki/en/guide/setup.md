---
title: Setup
description: How to run snsn-wiki locally and publish it.
order: 1
tags: [guide, setup]
date: 2026-12-28
updated: 2026-12-28
stableId: 6414dcec-4d6d-4da3-a142-dd18052dd1a7
---
## Requirements
- Node.js `>=22.23.4` (matching the repository `.nvmrc` is the safe choice)
- Git (articles and code are managed in a repository)

## Steps
Get the repository and install dependencies.

```bash
git clone <repository URL>
cd snsn-wiki
npm ci
```

Start the development server and open `http://localhost:4321`. Editing article files is reflected automatically.

```bash
npm run dev
```

## First things to change
- Change `url` in `src/site.config.ts` to your site's origin (otherwise canonical / OGP / sitemap point to `example.com`). It can also be overridden at deploy time with the `SITE_URL` environment variable.
- Change `site.title` / `site.description` in `src/i18n/en.custom.ts` and friends to your site name.
- Sample articles (such as the development category) can be deleted if unneeded. Note that content checks fail when there are no articles at all, so add your own articles first.

## Build and publish
```bash
npm run build
```
The static site is output to `dist/`. Put it on any static host to publish. See [[Hosting]] for choosing a host.

## Commands
| Command | Description |
| :--- | :--- |
| `npm run dev` | Development server |
| `npm run build` | Production build (content checks run first) |
| `npm run preview` | Preview the build output |
| `npm run check` | Type checking |
| `npm test` | Unit tests |
| `npm run check:content` | Content checks (dangerous syntax, stableId, talk linkage) |
| `npm run assign-stable-ids` | Assign UUIDs to articles without a `stableId` |
