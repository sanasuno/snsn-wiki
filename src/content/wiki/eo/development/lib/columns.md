---
title: Kolumna aranĝo
description: Disvolvigaj notoj pri la kolumna aranĝo (la Columns/Col-komponantoj kaj ::::columns-sintakso).
order: 24
aliases: [Columns.astro, Col.astro]
tags: [komponanto, sintakso]
date: 2026-12-28
updated: 2026-12-28
stableId: 7dec33e7-f2b9-4e63-bbaf-210ee3468b25
---
`@components/Columns.astro` / `@components/Col.astro` estas la kolumnaranĝaj komponantoj. La artikola sintakso estas pritraktata de `remarkDirectives` en `@lib/directives/index.ts`, kaj stilado de `@styles/columns.css`.

## Uzado
```astro
<Columns cols={2}>
    <Col>Maldekstra kolumno</Col>
    <Col>Dekstra kolumno</Col>
</Columns>
```
En artikolaj tekstoj skribu ĝin kiel nestitajn ujdirektivojn (diskutaj afiŝoj iras laŭ la sama vojo).

```md
::::columns{cols=2}
:::col
Maldekstra kolumno
:::
:::col
Dekstra kolumno
:::
::::
```

## Ekzemplo
::::columns{cols=2}
:::col
Ĉi tiu estas la maldekstra kolumno. Propra sintakso kiel :kbd[Ctrl] ankaŭ funkcias ene de kolumnoj.
:::
:::col
Ĉi tiu estas la dekstra kolumno. Se la kolumnnombro ne kongruas, kolumnoj faldiĝas al pluraj vicoj.
:::
::::

## Reguloj
- `cols` estas entjero de 2 ĝis 4. Kiam ellasita, kolumnoj aranĝiĝas aŭtomate laŭ larĝo (minimumo 200px). Eksterintervalaj aŭ frakciaj valoroj estas eraroj.
- `cols` estas portata de atributo `data-cols`, ne enliniaj stiloj, ĉar la artikola sanigilo forĵetas `grid-template-columns`.
- Sur ekranoj 640px aŭ pli mallarĝaj, kolumnoj kolapsas al unu.
- Neniuj kolumnoj, ne-kolumna infano aŭ `:::col` ekster `::::columns` estas eraro.
