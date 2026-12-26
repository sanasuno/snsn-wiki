---
title: Itinera listo
description: Disvolvigaj notoj pri la itineroj de la tuta retejo.
order: 3
tags: [Itineroj]
date: 2026-12-07
updated: 2026-12-25
stableId: 75686708-9e40-401a-b520-78803cd26afa
---
Ĉi tio estas la listo de itineroj, kiujn la retejo generas. Ĉiuj paĝoj estas generataj kun lokaĵa prefikso (ankaŭ la defaŭlta lokaĵo ricevas ĝin, kiel `/ja/`).

## Paĝaj itineroj

| Itinero | Dosiero | Priskribo |
|---|---|---|
| `/` | `src/pages/index.astro` | [[Alidirekta paĝo]] (konservita lokaĵo havas prioritaton) |
| `/<locale>/` | `src/pages/[locale]/index.astro` | Laŭlokaĵa hejmo (listo de 10 lastatempe ĝisdatigitaj paĝoj. [[Hejmo kaj 404]]) |
| `/<locale>/wiki/<slug>/` | `src/pages/[locale]/wiki/[...slug].astro` | [[Vikipaĝo]] |
| `/<locale>/talk/<slug>/` | `src/pages/[locale]/talk/[...slug].astro` | [[Diskutpaĝoj]] (redakta diskuto. Ne generata, se `siteConfig.talkPage` estas `false`) |
| `/<locale>/pages/` | `src/pages/[locale]/pages.astro` | [[Paĝlisto]] (kun etikeda filtrado kaj ordigado) |
| `/<locale>/category/<category>/` | `src/pages/[locale]/category/[...category].astro` | [[Kategoria paĝo]] |
| `/<locale>/tag/` | `src/pages/[locale]/tag/index.astro` | [[Etikeda paĝo]] (listo) |
| `/<locale>/tag/<tag>/` | `src/pages/[locale]/tag/[tag].astro` | [[Etikeda paĝo]] (laŭ etikedo) |
| `/<locale>/graph/` | `src/pages/[locale]/graph/index.astro` | [[Grafika paĝo]] |
| `/<locale>/search/` | `src/pages/[locale]/search.astro` | [[Serĉpaĝo]] (komenca demando per `?q=`, paĝa elekto per `?page=`) |
| `/404/` | `src/pages/404.astro` | Distribuo al la laŭlokaĵa 404 |
| `/<locale>/404/` | `src/pages/[locale]/404.astro` | 404-paĝo |

## Finpunktoj

| Itinero | Dosiero | Priskribo |
|---|---|---|
| `/<locale>/og/<slug>.png` | `src/pages/[locale]/og/[...slug].png.ts` | [[OGP-bildoj]] |
| `/<locale>/api/graph.json` | `src/pages/[locale]/api/graph.json.ts` | [[Grafika API]] (tuta) |
| `/<locale>/api/search.json` | `src/pages/[locale]/api/search.json.ts` | Serĉindekso ([[Serĉa biblioteko]]) |
| `/<locale>/api/graph/<slug>.json` | `src/pages/[locale]/api/graph/[...slug].json.ts` | [[Grafika API]] (najbara) |
| `/robots.txt` | `src/pages/robots.txt.ts` | robots.txt |
| `/sitemap-index.xml` | `@astrojs/sitemap` | Retejmapo |

## Itineraj reguloj
- URL-oj estas unuecigitaj kun fina oblikvo (`trailingSlash: 'always'`). Dosierformataj itineroj kiel `.json` / `.png` ne ricevas ĝin.
- Vikipaĝoj estas generataj por ĉiuj lokaĵoj. Se ne estas artikolo en la cela lokaĵo, rezerva versio estas montrata ([[Vikipaĝo]]).
- La kategorio-, etikedo- kaj grafiko-paĝoj estas generataj laŭ lokaĵo per `getStaticPaths()`. Kategorioj generas ankaŭ interajn nivelojn, kaj etikedoj generas nur la etikedojn, kiuj ekzistas en tiu lokaĵo.
- La retejmapo enhavas vikipaĝojn, kiuj vere ekzistas, kaj paĝojn kiel kategorio-, etikedo-, grafiko- kaj paĝlisto-paĝojn. La serĉpaĝo, 404, la reteja radiko (`/`), diskutpaĝoj (`noindex`) kaj reserve montrataj vikipaĝoj estas ekskluditaj ([[astro.config.ts]]).
- Uzu la funkciojn en [[path.ts]] por generi URL-ojn inter paĝoj. Ne kunmetu URL-ojn mane.
