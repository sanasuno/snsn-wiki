---
title: Gastigado
description: Elekto de gastiganto kaj retumila redaktado (CMS).
order: 6
tags: [gvido, gastigado]
date: 2026-12-28
updated: 2026-12-28
stableId: 3e0ade87-b7e4-4fcb-9369-4136911fc95a
---
snsn-wiki estas pure statika retejo. Ajna gastiganto, kiu povas servi la konstruan eligon `dist/`, funkcias.

## Komuna kontrakto
- Konstruo: `npm ci && npm run build`, eligo: `dist/`, Node `>=22.23.4`
- Ĉiam agordu la mediovariablon `SITE_URL` (la origino de via retejo). Sen ĝi, canonical / OGP / sitemap estas malĝustaj
- Por subvoja gastigado (kiel GitHub Pages projektaj paĝoj), ankaŭ agordu `BASE_PATH`

## Kandidatoj
La `docs/hosting/` de la deponejo havas gvidilojn kaj agordajn ŝablonojn por Cloudflare / GitHub Pages / Netlify / Vercel / Azure Static Web Apps. La defaŭlta rekomendo estas Cloudflare (Workers Static Assets), pro ĝia ekvilibro de bendolarĝo, PR-antaŭrigardoj kaj kunloka aŭtentiga prokurilo.

| Aspekto | Cloudflare | GitHub Pages | Netlify | Vercel | Azure SWA |
|---|---|---|---|---|---|
| PR-antaŭrigardoj | Norma | Neniu | Norma | Norma | Norma |
| `public/_headers` | Funkcias | Ne | Funkcias | Ne | Ne |
| Alira kontrolo | Access | Ne | Pagita | Pagita | Enkonstruita aŭtentigo |

Ŝablonoj liveriĝas en malŝaltita stato. Sekvu la gvidilon de via elektita gastiganto por kopii ilin kaj anstataŭigi lokokupilojn per viaj valoroj.

## Retumila redaktado (CMS)
Sveltia CMS permesas redakti artikolojn el la retumilo. La aŭtentiga vojo elekteblas sendepende de la gastiganto. Vidu `docs/hosting/cms-auth.md`. Redaktoj alvenas kiel Git-commit-oj/PR-oj, do reviziaj laborfluoj ankaŭ funkcias.

## Noto
Ne commit-u uzantspecifajn valorojn kiel realajn domajnojn aŭ ĵetonojn; transdonu ilin per mediovariabloj kaj sekretoj.
