---
title: サブパネルスクリプト
description: サブパネル操作スクリプトの開発メモです。
order: 7
aliases: [subpanel.ts]
tags: [レイアウト]
date: 2026-12-07
updated: 2026-12-20
stableId: 082e6af3-98c6-4b5a-97e5-f59e38f5e301
---
`@scripts/subpanel.ts` は、狭い画面でサブパネルをドロワーとして開閉するスクリプトです。[[メインスクリプト]] から呼ばれます。ドロワーの見た目は [[レイアウト CSS]] が担当します。

## setupSubpanelDrawer()
```ts
export function setupSubpanelDrawer() {
    const subpanel = document.getElementById('subpanel');
    const button = document.getElementById('subpanel-drawer-button');
    if (!subpanel || !button) return;

    const syncState = (open: boolean) => {
        button.setAttribute('aria-expanded', String(open));
        const label = open ? button.dataset.labelClose : button.dataset.labelOpen;
        if (label) button.setAttribute('aria-label', label);
    };

    const setOpen = (open: boolean) => {
        subpanel.classList.toggle('open', open);
        syncState(open);
        if (open) document.dispatchEvent(new CustomEvent('drawer:open', { detail: 'subpanel' }));
    };
    // ...
}
```
1. サブパネルとドロワーボタンを取得します。存在しなければ何もしません。
2. `syncState()` はボタンの `aria-expanded` と `aria-label`（`data-label-open` / `data-label-close` の文言）を同期します。
3. `setOpen()` は `open` クラスを切り替え、開いたときは `drawer:open` カスタムイベント（detail: `subpanel`）を発行します。[[サイドバースクリプト]] も同じイベントで排他制御します。

```ts
button.addEventListener('click', (e) => {
    e.stopPropagation();
    setOpen(!subpanel.classList.contains('open'));
});

document.addEventListener('drawer:open', (e) => {
    if ((e as CustomEvent<string>).detail !== 'subpanel') {
        subpanel.classList.remove('open');
        syncState(false);
    }
});

document.addEventListener('click', (e) => {
    if (!(e.target instanceof Element) || !subpanel.classList.contains('open')) return;
    const outside = !subpanel.contains(e.target) && !button.contains(e.target);
    if (outside || e.target.closest('.subpanel a')) setOpen(false);
});

const bp = getComputedStyle(document.documentElement).getPropertyValue('--subpanel-breakpoint').trim() || '768px';
matchMedia(`(width >= ${bp})`).addEventListener('change', (e) => {
    if (e.matches) setOpen(false);
});

document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && subpanel.classList.contains('open')) {
        setOpen(false);
        button.focus();
    }
});
```
1. ボタンクリックで開閉を切り替えます。
2. サイドバーが開いた場合はサブパネルを閉じます。
3. サブパネル外のクリック、またはサブパネル内リンク（目次など）のクリックで閉じます。
4. 画面幅がブレークポイント（CSS 変数 `--subpanel-breakpoint`、[[PostCSS]] のトークン由来）以上になったら自動で閉じます。
5. Escape キーで閉じ、ボタンにフォーカスを戻します。
