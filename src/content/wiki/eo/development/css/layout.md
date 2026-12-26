---
title: Aranĝa CSS
description: Disvolvigaj notoj pri la aranĝa CSS uzanta CSS Grid.
order: 4
tags: [CSS, Aranĝo]
date: 2026-11-02
updated: 2026-12-20
stableId: e5bcb5ba-1ccd-479d-ab47-d04891b75b9f
---
`layout.css` estas la dosiero, kiu priskribas la aranĝan CSS uzantan CSS Grid.
- Uzas [[PostCSS]] por ŝanĝi la kolumnan montradon laŭ la ekrana larĝo.

## Baza strukturo de la aranĝo
Difinas la bazan strukturon de la aranĝo per `CSS Grid`.
- Difinas la larĝojn de la flankbreto, ĉefa enhavo kaj subpanelo per `grid-template-columns`.

```css
.layout {
    display: grid;
    grid-template-columns: var(--sidebar-width) minmax(0, 1fr) var(--subpanel-width);
    grid-template-areas: "sidebar main sub";
    min-height: calc(100dvh - var(--header-height));
}
```

- Kiam ne estas subpanelo, ŝanĝas al du kolumnoj: flankbreto kaj ĉefa enhavo.

```css
.layout:where(.no-subpanel) {
    grid-template-columns: var(--sidebar-width) minmax(0, 1fr);
    grid-template-areas: "sidebar main";
    --content-padding: var(--content-padding-wide);
}
```

- Ĉe larĝoj, kie la larĝa remburaĵo ne eniĝas en la aranĝo sen subpanelo, ŝanĝas la remburaĵon de la ĉefa enhavo al medium.

```css
@media (--nosub-narrow) {
    .layout:where(.no-subpanel) {
        --content-padding: var(--content-padding-medium);
    }
}
```

- Kiam la subpanelo estas faldita, ŝanĝas al du kolumnoj: flankbreto kaj ĉefa enhavo.

```css
@media (--subpanel-collapsed) {
    .layout {
        grid-template-columns: var(--sidebar-width) minmax(0, 1fr);
        grid-template-areas: "sidebar main";
    }
}
```

- Kiam la flankbreto estas faldita, ŝanĝas al unu kolumno nur el ĉefa enhavo.

```css
@media (--sidebar-collapsed) {
    .layout {
        grid-template-columns: minmax(0, 1fr);
        grid-template-areas: "main";
    }
    .layout:where(.no-subpanel) {
        --content-padding: var(--content-padding-narrow);
    }
}
```

## La subpanelo mem
```css
.subpanel {
    grid-area: sub;
    position: sticky;
    align-self: start;
    top: var(--header-height);
    height: calc(100dvh - var(--header-height));
    overflow-y: auto;
    padding: 10px 16px 24px;
    border-left: 1px solid var(--color-border);
    scrollbar-width: thin;
}

@media (--subpanel-collapsed) {
    .subpanel {
        position: fixed;
        inset: var(--header-height) 0 0 auto;
        width: min(var(--subpanel-width), 90vw);
        background-color: var(--color-bg);
        border-left: 1px solid var(--color-border);
        box-shadow: var(--shadow-lg);
        z-index: var(--z-drawer);
        padding: 20px 16px;
        overflow-y: auto;
        transform: translateX(100%);
        transition: transform 150ms ease, visibility 150ms ease;
        scrollbar-width: thin;
    }

    .subpanel.open {
        transform: translateX(0);
    }

    .subpanel:not(.open) {
        visibility: hidden;
    }
}
```
- Lokas ĝin en la areo `sub` de la krado, fiksas ĝin sub la kaplinio kaj lasas ĝin ruliĝi sendepende.
- Ĉe `--subpanel-collapsed` ([[PostCSS]]) kaj sube, lokas ĝin ekster la dekstra rando de la ekrano kiel tirkeston kaj englitigas ĝin per la klaso `open`. Dum ĝi estas fermita, forigas ĝin el la fokusceloj per `visibility: hidden`. Malfermadon kaj fermadon regas la [[Subpanela skripto]].

## Tirkesta butono
```css
.subpanel-drawer-button {
    display: none;
}

@media (--subpanel-collapsed) {
    .subpanel-drawer-button {
        display: flex;
        align-items: center;
        justify-content: center;
        position: fixed;
        bottom: calc(24px + env(safe-area-inset-bottom));
        right: calc(20px + env(safe-area-inset-right));
        width: 44px;
        height: 44px;
        border-radius: 50%;
        background-color: var(--color-bg-accent);
        color: var(--color-accent);
        border: none;
        cursor: pointer;
        box-shadow: var(--shadow-lg);
        z-index: var(--z-drawer-button);
        transition: background-color 150ms ease, transform 150ms ease;
    }
}
```
- Montras cirklan butonon ĉe la malsupra dekstra angulo de la ekrano nur kiam montrata kiel tirkesto. La pozicio konsideras la sekuran areon. Ĝi iomete grandiĝas ĉe ŝvebo.
