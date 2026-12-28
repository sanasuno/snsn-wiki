---
title: サイドバースクリプト
description: サイドバー操作スクリプトの開発メモです。
order: 2
aliases: [sidebar.ts]
tags: [レイアウト]
date: 2026-12-07
stableId: 38365ec4-bc69-4113-9bc8-32c73e6bc3d0
---
`@scripts/sidebar.ts` は、サイドバーの開閉・折りたたみ・現在ページへのスクロールを担当するスクリプトです。[[メインスクリプト]] から呼ばれます。

## setSidebarToggleBtnState()
サイドバー切り替えボタンの状態を設定する内部関数です。

```ts
function setSidebarToggleBtnState(btn: HTMLButtonElement, isOpen: boolean) {
    btn.setAttribute('aria-expanded', isOpen.toString());
    const icon = btn.querySelector('i');
    if (icon) {
        icon.classList.toggle('fa-bars', !isOpen);
        icon.classList.toggle('fa-xmark', isOpen);
    }
}
```
- `aria-expanded` を同期し、アイコンを `fa-bars`（閉）と `fa-xmark`（開）で切り替えます。

## setupSidebarToggle()
モバイル用ドロワーの開閉を制御する関数です。

```ts
export function setupSidebarToggle() {
    const sidebar = document.getElementById('sidebar');
    if (!sidebar) return;
    const setupSidebarToggleBtn = document.getElementById('sidebar-toggle');
    if (!(setupSidebarToggleBtn instanceof HTMLButtonElement)) return;

    if (setupSidebarToggleBtn.dataset.initialized === 'true') return;
    setupSidebarToggleBtn.dataset.initialized = 'true';

    const initialOpen = sidebar.classList.contains('open');
    setSidebarToggleBtnState(setupSidebarToggleBtn, initialOpen);
    // ...
}
```
1. サイドバーと切り替えボタン（[[ヘッダー]]）を取得します。存在しなければ何もしません。
2. `dataset.initialized` で二重初期化を防ぎます。
3. 初期状態（`open` クラスの有無）に合わせてボタンの状態を同期します。

```ts
setupSidebarToggleBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    sidebar.classList.toggle('open');
    const isOpen = sidebar.classList.contains('open');
    setSidebarToggleBtnState(setupSidebarToggleBtn, isOpen);
    if (isOpen) {
        document.dispatchEvent(new CustomEvent('drawer:open', { detail: 'sidebar' }));
    }
});
```
- クリックで `open` クラスを切り替えます。開いたときは `drawer:open` カスタムイベント（detail: `sidebar`）を発行し、サブパネル側と排他制御します。

```ts
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && sidebar.classList.contains('open')) {
        sidebar.classList.remove('open');
        setSidebarToggleBtnState(setupSidebarToggleBtn, false);
        setupSidebarToggleBtn.focus();
    }
});

document.addEventListener('drawer:open', (e) => {
    if ((e as CustomEvent<string>).detail !== 'sidebar') {
        sidebar.classList.remove('open');
        setSidebarToggleBtnState(setupSidebarToggleBtn, false);
    }
});

document.addEventListener('click', (e) => {
    if (
        e.target instanceof Element &&
        sidebar.classList.contains('open') &&
        !sidebar.contains(e.target) &&
        !setupSidebarToggleBtn.contains(e.target)
    ) {
        sidebar.classList.remove('open');
        setSidebarToggleBtnState(setupSidebarToggleBtn, false);
    }
});

const bp = getComputedStyle(document.documentElement).getPropertyValue('--mobile-breakpoint').trim() || '768px';
window.matchMedia(`(width <= ${bp})`).addEventListener('change', (e) => {
    if (!e.matches) {
        sidebar.classList.remove('open');
        setSidebarToggleBtnState(setupSidebarToggleBtn, false);
    }
});
```
1. Escape キーで閉じ、ボタンにフォーカスを戻します。
2. サブパネルが開いた（`drawer:open` の detail が `sidebar` 以外）場合はサイドバーを閉じます。
3. サイドバー外・ボタン外のクリックで閉じます。
4. 画面幅がブレークポイント（CSS 変数 `--mobile-breakpoint`、[[PostCSS]] のトークン由来）を超えたら閉じます。ドロワー表示自体は [[サイドバー CSS]] が担当します。

## setupSidebarSections()
サイドバーセクションの開閉を初期化する関数です。

```ts
export function setupSidebarSections() {
    document.querySelectorAll<HTMLButtonElement>('.sidebar-section-title').forEach((btn) => {
        if (btn.dataset.initialized === 'true') return;
        btn.dataset.initialized = 'true';

        const body = btn.nextElementSibling;
        if (!(body instanceof HTMLElement)) return;

        const sync = () => btn.setAttribute('aria-expanded', String(!body.classList.contains('collapsed')));
        sync();

        btn.addEventListener('click', () => {
            body.classList.toggle('collapsed');
            sync();
        });
    });
}
```
1. 各セクション見出しボタンについて、二重初期化を防ぎながら初期化します。
2. 見出しの次の要素（リンク一覧）の `collapsed` クラスで開閉し、`aria-expanded` を同期します。初期状態はサーバー側で決まります（[[サイドバー]]）。

## setupRevealCurrentLink()
現在のページリンクを表示領域内にスクロールする関数です。

```ts
export function setupRevealCurrentLink() {
    const sidebar = document.getElementById('sidebar');
    const current = sidebar?.querySelector<HTMLElement>('[aria-current="page"]');
    if (!sidebar || !current) return;
    const s = sidebar.getBoundingClientRect();
    const c = current.getBoundingClientRect();
    if (c.top < s.top || c.bottom > s.bottom) {
        sidebar.scrollTop += c.top - s.top - (s.height - c.height) / 2;
    }
}
```
- 現在ページのリンク（`aria-current="page"`）がサイドバーの表示領域外にある場合だけ、中央に来るようスクロールします。
