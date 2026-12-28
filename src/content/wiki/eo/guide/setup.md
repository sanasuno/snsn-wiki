---
title: Agordado
description: Kiel funkciigi snsn-wiki loke kaj publikigi ĝin.
order: 1
tags: [gvido, agordado]
date: 2026-12-28
updated: 2026-12-28
stableId: 6414dcec-4d6d-4da3-a142-dd18052dd1a7
---
## Postuloj
- Node.js `>=22.23.4` (kongrui kun la deponeja `.nvmrc` estas la sekura elekto)
- Git (artikoloj kaj kodo administriĝas en deponejo)

## Paŝoj
Prenu la deponejon kaj instalu dependecojn.

```bash
git clone <deponeja URL>
cd snsn-wiki
npm ci
```

Startu la disvolvigan servilon kaj malfermu `http://localhost:4321`. Redaktado de artikolaj dosieroj reflektiĝas aŭtomate.

```bash
npm run dev
```

## Unue ŝanĝendaj aferoj
- Ŝanĝu `url` en `src/site.config.ts` al la origino de via retejo (alie canonical / OGP / sitemap montras al `example.com`). Ĝi ankaŭ povas esti anstataŭigita ĉe publikigo per la mediovariablo `SITE_URL`.
- Ŝanĝu `site.title` / `site.description` en `src/i18n/eo.custom.ts` kaj similaj al via retejnomo.
- Specimenaj artikoloj (kiel la disvolviga kategorio) povas esti forigitaj se ne necesaj. Notu, ke enhavkontroloj malsukcesas kiam tute ne estas artikoloj, do unue aldonu viajn proprajn.

## Konstruo kaj publikigo
```bash
npm run build
```
La statika retejo eligas al `dist/`. Metu ĝin sur ajnan statikan gastiganton por publikigi. Vidu [[Gastigado]] por elekto de gastiganto.

## Komandoj
| Komando | Priskribo |
| :--- | :--- |
| `npm run dev` | Disvolviga servilo |
| `npm run build` | Produktada konstruo (enhavkontroloj unue) |
| `npm run preview` | Antaŭrigardo de la konstruo |
| `npm run check` | Tipkontrolo |
| `npm test` | Unuotestoj |
| `npm run check:content` | Enhavkontroloj (danĝera sintakso, stableId, diskuta ligo) |
| `npm run assign-stable-ids` | Asigni UUID-ojn al artikoloj sen `stableId` |
