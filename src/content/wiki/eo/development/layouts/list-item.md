---
title: Listero
description: Disvolvigaj notoj pri la paĝera komponanto por listpaĝoj.
order: 9
aliases: [ListPageItem.astro]
tags: [Aranĝo]
date: 2026-12-07
updated: 2026-12-25
stableId: 36ad5b8a-4477-41fb-81d4-efd07b96b296
---
`@layouts/ListPageItem.astro` estas la paĝera komponanto uzata en la listo de lastaj ĝisdatigoj de la hejmpaĝo, la [[Paĝlisto]], kategoriaj paĝoj kaj etikedaj paĝoj.

## Props
```ts
interface Props {
    page: CollectionEntry<'wiki'>;
    locale: Locale;
}
const { page, locale } = Astro.props;
const shown = page.data.updated ?? page.data.date;
const wikiPages = await getPublishedWikiPages();
const category = getCategory(getCategoryId(page, wikiPages));
const pageLocale = getLocale(page.id);
const isFallback = pageLocale !== locale;
const contentLang = isFallback ? pageLocale : undefined;
```
- La montrata dato estas la ĝisdatiga dato, se ĝi ekzistas, alie la kreodato. Se neniu ekzistas, la datkolumno mem ne estas montrata (la nuna dato/horo ne estas anstataŭigata).
- Kiam ne estas artikolo en la montra lokaĵo kaj artikolo en alia lokaĵo estas anstataŭigata, atributo `lang` estas aldonata al la titolo kaj priskribo, kaj rezerva insigno estas montrata.

## Montro
```astro
<li class="listpage-item" data-tags={JSON.stringify(page.data.tags)} data-title={page.data.title} data-date={page.data.date?.getTime()} data-updated={shown?.getTime()}>
    <div class="listpage-item-left">
        <div class="listpage-item-content">
            <a href={getWikiUrl(page.id, locale)} class="listpage-item-title">
                <i class="far fa-file-lines" aria-hidden="true"></i>
                {title}
            </a>
            {tags.length > 0 && (
                <div class="listpage-item-tags">
                    {tags.map((tag) => (
                        <a href={getTagUrl(locale, tag)} class="listpage-item-tag">#{tag}</a>
                    ))}
                </div>
            )}
        </div>
        {description && <p class="listpage-item-description">{description}</p>}
    </div>
    {shown && (
        <div class="listpage-item-right">
            <p class="listpage-item-updated listpage-item-date-shown">
                <i class={updated ? 'fas fa-clock-rotate-left' : 'far fa-calendar-plus'} aria-hidden="true"></i>
                {formatDate(shown, locale)}
            </p>
            {date && (
                <p class="listpage-item-updated listpage-item-date-created" hidden>
                    <i class="far fa-calendar-plus" aria-hidden="true"></i>
                    {formatDate(date, locale)}
                </p>
            )}
        </div>
    )}
</li>
```
1. La titolo estas montrata kun piktogramo `fa-file-lines` kiel ligilo al la vikipaĝo. La URL estas generata per <code>[[path.ts#getWikiUrl|getWikiUrl()]]</code>.
2. Ligilo al la kategorio (bazita sur la gepatra paĝo ĉe subpaĝoj, `getCategoryId()` en [[pages.ts]]) kaj la etikedoj (ligiloj al etikedaj paĝoj en la formo `#etikednomo`) estas montrataj.
3. La priskriba teksto estas montrata, kiam `description` ekzistas.
4. La dato estas montrata dekstre. La piktogramo estas `fa-clock-rotate-left` por la ĝisdatiga dato kaj `fa-calendar-plus` por la kreodato, kaj la dato estas formatata per <code>[[date.ts#formatDate|formatDate()]]</code>. La kreodato estas ankaŭ bildigata kiel aparta elemento kun `hidden` (`.listpage-item-date-created`), kaj kiam la paĝlisto estas ordigata laŭ kreodato, la skripto ŝanĝas la montradon (paĝoj sen kreodato tiam ne havas daton).

La ordigo flanke de la listo estas decidata de la vokanto. `data-tags` / `data-title` / `data-date` / `data-updated` estas legataj de la filtraj kaj ordigaj skriptoj de la [[Paĝlisto]] ([[Paĝfiltra skripto]] kaj [[Paĝordiga skripto]]).
