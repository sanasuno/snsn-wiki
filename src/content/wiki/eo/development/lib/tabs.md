---
title: Langetoj
description: Disvolvigaj notoj pri langetoj (la Tabs/Tab-komponantoj kaj ::::tabs-sintakso).
order: 23
aliases: [Tabs.astro, Tab.astro]
tags: [komponanto, sintakso]
date: 2026-12-28
updated: 2026-12-28
stableId: 673719d5-1c23-4123-869a-e1a76c8bb2f7
---
`@components/Tabs.astro` / `@components/Tab.astro` estas la langetaj komponantoj. La artikola sintakso estas pritraktata de `remarkDirectives` en `@lib/directives/index.ts`, inicialigo de `@scripts/tabs.ts`, kaj stilado de `@styles/tabs.css`.

## Uzado
```astro
<Tabs>
    <Tab label="概要">本文</Tab>
    <Tab label="詳細">本文</Tab>
</Tabs>
```
En artikolaj tekstoj skribu ĝin kiel nestitajn ujdirektivojn (diskutaj afiŝoj iras laŭ la sama vojo).

```md
::::tabs
:::tab[概要]
本文
:::
:::tab[詳細]
本文
:::
::::
```

::::tabs
:::tab[概要]
本文
:::
:::tab[詳細]
本文
:::
::::

## Reguloj
- Sen JS, ĉiuj paneloj stakiĝas vertikale kaj restas legeblaj. Neaktivaj paneloj kaŝiĝas nur post inicialigo. Presado ankaŭ montras ĉiujn panelojn.
- La inicialiga skripto generas navigajn butonojn el la `data-label` de ĉiu panelo. Ĝi metas `role="tablist"` / `tab` / `tabpanel` kaj `aria-selected`, kaj subtenas sagklavojn, Home kaj End.
- Nestitaj langetoj funkcias sendepende, ĉar nur rektaj infanaj paneloj estas celataj.
- Mankanta etikedo, neniuj paneloj, ne-langeta infano aŭ `:::tab` ekster `::::tabs` estas eraro.
- Titoloj ene de paneloj aperas en la enhavtabelo, kaj la teksto estas en la serĉindekso.
