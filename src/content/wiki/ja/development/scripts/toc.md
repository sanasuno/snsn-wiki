---
title: 目次スクリプト
description: 目次操作スクリプトの開発メモです。
order: 6
aliases: [toc.ts]
tags: [レイアウト]
date: 2026-12-07
updated: 2026-12-20
stableId: bb14e6a6-d459-4eb8-83da-89c88ee5379e
---
`@scripts/toc.ts` は、目次の現在位置ハイライトを設定するスクリプトです。[[メインスクリプト]] から呼ばれます。目次自体の表示は [[目次]] コンポーネントが担当します。

## setUpToc()
```ts
export function setUpToc() {
    const targets = [...document.querySelectorAll<HTMLAnchorElement>('.toc-nav a')].flatMap((link) => {
        const heading = document.getElementById(decodeURIComponent(link.hash.slice(1)));
        return heading ? [{ link, heading }] : [];
    });
    if (targets.length === 0) return;

    const update = () => {
        const root = document.documentElement;
        const line = parseFloat(getComputedStyle(root).scrollPaddingTop) + 8;
        let current = targets.findLast(({ heading }) => heading.getBoundingClientRect().top <= line);
        if (window.scrollY > 0 && window.innerHeight + window.scrollY >= root.scrollHeight - 2) {
            const hash = decodeURIComponent(location.hash.slice(1));
            current = targets.find(({ heading }) => heading.id === hash && heading.getBoundingClientRect().top >= 0)
                ?? targets.at(-1);
        }
        for (const { link } of targets) link.classList.toggle('active', link === current?.link);
    };

    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    window.addEventListener('hashchange', update);
    update();
}
```
1. 目次リンク（`.toc-nav a`）のハッシュから対象見出しを引き、見つからないリンクは対象から外します。対象が無いページでは何もしません。
2. 現在位置は、アンカー移動後の見出し位置（`scroll-padding-top` + 8px）を基準線とし、その線を過ぎた最後の見出しとします。
3. ページ最下部では基準線まで届かない見出しがあるため、ハッシュ指定の見出し（画面内にある場合）か末尾の見出しを現在位置とします。
4. 現在位置の目次リンクに `active` クラスを付け、他からは外します。更新はスクロール・リサイズ・ハッシュ変更時と初期表示時に行います。

`active` クラスの見た目は [[目次 CSS]] で定義します。
