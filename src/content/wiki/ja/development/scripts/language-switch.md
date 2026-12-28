---
title: 言語切り替えスクリプト
description: 言語切り替えスクリプトの開発メモです。
order: 4
aliases: [language-switch.ts]
tags: [国際化]
date: 2026-12-07
stableId: e47a5074-348a-49c5-81e5-c4084cdba55b
---
`@scripts/language-switch.ts` は、言語切り替えドロップダウン（[[ヘッダー]]）の動作を制御するスクリプトです。[[メインスクリプト]] から呼ばれます。

## setupLanguageSwitch()
```ts
import { setLocalStorage } from '@scripts/local-storage';

export function setupLanguageSwitch(): void {
    const menu = document.querySelector<HTMLDetailsElement>('.language-switcher');
    if (!menu || menu.dataset.initialized === 'true') return;
    menu.dataset.initialized = 'true';

    menu.querySelectorAll<HTMLAnchorElement>('a[hreflang]').forEach((a) => {
        a.addEventListener('click', () => setLocalStorage('locale', a.hreflang));
    });
    document.addEventListener('click', (e) => {
        if (menu.open && e.target instanceof Node && !menu.contains(e.target)) menu.open = false;
    });
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && menu.open) {
            menu.open = false;
            menu.querySelector('summary')?.focus();
        }
    });
}
```
1. ドロップダウン（`.language-switcher` の `<details>` 要素）を取得します。存在しない場合（ロケールが1つの場合）と初期化済みの場合は何もしません。
2. 言語リンク（`hreflang` 付き）のクリックで、選択ロケールを [[ローカルストレージ]] の `locale` キーに保存します。遷移自体は通常のリンク遷移で、保存値はトップページのリダイレクト（[[リダイレクトページ]]）で使われます。
3. メニュー外のクリックでメニューを閉じます。
4. Escape キーでメニューを閉じ、`summary` にフォーカスを戻します。
