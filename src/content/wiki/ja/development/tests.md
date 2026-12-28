---
title: テスト
description: ユニットテストの開発メモです。
order: 7
tags: [開発, テスト]
date: 2026-12-07
updated: 2026-12-26
stableId: 97faefca-f69a-42c4-9934-6dfa7f160972
---
`tests/` は、Node.js 標準の `node:test` によるユニットテストです。テストフレームワークの追加依存はなく、Node.js 22 の型ストリップで TypeScript のテストファイルを直接実行します。対象は原則として純関数に限ります。例外は走査・フィクスチャ系で、`fontawesome-subset.test.ts` は `src/` を走査して使用中の Font Awesome アイコンが生成物のサブセットCSSにすべて含まれることを固定し（再生成忘れの検出）、`data.test.ts` / `directives.test.ts` は一時ファイルやテスト用記事を置いて検証します。Astro に依存する処理の不整合は、[[CIとデプロイ]] のビルドで検出します。

## 実行
```sh
npm test
```
`package.json` のスクリプトは次のとおりです。
```json
"test": "node --import ./tests/loader.mjs --test \"tests/*.test.ts\""
```
1. `--import ./tests/loader.mjs` で、テスト実行前にローダーを登録します。
2. `--test "tests/*.test.ts"` で `tests/` 以下のテストファイルをすべて実行します。

## loader.mjs
エイリアス解決フックを登録するだけのファイルです。
```js
import { register } from 'node:module';

register('./hooks.mjs', import.meta.url);
```
- `node:module` の `register()` で `hooks.mjs` をモジュール解決フックとして登録します。

## hooks.mjs
tsconfig の paths エイリアス（`@lib/` など）と、拡張子なしの相対 import を `node --test` でも解決できるようにする最小フックです。
```js
const aliases = [
    ['@lib/', 'lib'],
    ['@i18n/', 'i18n'],
    ['@graph/', 'graph'],
    ['@/', ''],
];

function withTsExtension(file) {
    if (existsSync(file)) return file;
    if (existsSync(`${file}.ts`)) return `${file}.ts`;
    return file;
}
```
1. エイリアスの対応表は [[tsconfig.json]] の paths と同じ組み合わせです。`@lib/` は `src/lib/`、`@i18n/` は `src/i18n/`、`@graph/` は `src/graph/`、`@/` は `src/` に対応します。
2. `withTsExtension()` は、拡張子なしで書かれた import 先に `.ts` を補います。
3. `resolve()` は、エイリアスで始まる指定子を実ファイルへ解決し、それ以外の指定子は通常の解決に委ねます。相対 import で解決に失敗した場合は、`.ts` を補って再試行します。

エイリアスを増やしたら、tsconfig とこの対応表の両方に足します。

## テストファイル
| ファイル | 対象 | 件数 |
|---|---|---|
| `tests/slug-core.test.ts` | [[slug-core.ts]] のスラッグ正規化とルート用変換 | 8 |
| `tests/category.test.ts` | [[category.ts]] のカテゴリ階層・翻訳 | 8 |
| `tests/path.test.ts` | [[path.ts]] のロケール取得・スラッグ取得・末尾スラッシュ処理 | 7 |
| `tests/search.test.ts` | [[search.ts]] のクエリ分割・AND・重み付け・正規化・コード保持（フェンスの長さ判定含む）・画像 alt/自動リンク保持・スニペット（書記素境界含む）・DTO検証・ページ分割 | 36 |
| `tests/recent.test.ts` | [[recent.ts]] の最近の更新抽出（updated優先・日付なし除外・同日タイトル順・件数制限） | 4 |
| `tests/sanitize.test.ts` | `src/lib/sanitize.ts` の生HTMLサニタイズと `scripts/check-content.mjs` の危険構文検出（XSS回帰） | 17 |
| `tests/code-theme.test.ts` | コードブロックの二重テーマCSSが Sätteri 出力（`pre[data-language]`）に一致すること | 2 |
| `tests/code-block.test.ts` | [[コードブロック]] の言語名変換・ヘッダー付与・サニタイザとの順序 | 5 |
| `tests/lightbox.test.ts` | [[lightboxスクリプト]] の前後移動の循環・キャプション選択 | 2 |
| `tests/fontawesome-subset.test.ts` | `src/` で使う Font Awesome アイコン・ユーティリティがサブセットCSSにすべてあること | 2 |
| `tests/comments.test.ts` | [[コメントライブラリ]] の設定検証・対応付けキー・言語フォールバック | 12 |
| `tests/stable-id.test.ts` | `scripts/stable-id-lib.mjs` の付与・重複/廃止ID検査・差分不変性 | 17 |
| `tests/talk.test.ts` | [[トークライブラリ]] の対応付け・集計・投稿描画と、check-content のトーク検査 | 15 |
| `tests/data.test.ts` | [[データJSON読み込み]] のパス検証・キャッシュ・凍結・エラー区別 | 7 |
| `tests/infobox.test.ts` | [[Infobox]] の解決・検証・フィールド行 | 15 |
| `tests/kbd.test.ts` | [[キー表示]] のキー組み合わせ解析 | 4 |
| `tests/controller.test.ts` | [[コントローラーボタン]] の定義・別名・正規化 | 8 |
| `tests/keyword-color.test.ts` | [[キーワード色付け]] の検索・最長一致・カラー検証 | 6 |
| `tests/directives.test.ts` | 記事内記法（infobox / kbd / コントローラー / include / color / tabs / columns）の描画とエラー | 40 |
| `tests/wikilink.test.ts` | [[ウィキリンク]] の変換とリンク内ネストの抑止 | 7 |
| `tests/sync-constants.test.ts` | 重複定数（DROP_TAGS / STABLE_ID_PATTERN）の同期検査 | 2 |
| `tests/slug.test.ts` | [[slug.ts]] の走査・登録・曖昧解決・解決 | 6 |
| `tests/contrast.test.ts` | キーワード色・コントローラーボタンのコントラスト比 | 3 |

合計233件です。`slug-core.test.ts` は、空スラッグで `undefined` や空文字を返さないことを固定しています。空スラッグの規則そのものは [[slug-core.ts#routeSlug|routeSlug()]] ほかの節にあります。

## テストの追加
1. `tests/` に `*.test.ts` を置きます。import は通常のコードと同じエイリアス（`@lib/...`）が使えます。
2. テストは `node:test` の `describe` / `it` と `node:assert/strict` で書きます。
3. 対象は原則として副作用のない純関数に限ります。生成物の再生成忘れを検出する `fontawesome-subset.test.ts` のような走査テストは例外です。Astro のコンテキストに依存する処理は、ビルド検証の担当です。
