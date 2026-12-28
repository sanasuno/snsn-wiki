---
title: Main content CSS
description: Development notes on the main content CSS.
order: 7
tags: [CSS]
date: 2026-12-07
updated: 2026-12-07
isSubpage: true
stableId: 18db1fb8-9e8b-4f3a-859f-e6294f86147a
---
`@styles/main-content.css` is the file that describes the styles for the [[Main content]] and the body. It is the largest of the CSS files.

## Body area
```css
.main-content {
    grid-area: main;
    width: 100%;
    min-width: 0;
    max-width: calc(var(--content-max-width) + var(--content-extra-width, 0px) + 2 * var(--content-padding));
    margin-inline: auto;
    padding: 32px var(--content-padding);
}

/* サブパネル無しのページ
   サブパネル列の分だけ本文の上限幅を広げる */
.layout:where(.no-subpanel) {
    --content-extra-width: var(--subpanel-width);
}

/* サブパネルがドロワーになる幅
   サブパネルが非表示になるので、本文の上限幅を元に戻す */
@media (--subpanel-collapsed) {
    .layout:where(.no-subpanel) {
        --content-extra-width: 0px;
    }
}
```
- The maximum width of the body is controlled by tokens (`--content-max-width`, `--content-padding`, [[PostCSS]]). On pages without a subpanel it is widened by the subpanel column, and at widths where the subpanel becomes a drawer it is restored.
- `.main-content:focus` removes the outline, since it is the destination of the skip link.
- `.main-content table` is made a horizontally scrollable block display (tables in the body in general).

## Page header
- `.page-header`: The header area. A divider line is placed below.
- `.fallback-notice`: The fallback display notice. Shown as a band with a background color.
- `.breadcrumb` / `.breadcrumbs`: The breadcrumbs. Items are laid out horizontally and wrap, and the separator (`.breadcrumb__separator`) icon is made small. The current item (`.breadcrumb__current`) is not a link.
- `.page-title`: The page title.
- `.subpage-back`: The back link to the parent page.
- `.page-meta` / `.page-meta-category` / `.page-meta-dates` / `.page-date`: The display of the category and the creation/updated dates.

## Article body
```css
.article-content {
    padding-bottom: 24px;
    overflow-wrap: break-word;
    word-break: auto-phrase;
}

.article-content:lang(ja) {
    line-height: 1.8;
}
```
- The Japanese body has a line height of 1.8 and wraps at phrase boundaries with `word-break: auto-phrase`.

```css
.article-content a.wikilink {
    color: var(--color-wikilink);
    text-decoration: none;
    border-bottom: 1px solid transparent;
    transition: border-color 150ms ease;
}

.article-content a.wikilink:hover {
    border-bottom-color: var(--color-wikilink);
}

.article-content a.wikilink.wikilink-missing {
    color: var(--color-wikilink-missing);
    border-bottom: 1px dashed var(--color-wikilink-missing);
}
```
- Wikilinks are colored without an underline, and an underline appears on hover. Missing links are distinguished by a dashed underline. The colors are `--color-wikilink` / `--color-wikilink-missing` from [[Theme CSS variables]].
- Ordinary links are underlined with `:where(a)`, and their visited and hover colors change.

Main styles for body elements:
- Headings (`h1`–`h6`): Bold, line height 1.3. `h1` / `h2` get an underline.
- Lists (`ul` / `ol`): The top/bottom margins of nested lists are tightened.
- Blockquotes (`blockquote`): An accent-colored line and background on the left. `cite` is shown as a block as the source.
- Code: Inline code (`:not(pre)>code`) and code blocks (`pre`) are distinguished.
- Tables (`table` / `th` / `td`): The background changes on row hover.
- Images (`img`), divider lines (`hr`), tags (`.page-tags` / `.page-tag`).

## List pages
- `.list-page-counter`: The item count display.
- `.list-page-content` / `.list-page-section` / `.list-page-section-header` / `.list-page-section-title` / `.list-page-section-count`: The section structure of category and tag lists ([[Category page]] and [[Tag page]]).
- `.list-page-item` and below: The styles for the [[List item]]. The title and tags are placed on the left and the date on the right.
