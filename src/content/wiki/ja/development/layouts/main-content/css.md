---
title: メインコンテンツ CSS
description: メインコンテンツ用 CSS の開発メモです。
order: 7
tags: [CSS]
date: 2026-12-07
updated: 2026-12-07
isSubpage: true
stableId: 18db1fb8-9e8b-4f3a-859f-e6294f86147a
---
`@styles/main-content.css` は、[[メインコンテンツ]] と本文のスタイルを記述するファイルです。CSS の中では最も大きいファイルです。

## 本文領域
```css
.main-content {
    grid-area: main;
    width: 100%;
    min-width: 0;
    max-width: calc(var(--content-max-width) + var(--content-extra-width, 0px) + 2 * var(--content-padding));
    margin-inline: auto;
    padding: 32px var(--content-padding);
}

/* サブパネル無しのページ
   サブパネル列の分だけ本文の上限幅を広げる */
.layout:where(.no-subpanel) {
    --content-extra-width: var(--subpanel-width);
}

/* サブパネルがドロワーになる幅
   サブパネルが非表示になるので、本文の上限幅を元に戻す */
@media (--subpanel-collapsed) {
    .layout:where(.no-subpanel) {
        --content-extra-width: 0px;
    }
}
```
- 本文の最大幅はトークン（`--content-max-width`、`--content-padding`、[[PostCSS]]）で制御します。サブパネルがないページではサブパネル列の分だけ広げ、サブパネルがドロワーになる幅では元に戻します。
- `.main-content:focus` はスキップリンクの遷移先のため、アウトラインを消します。
- `.main-content table` は横スクロール可能なブロック表示にします（本文中の表全般）。

## ページヘッダー
- `.page-header` : ヘッダー領域。下に区切り線を入れます。
- `.fallback-notice` : フォールバック表示の通知。背景色付きの帯で表示します。
- `.breadcrumb` / `.breadcrumbs` : パンくずリスト。項目は横並びで折り返し、区切り（`.breadcrumb__separator`）のアイコンは小さくします。現在項目（`.breadcrumb__current`）はリンクにしません。
- `.page-title` : ページタイトル。
- `.subpage-back` : 親ページへの戻りリンク。
- `.page-meta` / `.page-meta-category` / `.page-meta-dates` / `.page-date` : カテゴリと作成日・更新日の表示。

## 記事本文
```css
.article-content {
    padding-bottom: 24px;
    overflow-wrap: break-word;
    word-break: auto-phrase;
}

.article-content:lang(ja) {
    line-height: 1.8;
}
```
- 日本語本文は行間 1.8、`word-break: auto-phrase` で文節単位の折り返しをします。

```css
.article-content a.wikilink {
    color: var(--color-wikilink);
    text-decoration: none;
    border-bottom: 1px solid transparent;
    transition: border-color 150ms ease;
}

.article-content a.wikilink:hover {
    border-bottom-color: var(--color-wikilink);
}

.article-content a.wikilink.wikilink-missing {
    color: var(--color-wikilink-missing);
    border-bottom: 1px dashed var(--color-wikilink-missing);
}
```
- ウィキリンクは下線なしで色分けし、ホバーで下線を出します。欠落リンクは破線の下線で区別します。色は [[テーマ CSS 変数]] の `--color-wikilink` / `--color-wikilink-missing` です。
- 通常リンクは `:where(a)` で下線付きにし、訪問済み・ホバーの色を変えます。

本文要素の主なスタイル:
- 見出し（`h1`〜`h6`）: 太字、行間 1.3。`h1` / `h2` には下線を入れます。
- リスト（`ul` / `ol`）: 入れ子リストの上下マージンを詰めます。
- 引用（`blockquote`）: 左にアクセント色の線と背景を付けます。`cite` は出典としてブロック表示します。
- コード: インラインコード（`:not(pre)>code`）とコードブロック（`pre`）を区別します。
- 表（`table` / `th` / `td`）: 行ホバーで背景を変えます。
- 画像（`img`）、区切り線（`hr`）、タグ（`.page-tags` / `.page-tag`）。

## 一覧ページ
- `.list-page-counter` : 件数表示。
- `.list-page-content` / `.list-page-section` / `.list-page-section-header` / `.list-page-section-title` / `.list-page-section-count` : カテゴリ・タグ一覧のセクション構成（[[カテゴリページ]]・[[タグページ]]）。
- `.list-page-item` 以下: [[一覧項目]] のスタイル。タイトルとタグを左、日付を右に配置します。
