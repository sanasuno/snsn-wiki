---
title: Instalado
description: Disvolvigaj notoj pri starigo de la Astro-medio.
order: 1
tags: [Starigo]
date: 2026-10-20
updated: 2026-12-25
stableId: bbd9e7ea-f40b-4c59-ad22-5a91d863cf83
---
## Antaŭkondiĉoj
- Node.js `>=22.23.4` (`engines` en `package.json`; disvolvado kaj CI uzas `22.23.4` el `.nvmrc`)
- Instalu dependaĵojn per `npm ci` (fiksita de lockfile) aŭ `npm install`.

## Instalado de Astro
Instalu Astro per la sekva komando.

```bash
npm create astro@latest
```
- Elektu la ŝablonon `Use minimal (empty) template`, kaj elektu `yes` por ĉiuj aliaj demandoj.

## Dosieruja strukturo
Preparu dosierujan strukturon kiel la sekva.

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

Por la listo de itineroj, vidu [[Itinera listo]].

## Permesilo
Skribu la permesilon en `./LICENSE`. snsn-wiki estas sub permesilo MIT.

## Instalado de pakaĵoj

### Node.js
Tipdifinoj por Node.js.

```sh
npm install @types/node --save-dev
```

### sitemap
La integriĝo por uzi retejan mapon.

```sh
npx astro add sitemap
```

### Markdown (sen MDX)
Enhavo estas nur ordinara Markdown (`.md`). La MDX-integriĝo ne estas instalita (por eviti konstru-tempan kodplenumon). Kruda HTML en la teksto estas filtrata tra permeslisto de la [[Sanigilo]].

### Font Awesome
La pakaĵo `Font Awesome`.

```sh
npm install --save @fortawesome/fontawesome-free
```

### PostCSS
`postcss-custom-media` kaj `postcss-preset-env` de PostCSS.

```sh
npm install postcss-custom-media postcss-preset-env
```

### Bildgeneraj bibliotekoj
Instalu `satori` kaj `resvg-js` por genero de OGP-bildoj.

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

### Tipkontrolo
`astro check` (`npm run check`) kaj TypeScript.

```sh
npm install --save-dev @astrojs/check typescript postcss
```

- `postcss` estas bezonata por ruligi `postcss.config.cjs` ([[PostCSS]]).

Ĉefaj npm-skriptoj: `npm run check:hosting` (kontrolo de gastiga ŝablona kohereco) kaj `npm run subset:fontawesome` (regeneras la Font Awesome-subaron; ĝi haltas kun eraro, se piktogramo ne troviĝas). Celaj retumiloj estas difinitaj de `browserslist` en `package.json` (`defaults and supports es6-module` / `not dead`) kaj referencitaj de postcss-preset-env.
