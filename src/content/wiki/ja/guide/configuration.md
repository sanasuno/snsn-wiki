---
title: 設定
description: サイト設定、サイドバー、多言語、テーマの設定方法です。
order: 5
tags: [ガイド, 設定]
date: 2026-12-28
updated: 2026-12-28
stableId: e94c57e9-4b1a-4abb-af5e-09fc9d7d00af
---
## サイト設定
`src/site.config.ts` でサイト全体の設定をします。

| 項目 | 説明 |
| :--- | :--- |
| `url` | 公開先のオリジン（環境変数 `SITE_URL` で上書き可） |
| `basePath` | サブパス配信する場合のパス（環境変数 `BASE_PATH` で上書き可） |
| `startYear` | サイト開始年（フッター表示） |
| `talkPage` | トークページの表示有無 |
| `comments` | コメント機能（`none` / `giscus` / `custom`） |

## サイドバー
`src/layouts/sidebar.nav.ts` でサイドバーのセクションを定義します。カテゴリセクションは配置パスから自動で記事を集め、設定にないカテゴリも自動で追加されます（`autoAddUnknownCategories`）。最近の更新の件数もここで変えられます。

## 多言語
対応ロケールは `src/i18n/i18n.config.ts` で登録します。UI文言は `src/i18n/<ロケール>.ts`、サイト固有の文言（サイト名、カテゴリ名）は `src/i18n/<ロケール>.custom.ts` に置きます。記事の置き方は [[記事の書き方]] を参照してください。

## テーマとレイアウト
色は `src/styles/theme.css` のCSS変数、寸法は `src/layout.tokens.json` のトークンで調整できます。独自CSSは `src/styles/custom.css` に書けます。

## ヘッダー・フッター
ヘッダーとフッターのリンクは `src/layouts/header.nav.ts` / `footer.nav.ts` で定義します。

サイドバーのセクション設定 `icon`（Font Awesome クラス）は見出しに表示されます。アイコンを追加したら `npm run subset:fontawesome` でサブセットを再生成してください。
