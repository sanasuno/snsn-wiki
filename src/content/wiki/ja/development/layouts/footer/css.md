---
title: フッター CSS
description: フッター用 CSS の開発メモです。
order: 9
tags: [CSS]
date: 2026-12-07
updated: 2026-12-07
isSubpage: true
stableId: 30f59748-8c61-4160-a9f3-b3ec524fec8f
---
`@styles/footer.css` は、[[フッター]] のスタイルを記述するファイルです。

```css
.site-footer {
    padding: 24px var(--content-padding);
    font-size: 0.8rem;
    color: var(--color-text-muted);
    border-top: 1px solid var(--color-border);
}

.site-footer-links {
    display: flex;
    justify-content: center;
    align-items: center;
    gap: 16px;
}

.site-footer-links a {
    color: var(--color-text-muted);
    text-decoration: none;
    transition: var(--transition);
}

.site-footer-links a:hover {
    color: var(--color-accent-text);
}

.site-footer-credit {
    display: flex;
    justify-content: center;
    align-items: center;
}
```
- `.site-footer` : フッター本体。上に区切り線を入れ、本文と同じ左右パディング（`--content-padding`）を使います。
- `.site-footer-links` : フッターナビゲーションのリンク列。中央揃えで横並びにします。リンクは下線なしで、ホバー時にアクセント色になります。
- `.site-footer-credit` : クレジット表示。中央揃えにします。
