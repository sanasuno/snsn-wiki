---
title: CSS de ĉefa enhavo
description: Disvolvigaj notoj pri la CSS de ĉefa enhavo.
order: 7
tags: [CSS]
date: 2026-12-07
updated: 2026-12-07
isSubpage: true
stableId: 18db1fb8-9e8b-4f3a-859f-e6294f86147a
---
`@styles/main-content.css` estas la dosiero, kiu priskribas la stilojn de la [[Ĉefa enhavo]] kaj de la ĉefa teksto. Ĝi estas la plej granda el la CSS-dosieroj.

## Tekstareo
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
- La maksimuma larĝo de la ĉefa teksto estas regata per ĵetonoj (`--content-max-width`, `--content-padding`, [[PostCSS]]). Ĉe paĝoj sen subpanelo ĝi estas plilarĝigata je la subpanela kolumno, kaj ĉe larĝoj, kie la subpanelo fariĝas tirkesto, ĝi estas restarigata.
- `.main-content:focus` forigas la konturon, ĉar ĝi estas la celo de la saltligilo.
- `.main-content table` estas farata horizontale rulumebla blokmontro (tabeloj en la ĉefa teksto ĝenerale).

## Paĝa kaplinio
- `.page-header`: La kaplinia areo. Disiga linio estas metata sube.
- `.fallback-notice`: La avizo pri rezerva montro. Montrata kiel strio kun fonkoloro.
- `.breadcrumb` / `.breadcrumbs`: La panpecoj. Eroj estas aranĝitaj horizontale kaj liniorompiĝas, kaj la piktogramo de la disigilo (`.breadcrumb__separator`) estas farata malgranda. La nuna ero (`.breadcrumb__current`) ne estas ligilo.
- `.page-title`: La paĝa titolo.
- `.subpage-back`: La reenligilo al la gepatra paĝo.
- `.page-meta` / `.page-meta-category` / `.page-meta-dates` / `.page-date`: La montro de la kategorio kaj de la kreo-/ĝisdatigaj datoj.

## Artikola teksto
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
- La japana ĉefa teksto havas lini-alton 1.8 kaj liniorompiĝas ĉe frazeraj limoj per `word-break: auto-phrase`.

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
- Vikiligiloj estas kolorataj sen substreko, kaj substreko aperas ĉe ŝvebo. Mankantaj ligiloj estas distingataj per streketita substreko. La koloroj estas `--color-wikilink` / `--color-wikilink-missing` el [[Temaj CSS-variabloj]].
- Ordinaraj ligiloj estas substrekitaj per `:where(a)`, kaj iliaj vizititaj kaj ŝvebaj koloroj ŝanĝiĝas.

Ĉefaj stiloj por tekstelementoj:
- Rubrikoj (`h1`–`h6`): Grasaj, lini-alto 1.3. `h1` / `h2` ricevas substrekon.
- Listoj (`ul` / `ol`): La supraj/subaj marĝenoj de ennestigitaj listoj estas streĉataj.
- Citaĵoj (`blockquote`): Akcentkolora linio kaj fono maldekstre. `cite` estas montrata kiel bloko kiel la fonto.
- Kodo: Enlinia kodo (`:not(pre)>code`) kaj kodblokoj (`pre`) estas distingataj.
- Tabeloj (`table` / `th` / `td`): La fono ŝanĝiĝas ĉe vica ŝvebo.
- Bildoj (`img`), disigaj linioj (`hr`), etikedoj (`.page-tags` / `.page-tag`).

## Listpaĝoj
- `.list-page-counter`: La montro de eronombro.
- `.list-page-content` / `.list-page-section` / `.list-page-section-header` / `.list-page-section-title` / `.list-page-section-count`: La sekcia strukturo de kategoriaj kaj etikedaj listoj ([[Kategoria paĝo]] kaj [[Etikeda paĝo]]).
- `.list-page-item` kaj sube: La stiloj por la [[Listero]]. La titolo kaj etikedoj estas metataj maldekstre kaj la dato dekstre.
