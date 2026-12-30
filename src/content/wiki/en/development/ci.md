---
title: CI and deployment
description: Development notes on CI and deployment settings.
order: 6
tags: [Development, Configuration]
date: 2026-12-07
updated: 2026-12-25
stableId: 75f3ef32-b424-4a52-9429-2ecc5968a314
---
CI runs on GitHub Actions (`.github/workflows/ci.yml`).

## Workflow definition
```yml
name: CI
on:
    push:
        branches: [main]
    pull_request:
permissions:
    contents: read
concurrency:
    group: ci-${{ github.ref }}
    cancel-in-progress: true
jobs:
    verify:
        runs-on: ubuntu-latest
        steps:
            - uses: actions/checkout@v5
            - uses: actions/setup-node@v5
              with:
                node-version-file: .nvmrc
                cache: npm
            - run: npm ci
            - run: npm run check
            - run: npm run check:content
            - run: npm run check:links
            - run: npm test
            - run: npm run build
            - run: npm run check:hosting
    stable-id:        # PR 時のみ。stableId 不変性検査（fetch-depth: 0）
    hosting-matrix:   # ルート配信／サブパス配信の両ビルド検証
```
- Trigger: pushes to the `main` branch and pull requests
- Permissions: `contents: read` (read-only)
- Concurrency control: runs for the same ref are cancelled by later ones (`cancel-in-progress: true`)

## verify job
1. Fetch the repository with `actions/checkout@v5`.
2. Set up Node.js 22 with `actions/setup-node@v5`, enabling the npm cache.
3. Clean-install dependencies with `npm ci`.
4. Type-check with `npm run check` (`astro check`).
5. Inspect the content with `npm run check:content` (`.mdx`, forbidden tags, event attributes, dangerous URLs, missing content, `stableId` duplicates/format/reuse of retired IDs, orphaned/duplicated talk). It also runs automatically via `prebuild` before `npm run build`.
6. Run unit tests with `npm test` (node:test) ([[Tests]]).
7. Build with `npm run build`.
8. Check the syntax and consistency of `docs/hosting/templates/` and `public/_headers` with `node scripts/check-hosting-templates.mjs`.

## stable-id job
Runs only for PRs. It fetches the full history (`fetch-depth: 0`) and, against the merge base, fails on `stableId` changes or deletions for surviving pages using `scripts/check-stable-id-immutability.mjs` (renames are allowed). Intentional reassignment must be recorded in the `docs/stable-id-changes.md` ledger.

## hosting-matrix job
Verifies hosting independence. It builds with `SITE_URL` set for both root serving (`BASE_PATH=/`) and subpath serving (`BASE_PATH=/snsn-wiki`), and checks in the output that no placeholder (`example.com`) remains in canonical, sitemap, or robots, among other things.

Routing collisions, missing parent pages, and `getStaticPaths` inconsistencies are detected only by the build, so pass all three of `check`, `test`, and `build` before committing. Tests cover regression prevention for pure functions (such as empty-slug handling), and the build verifies route generation itself. The Node.js version requirement is `engines` in `package.json` (`>=22.23.4`).

## Deployment settings
Site settings can be overridden with build-time environment variables ([[astro.config.ts]]).
- `SITE_URL`: the site's absolute URL (when unset, `url` in [[site.config.ts]])
- `BASE_PATH`: the base path (when unset, `basePath` in [[site.config.ts]])

Building while `url` is still `example.com` produces a warning. In production, set `SITE_URL` or change `site.config.ts`. Canonical, OGP, and the sitemap depend on this value.

The Node.js version source of truth is `.nvmrc` (`22.23.4`); CI, deploy, and the templates read it via `node-version-file: .nvmrc`. In addition to template consistency, `npm run check:hosting` checks that `.nvmrc` matches the `engines` floor and the Netlify template `NODE_VERSION`, and that the real `deploy.yml` is in sync with the template (no differences other than comments and `SITE_URL` / `BASE_PATH`). Dependency updates are proposed weekly by `.github/dependabot.yml` (npm / GitHub Actions; merging is a manual decision).
