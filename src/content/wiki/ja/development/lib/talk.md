---
title: トークライブラリ
description: トークページ（編集議論）の対応付け・集計・描画ロジックの開発メモです。
order: 14
aliases: [talk.ts, talk-collection.ts, talk-render.ts]
tags: [開発, トーク]
date: 2026-12-25
updated: 2026-12-25
stableId: 3a4ef268-ebf9-46f7-b39f-cc8450bfc9d7
---
トークページ（編集議論）のロジックは3ファイルに分かれます。利用者向けの書き方はリポジトリの `docs/talk.md`、画面は [[トークページ]] を参照してください。

| ファイル | 役割 |
|---|---|
| `@lib/talk.ts` | 対応付け・集計の純関数。`astro:content` に依存せず、テストから直接読めます |
| `@lib/talk-collection.ts` | `talk` コレクションの読み込みと、記事との対応付け検証（ビルド時） |
| `@lib/talk-render.ts` | 投稿本文（フロントマター内の Markdown 文字列）の描画 |

## 方針
- トークページは読者コメント（[[コメントライブラリ]]）とは別物の、編集者同士の恒常的な議論の置き場です。リポジトリ内 Markdown（`talk` コレクション、[[コレクションローダー]]）で持ち、フォージや配信ホストに依存しません。
- 記事との対応付けはフロントマターの `stableId`（不変UUID）で行い、slug やファイルパスには依存しません。記事をリネームしても議論は付いて回り、トークURLは記事の現在のスラッグに追随します（[[path.ts]] の `getTalkUrl()`）。
- 議論はロケールごとに分けます。トークファイルのロケールは配置ディレクトリ（`src/content/talk/<locale>/…`）で決まります。

## talk.ts
- 型: `TalkPost`（`author` / `date` / `body`）、`TalkTopic`（`title` / `resolved` / `posts`）、`TalkEntryLike`、`TalkSummary`（話題数・未解決数・投稿数）。
- `getTalkLocale(talkId)`: エントリIDの先頭セグメントをロケールとして返します。
- `summarizeTopics(topics)`: 話題リストを集計します。
- `findTalkForArticle(talks, stableId, locale)`: 記事とロケールに対応する公開トークを探します。`draft: true` は「まだ無い」扱いです。同一ロケール・同一記事に複数あれば例外を投げます。
- `findTalkProblems(talks, articleStableIds)`: 孤立トーク（対象記事が無い `articleStableId`）と同一ロケール・同一記事への重複（draft 含む）を列挙します。
- `sortPosts(posts)`: 投稿を日付昇順に並べ替えます（同日は記述順を保ちます）。

## talk-collection.ts
- `getTalkPages()`: `talk` コレクションを取得します。本番環境ではキャッシュします（[[pages.ts]] と同じ方式）。
- `validateTalkPages()`: 対応付けを検証し、孤立・重複があればビルドを落とします。`check:content` でも同じ検査をしますが、こちらは Zod 通過後の実データで見ます。下書き記事へのトークも孤立扱いにしないため、記事は draft 含め全件見ます。
- `getTalkForArticle(stableId, locale)`: 対応する公開トークエントリを返します。
- `getTalkSummary(stableId, locale)`: 記事ページの議論リンクに出す集計を返します。トークが無ければ全て0です。

## talk-render.ts
`renderTalkPost(body, locale, base)` は投稿本文 Markdown を安全な HTML に変換します。記事本文と同じ経路（ウィキリンク解決＋[[サニタイザ]]）を通し、コードブロックのシンタックスハイライトは付けません（投稿は短文想定）。ファイルに紐付かない Markdown のため、[[wikilink.ts]] へ `locale` を明示します。

## テスト
`tests/talk.test.ts` が対応付け・集計・投稿描画と、check-content のトーク検査を固定しています（[[テスト]]）。
