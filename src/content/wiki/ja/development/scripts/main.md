---
title: メインスクリプト
description: メインスクリプトの開発メモです。
order: 1
tags: [レイアウト]
date: 2026-10-26
updated: 2026-12-26
stableId: d6adba26-798f-4602-83dc-0092b4cee195
---
`@scripts/main.ts` は、メインレイアウトで読み込むスクリプトをまとめたファイルです。

```ts
import { setupThemeToggle } from '@scripts/theme';
import { setupSidebarToggle, setupSidebarSections, setupRevealCurrentLink } from '@scripts/sidebar';
import { languageSwitch } from '@scripts/language-switch';
import { setupToc } from '@scripts/toc';
import { setupSubpanelDrawer } from '@scripts/subpanel';
import { setupFallbackLinks } from '@scripts/fallback-links';
import { setupHeaderSearch } from '@scripts/header-search';
import { setupCodeBlockCopy } from '@scripts/code-block';
import { setupLightbox } from '@scripts/lightbox';

setupThemeToggle();
setupSidebarToggle();
setupSidebarSections();
setupRevealCurrentLink();
setupLanguageSwitch();
setupToc();
setupSubpanelDrawer();
setupFallbackLinks();
setupHeaderSearch();
setupCodeBlockCopy();
setupLightbox();
```

- `setupThemeToggle()` : テーマ切り替え（[[テーマスクリプト]]）
- `setupSidebarToggle()` / `setupSidebarSections()` / `setupRevealCurrentLink()` : サイドバー操作（[[サイドバースクリプト]]）
- `setupLanguageSwitch()` : 言語切り替え（[[言語切り替えスクリプト]]）
- `setupToc()` : 目次の現在位置ハイライト（[[目次スクリプト]]）
- `setupSubpanelDrawer()` : サブパネルのドロワー（[[サブパネルスクリプト]]）
- `setupFallbackLinks()` : フォールバック表示時のリンク書き換え（[[フォールバックリンクスクリプト]]）
- `setupHeaderSearch()` : ヘッダー検索欄のドロップダウン（[[検索スクリプト]]）
- `setupCodeBlockCopy()` : コードブロックのコピーボタン有効化（[[コードブロック]]）
- `setupLightbox()` : 記事内画像の拡大表示（[[lightboxスクリプト]]）

各関数は対象要素が存在しないページでは何もしないため、全ページで一律に呼び出せます。ミニグラフ、グラフページ、検索ページ、ページ一覧（絞り込み・並び替え）のスクリプトは、それぞれのコンポーネント・ページから個別に読み込まれます。
