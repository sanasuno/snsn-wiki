---
title: Agordoj
description: Retejaj agordoj, flankbreto, lingvoj kaj tema agordo.
order: 5
tags: [gvido, agordoj]
date: 2026-12-28
updated: 2026-12-28
stableId: e94c57e9-4b1a-4abb-af5e-09fc9d7d00af
---
## Retejaj agordoj
Retejvastaj agordoj vivas en `src/site.config.ts`.

| Kampo | Priskribo |
| :--- | :--- |
| `url` | Reteja origino (anstataŭigebla per la mediovariablo `SITE_URL`) |
| `basePath` | Vojo por subvoja gastigado (anstataŭigebla per `BASE_PATH`) |
| `startYear` | Reteja komencjaro (piedo) |
| `talkPage` | Ĉu diskutpaĝoj montriĝas |
| `comments` | Komenta funkcio (`none` / `giscus` / `custom`) |

## Flankbreto
Flankbretaj sekcioj difiniĝas en `src/layouts/sidebar.nav.ts`. Kategoriaj sekcioj kolektas artikolojn de dosiervojoj aŭtomate, kaj neagorditaj kategorioj aldoniĝas aŭtomate (`autoAddUnknownCategories`). La nombro de lastaj ĝisdatigoj ankaŭ agordiĝas tie.

## Lingvoj
Lokaĵaroj registriĝas en `src/i18n/i18n.config.ts`. UI-tekstoj vivas en `src/i18n/<lokaĵaro>.ts`, kaj retejspecifaj tekstoj (retejnomo, kategorinomoj) en `src/i18n/<lokaĵaro>.custom.ts`. Vidu [[Verkado de artikoloj]] por artikola lokigo.

## Temo kaj aranĝo
Koloroj estas CSS-variabloj en `src/styles/theme.css`, kaj dimensioj estas ĵetonoj en `src/layout.tokens.json`. Propra CSS iras en `src/styles/custom.css`.

## Kapo kaj piedo
Kapaj kaj piedaj ligoj difiniĝas en `src/layouts/header.nav.ts` / `footer.nav.ts`.

La flankbreta sekcia agordo `icon` (Font Awesome-klaso) estas montrata en la rubriko. Post aldono de piktogramo, regeneru la subaron per `npm run subset:fontawesome`.
