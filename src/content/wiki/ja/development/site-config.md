---
title: site.config.ts
description: site.config.tsの開発メモです。
order: 4
aliases: [site.config.ts]
tags: [開発, 設定]
date: 2026-11-17
updated: 2026-12-25
stableId: b3e40d0d-4c22-42d8-b4ad-a3f277372107
---
`site.config.ts` は、サイト全体で使用する基本設定を定義するファイルです。主に [[astro.config.ts]] で読み込まれ、検証・処理して設定として利用できるようになります。
- 書き換えを防ぐため、`as const` をつけています。

## url
サイトの絶対 URL を指定します。
```ts
url: 'https://example.com',
```
- 公開時は本番サイトのドメインに変更します。

## basePath
サイトを配信するパスを指定します。サブディレクトリ配信時に設定します。
```ts
basePath: '/',
```
- 不要なら `/` のままにします。

## startYear
サイトの開始年を指定します。フッター表示で利用します。
```ts
startYear: 2026
```

## talkPage
トークページ（編集議論、[[トークページ]]）の表示有無です。
```ts
talkPage: true,
```
- `false` にするとトークページが生成されず、記事ページの議論リンクも出ません。トークファイルは残ります。

## comments
任意コメント機能（[[コメントライブラリ]]）の設定です。既定は無効で、コメント欄も外部 script も一切出力されません。
```ts
comments: { provider: 'none' } as CommentsConfig,
```
- GitHub を使う場合は `provider: 'giscus'` と `repo` / `repoId` / `category` / `categoryId` を指定します。それ以外は `provider: 'custom'`（各自用意）か無効のままにします。手順はリポジトリの `docs/comments.md` を参照してください。
- 設定の検証は [[astro.config.ts]] 読み込み時に行われ、必須値の欠落はビルドエラーになります。