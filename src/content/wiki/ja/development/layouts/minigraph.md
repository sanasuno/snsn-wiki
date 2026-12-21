---
title: ミニグラフ
description: ミニグラフコンポーネントの開発メモです。
order: 6
aliases: [Minigraph.astro]
tags: [レイアウト, グラフ]
date: 2026-12-07
updated: 2026-12-07
stableId: 1a2fb5ae-66c4-48e9-a3a6-ab471c621af0
---
`@layouts/Minigraph.astro` は、サブパネルに現在のページの近傍グラフを表示するコンポーネントです。描画は [[ミニグラフスクリプト]] が担当します。

## Props
```ts
interface Props {
    locale: Locale;
    pageId: string;
}
```
- `locale` : ページのロケール
- `pageId` : 現在のページ ID

## データ受け渡し
```ts
const slug = getNormalizedSlug(pageId);
const apiUrl = `${getLocaleBaseUrl(locale)}api/graph/${slug || 'index'}.json`;
```
- ページ ID から正規化スラッグを求め、近傍グラフ JSON の URL を組み立てます。ウィキトップページのスラッグは空文字のため、`index` を使います（[[グラフAPI]]）。

```astro
<div class="minigraph-container" id="minigraph-container"
    data-api-url={apiUrl}
    data-slug={slug}
    data-links-label={t('graph.mini.title', locale)}
    data-empty-text={t('graph.mini.empty', locale)}
    data-error-text={t('graph.mini.error', locale)}>
    <canvas id="minigraph-canvas" role="img" aria-label={t('graph.mini.title', locale)}></canvas>
    <div class="minigraph-status" id="minigraph-status">
        <i class="fas fa-spinner fa-spin" aria-hidden="true"></i>
        {t('graph.loading', locale)}
    </div>
</div>
```
- コンテナ要素の `data-*` 属性で、API URL・現在のスラッグ・リンク一覧のラベル・空/エラー時の表示文をスクリプトに渡します。
- `canvas` には `role="img"` と `aria-label` を付けます。読み込み中はステータス要素にスピナーを表示し、描画後はスクリプトが隠します。
- キーボード・読み上げ向けのリンク一覧は、スクリプトが DOM に追加します（[[ミニグラフスクリプト]]）。

## 表示条件
[[MainLayout.astro]] は、ウィキページでサブパネルを表示するとき（目次があるか、グラフ対象ページのとき）にミニグラフを表示します。スクリプトはコンポーネント末尾で読み込みます。

```astro
<script>
    import '@scripts/minigraph';
</script>
```
