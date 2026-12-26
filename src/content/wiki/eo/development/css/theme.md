---
title: Temaj CSS-variabloj
description: Disvolvigaj notoj pri la temaj CSS-variabloj.
order: 2
aliases: [theme.css]
tags: [CSS, Aranĝo]
date: 2026-11-02
updated: 2026-12-20
stableId: 9fdab049-0d2b-4a07-871c-fb561f985c64
---
`theme.css` estas la dosiero, kiu difinas CSS-variablojn kiel la temajn kolorojn.

## Aranĝaj dimensioj
Difinas la dimensiojn de ĉiu parto de la aranĝo kiel CSS-variablojn en `:root`.
- Agordas la larĝon kaj remburaĵon de ĉiu parto uzante la valorojn de `layout.tokens.json` difinitajn en `postcss.config.cjs`.

```css
:root {
    --header-height: 56px;
    --content-padding: var(--content-padding-wide);

    --z-header: 100;
    --z-drawer: 999;
    --z-drawer-button: 1000;
}

@media(--subpanel-collapsed) {
    :root {
        --content-padding: var(--content-padding-medium);
    }
}

@media(--sidebar-collapsed) {
    :root {
        --content-padding: var(--content-padding-narrow);
    }
}
```

## Koloraj variabloj
La CSS-variabloj de la hela temo estas difinitaj en `:root`, kaj tiuj de la malhela temo en `:root[data-theme="dark"]`. Tema ŝanĝo okazas per la atributo `data-theme` ([[Kaplinio]]).

La ĉefaj variabloj estas jenaj.
- `--color-bg` / `--color-bg-secondary` / `--color-bg-tertiary` : Fonaj koloroj (ĉiu havas ŝveban variablon)
- `--color-bg-accent` / `--color-bg-code` : Akcenta fono kaj koda fono
- `--color-bg-mark` / `--color-text-mark` : Fonaj kaj tekstaj koloroj de serĉaj trafoj (`<mark>`)
- `--color-text` / `--color-text-muted` : Tekstaj koloroj
- `--color-border` / `--color-border-hover` / `--color-border-accent` : Randaj koloroj
- `--color-accent` / `--color-accent-hover` / `--color-accent-active` / `--color-accent-light` / `--color-accent-text` : Akcentaj koloroj
- `--color-link` / `--color-link-hover` / `--color-link-visited` : Ligilaj koloroj
- `--color-wikilink` / `--color-wikilink-missing` : Koloroj de vikiligiloj kaj mankantaj ligiloj ([[wikilink.ts]])

## Variabloj de rondaj anguloj
- `--radius-sm` : Malgrandaj rondaj anguloj
- `--radius-md` : Mezgrandaj rondaj anguloj
- `--radius-lg` : Grandaj rondaj anguloj

## Ombrovariabloj
- `--shadow-sm` : Malgranda ombro
- `--shadow-md` : Mezgranda ombro
- `--shadow-lg` : Granda ombro

## Transiraj variabloj
- `--transition` : Transiro

## Tiparaj variabloj
- `--font-sans` : Teksta tiparo
- `--font-mono` : Unuspaca tiparo
- `--font-serif` : Serifa tiparo

La koloroj de kodblokoj (`pre[data-language]`; la eligo de Sätteri ne ricevas la klason `.astro-code`) estas superregataj en la malhela temo per la variabloj `--shiki-dark*`.
