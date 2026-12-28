---
title: セットアップ
description: snsn-wikiを手元で動かし、公開するまでの手順です。
order: 1
tags: [ガイド, セットアップ]
date: 2026-12-28
updated: 2026-12-28
stableId: 6414dcec-4d6d-4da3-a142-dd18052dd1a7
---
## 前提
- Node.js `>=22.23.4`（リポジトリの `.nvmrc` に合わせるのが確実です）
- Git（記事とコードをリポジトリで管理します）

## 手順
リポジトリを取得し、依存パッケージをインストールします。

```bash
git clone <リポジトリURL>
cd snsn-wiki
npm ci
```

開発サーバーを起動すると `http://localhost:4321` で確認できます。記事ファイルを編集すると自動で反映されます。

```bash
npm run dev
```

## 最初に変えるもの
- `src/site.config.ts` の `url` を公開先のオリジンに変更します（未変更だと canonical / OGP / sitemap が `example.com` になります）。デプロイ時に環境変数 `SITE_URL` で上書きもできます。
- `src/i18n/ja.custom.ts` などの `site.title` / `site.description` を自分のサイト名に変更します。
- サンプル記事（開発カテゴリ等）は、不要なら削除して構いません。ただし記事が1件もない状態ではコンテンツ検査が失敗するため、自分の記事を置いてから削除してください。

## ビルドと公開
```bash
npm run build
```
`dist/` に静的サイトが出力されます。これを任意の静的ホストに置けば公開できます。公開先の選び方は [[ホスティング]] を参照してください。

## 確認コマンド
| コマンド | 説明 |
| :--- | :--- |
| `npm run dev` | 開発サーバー |
| `npm run build` | 本番ビルド（前にコンテンツ検査が自動実行されます） |
| `npm run preview` | ビルド結果のプレビュー |
| `npm run check` | 型チェック |
| `npm test` | ユニットテスト |
| `npm run check:content` | コンテンツ検査（危険構文・stableId・トーク対応付け） |
| `npm run assign-stable-ids` | `stableId` が無い記事にUUIDを付与 |
