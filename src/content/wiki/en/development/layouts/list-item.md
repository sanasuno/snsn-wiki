---
title: List item
description: Development notes on the page item component for list pages.
order: 9
aliases: [ListPageItem.astro]
tags: [Layout]
date: 2026-12-07
updated: 2026-12-25
stableId: 36ad5b8a-4477-41fb-81d4-efd07b96b296
---
`@layouts/ListPageItem.astro` is the page item component used in the recent updates list on the home page, the [[Page list]], category pages, and tag pages.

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
- The date shown is the updated date if there is one, otherwise the creation date. If neither exists, the date column itself is not shown (the current date/time is not substituted).
- When there is no article in the display locale and an article in another locale is substituted, a `lang` attribute is added to the title and description, and a fallback badge is shown.

## Display
```astro
<li class="list-page-item" data-tags={JSON.stringify(page.data.tags)} data-title={page.data.title} data-date={page.data.date?.getTime()} data-updated={shown?.getTime()}>
    <div class="list-page-item-left">
        <div class="list-page-item-content">
            <a href={getWikiUrl(page.id, locale)} class="list-page-item-title">
                <i class="far fa-file-lines" aria-hidden="true"></i>
                {title}
            </a>
            {tags.length > 0 && (
                <div class="list-page-item-tags">
                    {tags.map((tag) => (
                        <a href={getTagUrl(locale, tag)} class="list-page-item-tag">#{tag}</a>
                    ))}
                </div>
            )}
        </div>
        {description && <p class="list-page-item-description">{description}</p>}
    </div>
    {shown && (
        <div class="list-page-item-right">
            <p class="list-page-item-updated list-page-item-date-shown">
                <i class={updated ? 'fas fa-clock-rotate-left' : 'far fa-calendar-plus'} aria-hidden="true"></i>
                {formatDate(shown, locale)}
            </p>
            {date && (
                <p class="list-page-item-updated list-page-item-date-created" hidden>
                    <i class="far fa-calendar-plus" aria-hidden="true"></i>
                    {formatDate(date, locale)}
                </p>
            )}
        </div>
    )}
</li>
```
1. The title is shown with a `fa-file-lines` icon as a link to the wiki page. The URL is generated with <code>[[path.ts#getWikiUrl|getWikiUrl()]]</code>.
2. A link to the category (based on the parent page for subpages, `getCategoryId()` in [[pages.ts]]) and the tags (links to tag pages in the `#tag name` form) are shown.
3. The description text is shown when there is a `description`.
4. The date is shown on the right. The icon is `fa-clock-rotate-left` for the updated date and `fa-calendar-plus` for the creation date, and the date is formatted with <code>[[date.ts#formatDate|formatDate()]]</code>. The creation date is also rendered as a separate element with `hidden` (`.list-page-item-date-created`), and when the page list is sorted by creation date the script switches the display (pages without a creation date have no date during that time).

The sort order on the list side is decided by the caller. `data-tags` / `data-title` / `data-date` / `data-updated` are read by the filter and sort scripts of the [[Page list]] ([[Page filter script]] and [[Page sort script]]).
