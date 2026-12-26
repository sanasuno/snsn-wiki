---
title: Kaplinia CSS
description: Disvolvigaj notoj pri la kaplinia CSS.
order: 5
tags: [Aranĝo, CSS]
date: 2026-12-07
updated: 2026-12-07
isSubpage: true
stableId: 8c8bc32b-017d-4516-9ee1-691d54158f60
---
`@styles/header.css` estas la dosiero, kiu priskribas la stilojn de la [[Kaplinio]].

## Kaplinio mem
```css
.site-header {
    /* sticky でスクロールに追従する */
}
```
- `.site-header`: La kaplinio mem. Ĝi sekvas la rulumadon per `position: sticky`.
- `.site-header :is(a, button):focus-visible`: Unuecigas la fokusmontro.
- `.site-header > :not(.header-site-title)`: Malhelpas, ke elementoj krom la reteja titolo ŝrumpu.

## Flankbreta ŝaltbutono
```css
.sidebar-toggle {
    display: none;
}

@media (--sidebar-collapsed) {
    .sidebar-toggle {
        display: flex;
    }
}
```
- Montrata nur sub `--sidebar-collapsed` ([[PostCSS]]). Ŝanĝon de la piktogramo (`fa-bars` / `fa-xmark`) faras la [[Flankbreta skripto]].

## Reteja titolo kaj navigado
- `.header-site-title`: La reteja titolo. Mallongigata per tripunkto, kiam longa.
- `.header-nav` / `.header-nav a`: La kaplinia navigado. La ligilo de la nuna paĝo estas emfazata per la klaso `active`.
- `.header-nav-link.has-icon .header-nav-label`: Regas la etikedmontro de ligiloj kun piktogramoj.
- Sub `--sidebar-collapsed` la navigado mem estas kaŝata, kaj sub `--header-compact` la etikedoj estas kaŝataj, tiel ke nur piktogramoj estas montrataj.

## Tema ŝaltbutono
- `.theme-toggle`: La tema ŝaltbutono.
- `.theme-toggle .theme-icon-light` / `.theme-icon-dark`: Montras la sunan/lunan piktogramon laŭ `data-theme`. Ŝanĝon de la temo mem faras la [[Tema skripto]].

## Lingvoŝanĝilo
La lingvoŝanĝilo estas falmenuo el elemento `<details>` ([[Kaplinio]]).

- `.language-switcher`: La falmenuo mem. Ĝi estas la referenco por loki la menuon.
- `.language-switcher > summary`: La malferma/ferma butono. La defaŭlta markilo (`::-webkit-details-marker`) estas forigata.
- `.language-switcher:has(> summary:focus-visible)`: Metas la fokusmontro al la flanko de `summary`.
- `.language-switcher-menu`: La menuo de lingvolisto. Absolute lokita sub `summary`.
- `.language-switcher-menu a` / `a[aria-current]`: Lingvaj ligiloj. La nuna lokaĵo estas emfazata.
- `.language-switcher-arrow`: La sagpiktogramo. Ĝi rotacias dum malfermo.
