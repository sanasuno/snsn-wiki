---
title: 目次 CSS
description: 目次用 CSS の開発メモです。
order: 8
tags: [CSS, レイアウト]
date: 2026-12-18
updated: 2026-12-18
isSubpage: true
stableId: 1ba461a4-62ce-42e1-a74d-55de0450f31d
---
`@styles/toc.css` は、目次用 CSS です。

## 目次
```css
.toc-nav a {
    display: block;
    font-size: 0.8rem;
    color: var(--color-text-muted);
    text-decoration: none;
    padding: 3px 8px;
    border-radius: var(--radius-sm);
    border-left: 2px solid transparent;
    transition: var(--transition);
    line-height: 1.4;
}

.toc-nav a.active {
    border-left-color: var(--color-accent);
    color: var(--color-accent-text);
    font-weight: 500;
}

.toc-nav li.depth-3 a {
    padding-left: 20px;
    font-size: 0.75rem;
}

.toc-nav li.depth-4 a {
    padding-left: 32px;
    font-size: 0.75rem;
}
```
- 現在位置のリンクは `active` クラスで左線と色を強調します（[[目次スクリプト]]）。深さ3・4はインデントを深くし、文字を小さくします。
- `.toc-title` は大文字・字間広めの見出し表示です。目次リストの下には区切り線を入れます。
