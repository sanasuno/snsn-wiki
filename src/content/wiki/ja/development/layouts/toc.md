---
title: 目次
description: 目次コンポーネントの開発メモです。
order: 5
aliases: [Toc.astro]
tags: [レイアウト]
date: 2026-12-07
updated: 2026-12-20
stableId: 14af8e78-a5d1-4995-a2e8-3166dd100eea
---
`@layouts/Toc.astro` は、サブパネルに表示する目次コンポーネントです。

## Props
```ts
interface Props {
    headings: Array<{
        slug: string;
        depth: number;
        text: string;
    }>;
    locale: Locale;
}
```
- `headings` : `render()` で取得した見出し情報（[[ウィキページ]]）
- `locale` : ページのロケール

## 表示
```ts
const filtered = headings.filter(h => h.depth >= 2 && h.depth <= 4);
```
```astro
{filtered.length > 0 && (
    <nav aria-label={t('toc.title', locale)}>
        <div class="toc-title">
            <i class="fas fa-list-ul" aria-hidden="true"></i>
            {t('toc.title', locale)}
        </div>
        <ol class="toc-nav">
            {filtered.map(heading => (
                <li class={`depth-${heading.depth}`}>
                    <a href={`#${heading.slug}`}>
                        {heading.text}
                    </a>
                </li>
            ))}
        </ol>
    </nav>
)}
```
1. 深さ2〜4（`h2`〜`h4`）の見出しだけを対象にします。対象がなければ何も表示しません。
2. 各見出しへのアンカーリンクをリスト表示し、深さに応じたインデントクラス（`depth-2` など）を付けます。インデントの幅は [[目次 CSS]] で決まります。
- 現在位置のハイライトは [[目次スクリプト]] が `active` クラスで行います。
- 目次を表示するかどうか（サブパネル自体の表示）は [[MainLayout.astro]] 側で判定します。
