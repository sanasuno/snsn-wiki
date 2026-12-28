---
title: ホスティング
description: 公開先の選び方とブラウザ編集（CMS）についてです。
order: 6
tags: [ガイド, ホスティング]
date: 2026-12-28
updated: 2026-12-28
stableId: 3e0ade87-b7e4-4fcb-9369-4136911fc95a
---
snsn-wikiは純粋な静的サイトです。ビルド成果物 `dist/` を置けるホストであれば、どこでも公開できます。

## 共通の約束
- ビルド: `npm ci && npm run build`、出力: `dist/`、Node `>=22.23.4`
- 環境変数 `SITE_URL`（公開URLのオリジン）を必ず設定します。未設定だと canonical / OGP / sitemap が誤ります
- サブパス配信（GitHub Pagesのプロジェクトページ等）では `BASE_PATH` も設定します

## 候補
リポジトリの `docs/hosting/` に、Cloudflare / GitHub Pages / Netlify / Vercel / Azure Static Web Apps 向けの手順書と設定テンプレートがあります。既定の推奨はCloudflare（Workers Static Assets）です。帯域・PRプレビュー・認証プロキシ同居のバランスが良いためです。

| 観点 | Cloudflare | GitHub Pages | Netlify | Vercel | Azure SWA |
|---|---|---|---|---|---|
| PRプレビュー | 標準 | なし | 標準 | 標準 | 標準 |
| `public/_headers` | 効く | 効かない | 効く | 効かない | 効かない |
| アクセス制限 | Access | 不可 | 有料 | 有料 | 組み込み認証 |

テンプレートは有効化されていない状態で同梱されています。選んだホストの手順書に従ってコピーし、プレースホルダを自分の値に置き換えてください。

## ブラウザ編集（CMS）
Sveltia CMSを使うと、ブラウザから記事を編集できます。認証経路は配信ホストと独立に選べます。手順は `docs/hosting/cms-auth.md` を参照してください。編集はGitへのコミット／PRとして反映されるため、レビューを挟む運用もできます。

## 注意
実ドメインやトークンなどの利用者固有値は、リポジトリにコミットせず環境変数・Secretsで渡してください。
