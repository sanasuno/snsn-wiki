---
title: ベース CSS
description: ベース CSS の開発メモです。
order: 3
tags: [開発記録]
date: 2026-10-20
stableId: 11bf1e70-2deb-4c84-a209-cc088ff49b0f
---
`@styles/base.css` は、全体のスタイルを記述するファイルです。

## ユニバーサルセレクタのリセット
```css
*,
*::before,
*::after {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
}
```
- 全要素（疑似要素を含む）に対し、 `margin` や `padding` といった余白をゼロにします。
- `box-sizing: border-box` : `width` / `height` に `padding` と `border` を含めます。これにより、パディング分はみ出すズレを防げます。

## 基本設定
`html` 要素に基本設定を適用します。

```css
html {
    font-size: 100%;
    scroll-padding-top: calc(var(--header-height) + 8px);
    scroll-behavior: smooth;
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
}
```

- `font-size` : `rem` 単位の基準値となるフォントのサイズを設定します。
- `scroll-padding-top` : アンカーリンクでのジャンプ時、見出しが固定ヘッダーに触れないように余白を確保します。
- `scroll-behavior` : ページ内スクロールをスムーズにします。
- `-webkit-font-smoothing` : フォント描画をなめらかにします。
- `-moz-osx-font-smoothing` : フォント描画をなめらかにします。

## モーション軽減対応
`prefers-reduced-motion: reduce` のユーザーに対し、スクロールのスムーズとトランジション・アニメーションを無効化します。
```css
@media (prefers-reduced-motion: reduce) {
    html {
        scroll-behavior: auto;
    }
    *,
    *::before,
    *::after {
        transition-duration: 0.01ms !important;
        animation-duration: 0.01ms !important;
    }
}
```

## ベーススタイル
`body` 要素に対してベーススタイルを設定します。
```css
body {
    margin: 0;
    padding: 0;
    font-family: var(--font-sans);
    background-color: var(--color-bg);
    color: var(--color-text);
    line-height: 1.6;
}
```
- `margin: 0;` `padding: 0;` はユニバーサルセレクタでも設定していますが、防御的記述として保証しています。

## 隠し要素
`[hidden]` 属性を持つ要素を非表示にします。
```css
[hidden] {
    display: none !important;
}
```
- `!important` で確実に非表示にします。

## スキップリンク
[[ヘッダー#スキップリンク|スキップリンク]]用のスタイルを設定します。
```css
.skip-link {
    position: absolute;
    left: 8px;
    top: -100px;
    z-index: calc(var(--z-header) + 1);
    padding: 8px 12px;
    background-color: var(--color-bg);
    color: var(--color-accent-text);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-sm);
}

.skip-link:focus {
    top: 8px;
}
```
- `position: absolute` で画面外に配置し、フォーカス時に画面内に表示します。