---
title: メインコンテンツ
description: メインコンテンツの開発メモです。
order: 4
aliases: [MainContent.astro]
tags: [レイアウト]
date: 2026-12-07
updated: 2026-12-25
stableId: d9a6a7ea-fb32-48fb-a3e5-0834ebddd996
---
`@layouts/MainContent.astro` は、本文領域（タイトル・メタ情報・本文）を表示するレイアウトコンポーネントです。[[MainLayout.astro]] から使われます。

## インポート
```ts
import { siteConfig } from '../../src/site.config';
import { t, type Locale } from '@lib/i18n';
import { ensureTrailingSlash, removeTrailingSlash, getLocaleBaseUrl, getWikiUrl, getTalkUrl, getLocale, getNormalizedSlug, getParentSlug, getCategoryUrl, getTagUrl, getCurrentPath } from '@lib/path';
import { findPageBySlug, getPublishedWikiPages, getCategoryId, getSubpages } from '@lib/pages';
import { getCategory, getCategoryArray, getTranslatedCategory, translateCategory } from '@lib/category';
import { formatDate } from '@lib/date';
import Comments from '@components/comments/Comments.astro';
import { getTalkSummary } from '@lib/talk-collection';
```

## Props
```ts
interface Props {
    title: string;
    locale: Locale;
    type: 'home' | 'wiki' | 'talk' | 'category' | 'tag' | 'list' | 'other';
    tags?: string[];
    date?: Date;
    updated?: Date;
    id?: string;
    isSubpage?: boolean;
    isFallback?: boolean;
    fallbackLocale?: Locale;
    stableId?: string;
}
```
- `type` : ページ種別。パンくずやメタ情報の表示条件に使います。
- `id` : ページ ID（ウィキページ）またはカテゴリパス（カテゴリページ）。
- `isFallback` / `fallbackLocale` : フォールバック表示かどうかと、実際に表示している記事のロケール。
- `stableId` : フロントマターの不変ページID。トークリンクとコメント欄（[[コメントライブラリ]]）の対応付けに使います。

## パンくずリスト
```ts
const wikiPages = await getPublishedWikiPages();
const self = type === 'wiki' ? wikiPages.find((p) => p.id === id) : undefined;
const categoryId = self ? getCategoryId(self, wikiPages) : undefined;

const categoryCrumbs: Crumb[] = categoryId
    ? getCategoryArray(categoryId).map((path) => ({
        kind: 'category',
        label: translateCategory(path, locale),
        href: getCategoryUrl(locale, path),
    }))
    : [];

const crumbs: Crumb[] = [
    {
        kind: 'home',
        label: t('homepage.title', locale),
        href: getLocaleBaseUrl(locale)
    },
    ...categoryCrumbs,
    ...(isSubpage ? [{ kind: 'page', label: parentPage?.data.title ?? '', href: parentHref } as Crumb] : []),
    { kind: 'page', label: title, href: '' },
];
const crumbIcons = {
    home: 'fas fa-house',
    category: 'fas fa-folder',
    page: 'far fa-file',
}
```
1. カテゴリは、サブページでは親ページのカテゴリ（[[pages.ts]] の `getCategoryId()`）から導出し、階層ごとにカテゴリページへのリンクにします。
2. 先頭にホーム（ロケール別トップ）、末尾に現在ページ（リンクなし）を置きます。サブページでは親ページの項目も現在ページの前に置きます。
3. 種別ごとにアイコンを付けます（ホーム: `fa-house`、カテゴリ: `fa-folder`、ページ: `fa-file`）。
- パンくずリスト自体は `type === 'wiki'` のときだけ表示します。最後の項目には `aria-current="page"` を付け、項目間には `fa-chevron-right` の区切りを入れます。

## 親ページリンク
```ts
const parentPage = (type === 'wiki' && isSubpage && id)
    ? await findPageBySlug(getParentSlug(id), locale)
    : undefined;
const parts = removeTrailingSlash(currentPath).split('/');
const parentHref = type === 'wiki'
    ? (parentPage ? getWikiUrl(parentPage.id, locale) : '')
    : ensureTrailingSlash(parts.slice(0, -1).join('/'));
const parentLabel = type === 'wiki'
    ? parentPage?.data.title
    : type === 'category'
        ? translateCategory(id?.split('/').slice(0, -1).join('/') ?? '', locale) || t('category-page.title', locale)
        : type === 'tag'
            ? t('tagpage.title', locale)
            : '';
```
1. ウィキページのサブページでは、親スラッグから <code>[[pages.ts#findPageBySlug|findPageBySlug()]]</code> で親ページを引き、そのタイトルをラベルにします。親ページの存在は [[pages.ts]] の検証で保証されます。
2. カテゴリページでは親カテゴリ名（ルートカテゴリの場合はカテゴリ一覧のタイトル）、タグページではタグ一覧のタイトルをラベルにし、リンク先は現在パスの1階層上です。
- `isSubpage` かつリンク先があるときだけ、`fa-arrow-left` 付きで表示します。

## メタ情報と本文
```astro
<main class="main-content" id="main-content" tabindex="-1">
    {isFallback && (
        <div class="fallback-notice" role="note">
            <i class="fas fa-triangle-exclamation" aria-hidden="true"></i>
            <span>{t('fallback.notice', locale)}</span>
        </div>
    )}
```
- フォールバック表示のとき、本文の前に通知を表示します。本文中のウィキリンクは [[フォールバックリンクスクリプト]] が表示ロケール向けに書き換えます。

- タイトルは `h1` で表示します。フォールバック表示では `lang` 属性に実際の記事のロケール（`fallbackLocale`）を設定します。
- メタ情報は、ウィキページではカテゴリ（カテゴリページへのリンク、未分類の場合は「未分類」表示）、作成日（`fa-calendar-plus`）と更新日（`fa-clock-rotate-left`）を表示します。日付は <code>[[date.ts#formatDate|formatDate()]]</code> で整形します。
- 直下のサブページがある場合は、タイトルの下にサブページへのリンク一覧を表示します（[[pages.ts]] の `getSubpages()`、order → タイトル順）。
- 本文は `<slot />` で受け取ります。トップ・カテゴリ・タグ・ページ一覧では `list-page-body`、それ以外は `article-content` クラスを付けます。本文の末尾にはタグ（`#タグ名` 形式のリンク）を表示します。
- ウィキページでは、メタ情報にトークページ（編集議論、[[トークページ]]）へのリンクを表示します。`siteConfig.talkPage` が `false` の場合と、`stableId` の無い記事では表示しません。ラベルは [[トークライブラリ]] の `getTalkSummary()` で未解決件数を出し分けます。
- ウィキページの本文末尾にはコメント欄（`Comments` コンポーネント）を置きます。provider が `none`（既定）のときは何も描画されません。
