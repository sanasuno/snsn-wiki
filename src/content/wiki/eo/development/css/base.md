---
title: Baza CSS
description: Disvolvigaj notoj pri la baza CSS.
order: 3
tags: [Disvolvigaj notoj]
date: 2026-10-20
stableId: 11bf1e70-2deb-4c84-a209-cc088ff49b0f
---
`@styles/base.css` estas la dosiero, kiu priskribas la ĝeneralajn stilojn.

## Restarigo per universala selektilo
```css
*,
*::before,
*::after {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
}
```
- Nuligas la spacojn, kiel `margin` kaj `padding`, de ĉiuj elementoj (inkluzive pseŭdoelementojn).
- `box-sizing: border-box` : Inkluzivas `padding` kaj `border` en `width` / `height`. Tio malhelpas misaranĝon pro elstara remburaĵo.

## Bazaj agordoj
Aplikas la bazajn agordojn al la elemento `html`.

```css
html {
    font-size: 100%;
    scroll-padding-top: calc(var(--header-height) + 8px);
    scroll-behavior: smooth;
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
}
```

- `font-size` : Agordas la tiparan grandecon, kiu servas kiel referenca valoro por la unuo `rem`.
- `scroll-padding-top` : Rezervas spacon tiel, ke ĉe salto per ankra ligilo la rubriko ne tuŝas la fiksitan kaplinion.
- `scroll-behavior` : Glatigas la ruladon ene de la paĝo.
- `-webkit-font-smoothing` : Glatigas la tiparan bildigon.
- `-moz-osx-font-smoothing` : Glatigas la tiparan bildigon.

## Subteno de reduktita movo
Por uzantoj kun `prefers-reduced-motion: reduce`, malŝaltas la glatan ruladon kaj transirojn/animaciojn.
```css
@media (prefers-reduced-motion: reduce) {
    html {
        scroll-behavior: auto;
    }
    *,
    *::before,
    *::after {
        transition-duration: 0.01ms !important;
        animation-duration: 0.01ms !important;
    }
}
```

## Bazaj stiloj
Agordas la bazajn stilojn por la elemento `body`.
```css
body {
    margin: 0;
    padding: 0;
    font-family: var(--font-sans);
    background-color: var(--color-bg);
    color: var(--color-text);
    line-height: 1.6;
}
```
- `margin: 0;` kaj `padding: 0;` estas ankaŭ agorditaj per la universala selektilo, sed ĉi tie garantiitaj kiel defenda deklaro.

## Kaŝitaj elementoj
Kaŝas elementojn kun la atributo `[hidden]`.
```css
[hidden] {
    display: none !important;
}
```
- `!important` certigas, ke ili estas kaŝitaj.

## Saltligilo
Agordas la stilojn por la [[Kaplinio#Saltligilo|saltligilo]].
```css
.skip-link {
    position: absolute;
    left: 8px;
    top: -100px;
    z-index: calc(var(--z-header) + 1);
    padding: 8px 12px;
    background-color: var(--color-bg);
    color: var(--color-accent-text);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-sm);
}

.skip-link:focus {
    top: 8px;
}
```
- Lokas ĝin ekster la ekrano per `position: absolute` kaj montras ĝin sur la ekrano kiam ĝi ricevas fokuson.
