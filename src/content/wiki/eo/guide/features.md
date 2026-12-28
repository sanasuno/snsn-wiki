---
title: Funkcioj
description: Serĉo, grafo, diskutpaĝoj, komentoj kaj aliaj funkcioj.
order: 4
tags: [gvido, funkcioj]
date: 2026-12-28
updated: 2026-12-28
stableId: 691f0983-67f9-4e0f-a7ef-cf7aa427ca85
---
## Plenteksta serĉo
La serĉkesto en la kapo kaj la serĉpaĝo (`/<lokaĵaro>/search/`) serĉas titolojn, aliasojn, etikedojn, tekston kaj eĉ kodblokajn enhavojn. La serĉindekso estas statika JSON generita ĉe konstruo; neniu servilo necesas.

## Liggrafo
Grafpaĝo (`/<lokaĵaro>/graph/`) montras vikiligajn rilatojn, kaj la subpanelo de ĉiu artikolo montras najbaran grafon (minigrafo).

## Paĝlisto, kategorioj, etikedoj
La listo de ĉiuj paĝoj (`/<lokaĵaro>/pages/`) subtenas etikedfiltrado kaj ordigo. Kategoriaj kaj etikedaj listpaĝoj generiĝas aŭtomate. Laste ĝisdatigitaj paĝoj aperas en la flankbreto aŭtomate.

## Diskutpaĝoj
Ĉiu artikolo povas havi redaktan diskuton kiel Markdown en la deponejo. Ĉi tio estas aparta de legantaj komentoj kaj ne dependas de la gastiganto aŭ forĝejo. La ligo uzas `stableId`, do renomado de artikola dosiero ne malkonektas la diskuton. Solvitaj temoj montriĝas falditaj. Videbleco ŝaltiĝas per `talkPage` en `src/site.config.ts`.

## Komentoj (laŭvola)
Legantaj komentoj estas defaŭlte malŝaltitaj. Kun GitHub, giscus konektiĝas per nur agordo; alie elektu propran enmetaĵon aŭ nenion. Agordu per `comments` en `src/site.config.ts`.

## Kodblokoj kaj bildoj
Kodblokoj ricevas sintaksan reliefigon (hela/malhela duoblaj temoj), lingvajn etikedojn kaj kopibutonojn. Bildoj en artikoloj pligrandiĝas per klako, kun antaŭa/sekva kaj klavara subteno.

## OGP kaj sitemap
OGP-bildo (1200×630 PNG) generiĝas por ĉiu artikolo, kune kun sitemap kaj robots.txt. Ĉi tiuj URL-oj estas malĝustaj se `SITE_URL` ne estas ĝuste agordita, do kontrolu [[Agordado]].

## Temo
Helaj/malhelaj temoj subteniĝas kaj la elekto de la leganto konserviĝas. Koloroj alĝustigeblas per CSS-variabloj en `src/styles/theme.css`.
