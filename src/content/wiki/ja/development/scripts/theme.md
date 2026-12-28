---
title: テーマスクリプト
description: テーマ切り替えスクリプトの開発メモです。
order: 3
aliases: [theme.ts]
tags: [レイアウト]
date: 2026-12-07
stableId: f98d4fca-039e-49b6-9f41-f0b3f1195c52
---
`@scripts/theme.ts` は、テーマ切り替えボタンの動作を制御するスクリプトです。[[メインスクリプト]] から呼ばれます。

## setupThemeToggle()
```ts
import { setLocalStorage } from "@scripts/local-storage";

export function setupThemeToggle() {
    const btn = document.getElementById('theme-toggle')
    if (!btn) return;

    btn.addEventListener('click', () => {
        const currentTheme = document.documentElement.getAttribute('data-theme');
        const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        const isDark = currentTheme === 'dark' || (!currentTheme && prefersDark);
        const nextTheme = isDark ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', nextTheme);
        setLocalStorage('theme', nextTheme);
    })
}
```
1. テーマ切り替えボタン（[[ヘッダー]]）を取得します。存在しなければ何もしません。
2. クリック時に現在のテーマを判定します。`data-theme` が未設定の場合はブラウザの設定（`prefers-color-scheme`）を使います。
3. 反対のテーマを `data-theme` に設定し、[[ローカルストレージ]] の `setLocalStorage()` で `theme` キーに保存します。

テーマの初期値は [[MainLayout.astro]] のインラインスクリプトが描画前に設定します（保存値優先、なければブラウザ設定）。ボタンのアイコン切り替えは CSS（[[ヘッダー CSS]]）が `data-theme` に応じて行います。
