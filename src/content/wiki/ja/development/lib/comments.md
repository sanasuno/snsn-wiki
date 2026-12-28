---
title: コメントライブラリ
description: 任意コメント機能の設定型と検証・対応付けロジックの開発メモです。
order: 13
aliases: [comments.ts, Comments.astro, CustomComments.astro]
tags: [開発, コメント]
date: 2026-12-25
updated: 2026-12-25
stableId: 2113caa5-44a7-48fe-9552-5f65d1d60436
---
`@lib/comments.ts` は、任意コメント機能（既定オフ）の設定型と検証・対応付けロジックです。利用者向けの手順はリポジトリの `docs/comments.md` を参照してください。

## 方針
- 公式サポートは「無し（`none`）」と「giscus」の2状態です。`custom` は各自の責任で接続する逃げ道であり、本体は中身を保証しません。
- 記事とコメントスレッドの対応付けにはフロントマターの `stableId`（不変UUID）を使います。slug・パス・base path に依存しないため、リネームで分断されません。`pageId` という名前はパス由来の `entry.id` を指す既存用語のため使いません。
- スレッドはロケールごとに分けます（対応付けキーは `<stableId>:<locale>`）。
- [[astro.config.ts]] からも読み込まれるため、パスエイリアスは使いません。

## CommentsConfig
[[site.config.ts]] の `comments` に書く判別ユニオン型です。

```ts
export type CommentsConfig =
    | { provider: 'none' }
    | {
          provider: 'giscus';
          repo: string;        // GitHub リポジトリ "owner/name"
          repoId: string;      // giscus 設定画面で発行されるリポジトリID
          category: string;    // Discussions カテゴリ名
          categoryId: string;  // giscus 設定画面で発行されるカテゴリID
          reactionsEnabled?: boolean;
      }
    | { provider: 'custom' };
```

## validateCommentsConfig()
コメント設定を検証し、不備があれば例外を投げてビルドを落とします。「欄だけ空になる」静かな失敗を避けるためです。[[astro.config.ts]] の読み込み時に呼ばれます。

- `giscus` では `repo` / `repoId` / `category` / `categoryId` が必須で、`repo` は `owner/name` 形式を要求します。
- 未知の `provider` はエラーになります。

## commentTerm() / giscusLang()
- `commentTerm(stableId, locale)` は対応付けキー `<stableId>:<locale>` を返します。
- `giscusLang(locale)` は giscus の `data-lang` を返します。giscus に無い言語（eo 等）は `en` にフォールバックします。

## resolveComments()
ページ単位でコメント描画情報を解決します（戻り値は `ResolvedComments`）。

- `provider: 'none'` では `{ kind: 'none' }` を返し、コメント欄も外部 script も一切描画されません。
- コメント有効なのに `stableId` が無い／UUID形式でないページは例外を投げてビルドを落とします（対応付けの無いコメント欄を黙って出さないため）。形式判定は `STABLE_ID_PATTERN` を使います。

## コンポーネント
`src/components/comments/Comments.astro` が記事末尾のコメント欄です。provider 分岐はここに閉じ、レイアウト側（[[メインコンテンツ]]）は知りません。

- `giscus`: `IntersectionObserver` で画面接近時に遅延読み込みします。テーマ切替は iframe へ `postMessage`（`setConfig`）で追随させます。対応付けは `data-mapping="specific"`・`data-strict="1"`・`data-term` で行います。
- `custom`: `CustomComments.astro`（各自用意）を差し込みます。props で `stableId` / `term` / `locale` / `theme` / `title` が渡り、テーマ変更は CustomEvent `snsn:theme-change` で通知されます。

## テスト
`tests/comments.test.ts` が設定検証・対応付けキー・言語フォールバックを固定しています（[[テスト]]）。

設定の未知キー（`provider` ごとに許可されたキー以外）もタイプミスとしてエラーになります。`reactionsEnabled` は真偽値でなければなりません。
