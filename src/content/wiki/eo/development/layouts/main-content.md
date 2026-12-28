---
title: Ĉefa enhavo
description: Disvolvigaj notoj pri la ĉefa enhavo.
order: 4
aliases: [MainContent.astro]
tags: [Aranĝo]
date: 2026-12-07
updated: 2026-12-25
stableId: d9a6a7ea-fb32-48fb-a3e5-0834ebddd996
---
`@layouts/MainContent.astro` estas la aranĝa komponanto, kiu montras la tekstareon (titolon, metainformojn kaj ĉefan tekston). Ĝi estas uzata el [[MainLayout.astro]].

## Importoj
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
- `type`: La paĝotipo. Uzata por la montraj kondiĉoj de panpecoj kaj metainformoj.
- `id`: La paĝa ID (vikipaĝo) aŭ kategoria vojo (kategoria paĝo).
- `isFallback` / `fallbackLocale`: Ĉu temas pri rezerva montro, kaj la lokaĵo de la efektive montrata artikolo.
- `stableId`: La neŝanĝebla paĝa ID el la frontmatter. Uzata por asocii la diskutligilon kaj la komentan sekcion ([[Komenta biblioteko]]).

## Panpecoj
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
1. La kategorio estas derivata, ĉe subpaĝoj, el la kategorio de la gepatra paĝo (`getCategoryId()` en [[pages.ts]]), kaj ĉiu nivelo estas farata ligilo al sia kategoria paĝo.
2. Hejmo (la laŭlokaĵa ĉefpaĝo) estas metata unue kaj la nuna paĝo (sen ligilo) laste. Ĉe subpaĝoj, la ero de la gepatra paĝo estas ankaŭ metata antaŭ la nuna paĝo.
3. Piktogramo estas aldonata laŭ tipo (hejmo: `fa-house`, kategorio: `fa-folder`, paĝo: `fa-file`).
- La panpecoj mem estas montrataj nur kiam `type === 'wiki'`. La lasta ero ricevas `aria-current="page"`, kaj disigilo `fa-chevron-right` estas metata inter eroj.

## Ligilo al gepatra paĝo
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
1. Ĉe subpaĝo de vikipaĝo, la gepatra paĝo estas serĉata el la gepatra slug per <code>[[pages.ts#findPageBySlug|findPageBySlug()]]</code> kaj ĝia titolo estas uzata kiel etikedo. La ekzisto de la gepatra paĝo estas garantiata de la validigo en [[pages.ts]].
2. Ĉe kategoria paĝo, la nomo de la gepatra kategorio (la titolo de la kategorilisto ĉe radika kategorio) estas la etikedo; ĉe etikeda paĝo, la titolo de la etikedlisto estas la etikedo; kaj la ligila celo estas unu nivelo super la nuna vojo.
- Montrata kun `fa-arrow-left` nur kiam `isSubpage` kaj ligila celo ekzistas.

## Metainformoj kaj ĉefa teksto
```astro
<main class="main-content" id="main-content" tabindex="-1">
    {isFallback && (
        <div class="fallback-notice" role="note">
            <i class="fas fa-triangle-exclamation" aria-hidden="true"></i>
            <span>{t('fallback.notice', locale)}</span>
        </div>
    )}
```
- Ĉe rezerva montro, avizo estas montrata antaŭ la ĉefa teksto. Vikiligiloj en la ĉefa teksto estas reskribataj por la montra lokaĵo de la [[Rezerva ligila skripto]].

- La titolo estas montrata kiel `h1`. Ĉe rezerva montro, la efektiva artikola lokaĵo (`fallbackLocale`) estas metata en la atributon `lang`.
- La metainformoj montras, ĉe vikipaĝoj, la kategorion (ligilon al la kategoria paĝo, aŭ montradon «senkategoria», kiam senkategoria), la kreodaton (`fa-calendar-plus`) kaj la ĝisdatigan daton (`fa-clock-rotate-left`). Datoj estas formatataj per <code>[[date.ts#formatDate|formatDate()]]</code>.
- Kiam rektaj subpaĝoj ekzistas, listo de ligiloj al la subpaĝoj estas montrata sub la titolo (`getSubpages()` en [[pages.ts]], en ordo order → titolo).
- La ĉefa teksto estas ricevata per `<slot />`. La hejma, kategoria, etikeda kaj paĝlista paĝoj ricevas la klason `list-page-body`, kaj aliaj ricevas `article-content`. Etikedoj (ligiloj en la formo `#etikednomo`) estas montrataj fine de la ĉefa teksto.
- Ĉe vikipaĝoj, ligilo al la diskutpaĝo (redakta diskuto, [[Diskutpaĝoj]]) estas montrata en la metainformoj. Ĝi ne estas montrata, kiam `siteConfig.talkPage` estas `false`, aŭ ĉe artikoloj sen `stableId`. La etikedo varias laŭ la nombro de nesolvitaj eroj el `getTalkSummary()` en la [[Diskuta biblioteko]].
- Komenta sekcio (la komponanto `Comments`) estas metata fine de la ĉefa teksto de vikipaĝoj. Kiam la provizanto estas `none` (la defaŭlto), nenio estas bildigata.
