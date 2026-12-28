---
title: Installation
description: Development notes on setting up the Astro environment.
order: 1
tags: [Setup]
date: 2026-10-20
updated: 2026-12-25
stableId: bbd9e7ea-f40b-4c59-ad22-5a91d863cf83
---
## Prerequisites
- Node.js `>=22.23.4` (`engines` in `package.json`; development and CI use `22.23.4` from `.nvmrc`)
- Install dependencies with `npm ci` (lockfile-pinned) or `npm install`.

## Installing Astro
Install Astro with the following command.

```bash
npm create astro@latest
```
- Select the `Use minimal (empty) template` template, and select `yes` for all other questions.

## Directory structure
Prepare a directory structure like the following.

```
./
├─ .github/workflows/ci.yml
├─ .gitignore
├─ docs/                 # コメント・トーク・stableId・ホスティング手順書
├─ scripts/              # コンテンツ検査・stableId 付与等
├─ tests/                # node:test ユニットテスト
├─ AGENTS.md
├─ astro.config.ts
├─ LICENSE
├─ package-lock.json
├─ package.json
├─ postcss.config.cjs
├─ tsconfig.json
├─ public/
│   ├─ favicon.ico
│   ├─ favicon.svg
│   └─ _headers          # Cloudflare / Netlify 用ヘッダー
└─ src/
    ├─ assets/
    │   └─ fonts/
    ├─ components/     # 記事内記法のコンポーネントと comments/（任意コメント欄）
    ├─ content/
    │   ├─ wiki/
    │   │   ├─ ja/          # ロケール別（ja / en / eo。記事がないロケールはフォールバック表示）
    │   │       ├─ guide/           # 利用ガイド（利用者向け解説）
    │   │       └─ development/
    │   │           └─ ...
    │   └─ talk/         # トークページ（編集議論）
    ├─ data/           # 記事内記法のデータJSON
    ├─ content.config.ts
    ├─ graph/
    ├─ i18n/
    ├─ layouts/
    ├─ layout.tokens.json
    ├─ lib/
    ├─ pages/
    │   ├─ index.astro
    │   ├─ 404.astro
    │   ├─ robots.txt.ts
    │   └─ [locale]/
    │       ├─ index.astro
    │       ├─ 404.astro
    │       ├─ wiki/[...slug].astro
    │       ├─ talk/[...slug].astro
    │       ├─ pages.astro, search.astro
    │       ├─ category/[...category].astro
    │       ├─ tag/index.astro, [tag].astro
    │       ├─ graph/index.astro
    │       ├─ og/[...slug].png.ts
    │       └─ api/graph.json.ts, graph/[...slug].json.ts, search.json.ts
    ├─ scripts/
    ├─ site.config.ts
    └─ styles/

```

For the list of routes, see [[Route list]].

## License
Write the license in `./LICENSE`. snsn-wiki is MIT-licensed.

## Installing packages

### Node.js
Type definitions for Node.js.

```sh
npm install @types/node --save-dev
```

### sitemap
The integration for using a sitemap.

```sh
npx astro add sitemap
```

### Markdown (no MDX)
Content is plain Markdown (`.md`) only. The MDX integration is not installed (to avoid build-time code execution). Raw HTML in the body is filtered through an allowlist by the [[Sanitizer]].

### Font Awesome
The `Font Awesome` package.

```sh
npm install --save @fortawesome/fontawesome-free
```

### PostCSS
PostCSS's `postcss-custom-media` and `postcss-preset-env`.

```sh
npm install postcss-custom-media postcss-preset-env
```

### Image generation libraries
Install `satori` and `resvg-js` for OGP image generation.

```sh
npm install satori @resvg/resvg-js
```

```sh
npm i github-slugger
npm i -D @types/mdast
```

```sh
npm i satteri
```

```sh
npm install @astrojs/markdown-satteri
```

```sh
npm install d3
npm install --save-dev @types/d3
```

### Type checking
`astro check` (`npm run check`) and TypeScript.

```sh
npm install --save-dev @astrojs/check typescript postcss
```

- `postcss` is needed to run `postcss.config.cjs` ([[PostCSS]]).

Main npm scripts: `npm run check:hosting` (hosting template consistency check) and `npm run subset:fontawesome` (regenerates the Font Awesome subset; it stops with an error if an icon is not found). Target browsers are defined by `browserslist` in `package.json` (`defaults and supports es6-module` / `not dead`) and referenced by postcss-preset-env.
