---
title: CIとデプロイ
description: CIとデプロイ設定の開発メモです。
order: 6
tags: [開発, 設定]
date: 2026-12-07
updated: 2026-12-25
stableId: 75f3ef32-b424-4a52-9429-2ecc5968a314
---
CI は GitHub Actions（`.github/workflows/ci.yml`）で実行されます。

## ワークフロー定義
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
- トリガー : `main` ブランチへの push と pull request
- 権限 : `contents: read`（読み取り専用）
- 同時実行制御 : 同じ ref の実行は後発でキャンセルします（`cancel-in-progress: true`）

## verify ジョブ
1. `actions/checkout@v5` でリポジトリを取得します。
2. `actions/setup-node@v5` で Node.js 22 をセットアップします。npm キャッシュを有効化します。
3. `npm ci` で依存関係をクリーンインストールします。
4. `npm run check`（`astro check`）で型チェックを行います。
5. `npm run check:content` でコンテンツを検査します（`.mdx`・禁止タグ・イベント属性・危険URL、コンテンツ欠落、`stableId` の重複・形式・廃止ID再利用、トークの孤立・重複）。`npm run build` の前にも `prebuild` で自動実行されます。
6. `npm test`（node:test）でユニットテストを実行します（[[テスト]]）。
7. `npm run build` でビルドします。
8. `node scripts/check-hosting-templates.mjs` で `docs/hosting/templates/` と `public/_headers` の構文・整合を検査します。

## stable-id ジョブ
PR 時のみ実行されます。全履歴を取得し（`fetch-depth: 0`）、マージベースに対して `scripts/check-stable-id-immutability.mjs` で存続ページの `stableId` 変更・削除を落とします（リネームは許容）。意図的な付け替えは `docs/stable-id-changes.md` 台帳への記録が必要です。

## hosting-matrix ジョブ
ホスティング非依存性の検証です。ルート配信（`BASE_PATH=/`）とサブパス配信（`BASE_PATH=/snsn-wiki`）の両方で `SITE_URL` を付けてビルドし、canonical・sitemap・robots にプレースホルダ（`example.com`）が残らないこと等を生成物で確認します。

ルーティング衝突や親ページ欠落、`getStaticPaths` の不整合はビルドでのみ検出されるため、コミット前に `check`、`test`、`build` の3つを通します。テストは純関数の回帰防止（空スラッグの扱いなど）を担当し、ビルドはルート生成そのものを検証します。Node.js のバージョン要件は `package.json` の `engines`（`>=22.23.4`）です。

## デプロイ設定
ビルド時の環境変数でサイト設定を上書きできます（[[astro.config.ts]]）。
- `SITE_URL` : サイトの絶対 URL（未設定時は [[site.config.ts]] の `url`）
- `BASE_PATH` : ベースパス（未設定時は [[site.config.ts]] の `basePath`）

`url` が `example.com` のままビルドすると警告が出ます。本番では `SITE_URL` を設定するか `site.config.ts` を変更してください。canonical・OGP・サイトマップはこの値に依存します。

Node.js のバージョンは `.nvmrc`（`22.23.4`）が正で、CI・デプロイ・テンプレートは `node-version-file: .nvmrc` で読みます。`npm run check:hosting` はテンプレート整合に加え、`.nvmrc` と `engines` 下限・Netlify テンプレートの `NODE_VERSION` の一致、実物の `deploy.yml` とテンプレートの同期（コメントと `SITE_URL` / `BASE_PATH` 以外の差分なし）を検査します。依存関係の更新は `.github/dependabot.yml` が週次でPRを作ります（npm / GitHub Actions、マージは手動判断）。
