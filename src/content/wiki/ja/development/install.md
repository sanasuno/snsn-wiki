---
title: インストール
description: Astroの環境構築の開発記録です。
order: 1
tags: [環境構築]
date: 2026-10-20
updated: 2026-12-25
stableId: bbd9e7ea-f40b-4c59-ad22-5a91d863cf83
---
## 前提
- Node.js `>=22.23.4`（`package.json` の `engines`。開発・CIでは `.nvmrc` の `22.23.4` を使います）
- 依存関係のインストールは `npm ci`（lockfile 固定）または `npm install` で行います。

## Astro インストール
以下のコマンドで Astro をインストールします。

```bash
npm create astro@latest
```
- テンプレートは `Use minimal (empty) template` を選択、それ以外の質問はすべて `yes` を選択します。

## ディレクトリ構成
以下のようなディレクトリ構成を準備します。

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

ルートの一覧は [[ルート一覧]] を参照してください。

## ライセンス
`./LICENSE` にライセンスを記述します。snsn-wiki は MIT ライセンスです。

## パッケージインストール

### Node.js
Node.js の型定義です。

```sh
npm install @types/node --save-dev
```

### sitemap
サイトマップを利用するためのインテグレーションです。

```sh
npx astro add sitemap
```

### Markdown（MDX は使わない）
コンテンツは通常Markdown（`.md`）のみです。MDX インテグレーションは入れていません（ビルド時コード実行を避けるため）。本文中の生HTMLは [[サニタイザ]] が許可リストで濾します。

### Font Awesome
`Font Awesome` のパッケージです。

```sh
npm install --save @fortawesome/fontawesome-free
```

### PostCSS
PostCSS の `postcss-custom-media` と `postcss-preset-env` です。

```sh
npm install postcss-custom-media postcss-preset-env
```

### 画像生成ライブラリ
OGP 画像生成用に `satori` と `resvg-js` をインストールします。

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

### 型チェック
`astro check`（`npm run check`）と TypeScript です。

```sh
npm install --save-dev @astrojs/check typescript postcss
```

- `postcss` は `postcss.config.cjs` の実行に必要です（[[PostCSS]]）。

主な npm script: `npm run check:hosting`（ホスティングテンプレート整合検査）、`npm run subset:fontawesome`（Font Awesome サブセット再生成。見つからないアイコンがあるとエラーで止まります）。対象ブラウザは `package.json` の `browserslist`（`defaults and supports es6-module` / `not dead`）で定義し、postcss-preset-env が参照します。
