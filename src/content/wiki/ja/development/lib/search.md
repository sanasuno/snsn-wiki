---
title: 検索ライブラリ
description: 検索関連のライブラリの開発メモです。
order: 12
aliases: [search.ts, search/entry.ts, search/build.ts]
tags: [開発, 検索]
date: 2026-12-16
updated: 2026-12-25
stableId: e5209cf2-e690-4a5a-bd1a-22546e155bfd
---
検索は、ビルド時に生成する静的インデックス JSON（`/<locale>/api/search.json`）をクライアントで読み、部分一致で絞り込む方式です。サーバー側の検索エンジンは持ちません。

## 構成
| ファイル | 役割 |
|---|---|
| `@lib/search/entry.ts` | DTO 型 `SearchEntry`、検証、正規化、クエリ分割 |
| `@lib/search/query.ts` | `searchEntries()` の実行と採点 |
| `@lib/search/text.ts` | `mdToText()` とコードブロック抽出 |
| `@lib/search/highlight.ts` | ハイライト・スニペット抽出 |
| `@lib/pagination.ts` | `paginate()`、`getPageNumbers()`（検索とは独立） |
| `@lib/search/build.ts` | ビルド時専用。`buildSearchIndex(locale)` がインデックスを構築する |
| `@lib/search/entry-build.ts` | 記事1件を検索エントリに変換する純関数 `toSearchEntry()` |
| `src/pages/[locale]/api/search.json.ts` | ロケールごとのインデックス JSON エンドポイント |
| `@scripts/header-search.ts` | ヘッダー検索欄。入力中ドロップダウン（上位8件）、Enter で検索ページへ |
| `@scripts/search-page.ts` | 検索ページ。`?q=` / `?page=` を初期状態として扱い、入力やページ移動に合わせて結果と URL を更新 |
| `@scripts/search-render.ts` | 結果描画の共通ヘルパー（`innerHTML` を使わず `textContent` と `<mark>` で組み立てる） |
| `@scripts/search-loader.ts` | インデックスの共有ローダー `loadSearchIndex(locale)`（ロケールごとにキャッシュし、失敗時は破棄して次回再試行） |

## インデックス（DTO）
`CollectionEntry` をそのまま出さず、必要な項目だけの DTO にします。

```ts
export interface SearchEntry {
    id: string;          // ページID（URL 生成に使う）
    locale: Locale;      // 記事本文のロケール（表示ロケールと異なる場合はフォールバック）
    isSubpage: boolean;  // サブページかどうか
    category?: string;   // 末端カテゴリのパス（サブページは親ページ基準。ビルド時に導出済み）
    title: string;
    aliases?: string[];  // 別名（スラッグや他の表記。無ければ省略）
    body: string;        // Markdown 除去済み本文プレーンテキスト全文（上限20000字）
    code?: string;       // コードブロックの中身（空白を畳んだテキスト、最大8000字）
    tags: string[];
    date?: string;       // 作成日 YYYY-MM-DD（無ければ省略）
    updated?: string;    // 更新日 YYYY-MM-DD（無ければ省略）
}
```

- 記事の選定は [[pages.ts]] の `getUniquePagesByLocale()` で、表示ロケールを優先してスラッグごとに1件にまとめます。翻訳記事が無いロケールではフォールバック記事が入るため、現状 en/eo のインデックスは ja とほぼ同一です。翻訳が増えればロケールごとに中身が変わります。
- 検索対象は `title` / `aliases` / `tags` / `body` / `code` です。`aliases` はフロントマターの別名で、タイトルと同じ重みで一致します（ファイル名などで引けるようにするため）。画像の alt テキストと自動リンク（`<https://…>` など）の中身も `body` に残ります。コードブロックの中身は取り除かず、`extractCodeText()` がフェンスと言語名だけを外して `code` に保持するので、`const` や関数名でもヒットします。インラインコードも中身を `body` に残します。Markdown記号そのもの（フェンス・見出し記号・リンクURLなど）ではヒットしません。
- コードにしか一致が無い結果は、スニペットもコードから取ります（`extractEntrySnippet()`）。
- 本文は全文が検索対象です（`body` 上限20000字、`code` 上限8000字。2026-12-16時点の全記事はどちらも上限内）。インデックスは遅延読み込みされるため、検索を使わない閲覧には影響しません。記事が増えてインデックスが重くなったら、`body` の上限を下げるのが調整点です。

## 検索の仕様
- クエリは空白（全角含む）で分割し、複数語は AND 条件です。
- 比較は NFKC 正規化 + 小文字化した部分一致で、大文字小文字と全角半角を区別しません。日本語は分かち書きせず部分文字列で一致します。
- 並び順はスコア順（タイトル・別名一致 3 > タグ一致 2 > 本文・コード一致 1、同点は表示ロケールでのタイトル順）です。
- ヘッダー・検索ページとも `<form role="search">` で、JavaScript が無くても Enter で `?q=` 付き検索ページへ遷移します。入力欄には `<label>`（視覚的には隠す）を付け、ドロップダウンは combobox/listbox ではなく通常のリスト＋リンクとしてマークアップします。上下キーでの候補選択と Enter 遷移は見た目（`is-active`）と遷移だけを担います。検索ページの件数表示は `aria-live="polite"` です。
- インデックスはヘッダーでは初回フォーカス時に遅延読み込みします（全ページで即時取得しないため）。読み込みに失敗した場合は次回のフォーカス・入力で再試行します。
- ヘッダーのドロップダウンは上位8件を表示します。検索ページは1ページ50件で、50件を超える場合はページ送りを表示し、件数表示に表示中の範囲を併記します。入力はそれぞれ150ms / 200msのデバウンスで処理します。
- ページの切り出しは `paginate()`（範囲外のページ番号は補正）、ページ送りの番号は `getPageNumbers()`（先頭・末尾・現在の前後を表示し、離れた番号は省略）が担当します。
- インデックスの読み込みは `@scripts/search-loader.ts` の `loadSearchIndex()` をヘッダーと検索ページで共有します（ロケールごとに1回だけ取得し、失敗した場合はキャッシュを破棄して次回再試行します）。
- IME変換中（`isComposing`）のキー操作ではドロップダウンの候補選択・決定を行いません。検索ページでは古い検索結果が新しい入力を上書きしないよう、リクエスト番号で順序を保証します。

## テスト
`tests/search.test.ts` が、分割・AND 条件・重み付け・正規化・コードブロック中身の保持（`extractCodeText()`）・DTO 検証・ページ分割（`paginate()` / `getPageNumbers()`）を固定しています。検索仕様を変えたらテストも更新してください。

ルートは [[ルート一覧]]、エンドポイントは [[グラフAPI]] と同じ `api/` 配下です。

本文テキスト化（`mdToText()`）では、独自記法の構造部分（`:::infobox{src="…"}` の記法名・属性、`::::tabs` の閉じ行など）だけを除去し、ラベル・タブ名・本文は残します。属性値での誤ヒットやスニペットへの記法混入を防ぐためです。コードブロック・インラインコード内の記法引用は文字として残し、未知のインラインディレクティブも描画と同じく元の文字列として残します。
