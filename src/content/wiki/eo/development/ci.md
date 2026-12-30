---
title: CI kaj deplojo
description: Disvolvigaj notoj pri agordoj de CI kaj deplojo.
order: 6
tags: [Disvolvigo, Agordo]
date: 2026-12-07
updated: 2026-12-25
stableId: 75f3ef32-b424-4a52-9429-2ecc5968a314
---
CI funkcias sur GitHub Actions (`.github/workflows/ci.yml`).

## Laborflua difino
```yml
name: CI
on:
    push:
        branches: [main]
    pull_request:
permissions:
    contents: read
concurrency:
    group: ci-${{ github.ref }}
    cancel-in-progress: true
jobs:
    verify:
        runs-on: ubuntu-latest
        steps:
            - uses: actions/checkout@v5
            - uses: actions/setup-node@v5
              with:
                node-version-file: .nvmrc
                cache: npm
            - run: npm ci
            - run: npm run check
            - run: npm run check:content
            - run: npm run check:links
            - run: npm test
            - run: npm run build
            - run: npm run check:hosting
    stable-id:        # PR 時のみ。stableId 不変性検査（fetch-depth: 0）
    hosting-matrix:   # ルート配信／サブパス配信の両ビルド検証
```
- Ekigilo: puŝoj al la branĉo `main` kaj pull request-oj
- Permesoj: `contents: read` (nurlegebla)
- Samtempeca regado: ruladoj por la sama ref estas nuligataj de postaj (`cancel-in-progress: true`)

## verify-tasko
1. Preni la deponejon per `actions/checkout@v5`.
2. Starigi Node.js 22 per `actions/setup-node@v5`, ŝaltante la npm-kaŝmemoron.
3. Pure instali dependaĵojn per `npm ci`.
4. Tipkontroli per `npm run check` (`astro check`).
5. Kontroli la enhavon per `npm run check:content` (`.mdx`, malpermesitaj etikedoj, event-atributoj, danĝeraj URL, mankanta enhavo, duobliĝoj/formato/reuzo de emeritigita `stableId`, orfaj/duobliĝintaj diskutoj). Ĝi ankaŭ funkcias aŭtomate per `prebuild` antaŭ `npm run build`.
6. Ruligi unuotestojn per `npm test` (node:test) ([[Testoj]]).
7. Konstrui per `npm run build`.
8. Kontroli la sintakson kaj koherecon de `docs/hosting/templates/` kaj `public/_headers` per `node scripts/check-hosting-templates.mjs`.

## stable-id-tasko
Funkcias nur por PR-oj. Ĝi prenas la tutan historion (`fetch-depth: 0`) kaj, kontraŭ la kunfanda bazo, malsukcesigas ŝanĝojn aŭ forigojn de `stableId` por pluvivantaj paĝoj per `scripts/check-stable-id-immutability.mjs` (renomoj estas permesataj). Intenca reatribuo devas esti registrita en la libro `docs/stable-id-changes.md`.

## hosting-matrix-tasko
Verifikas gastiganto-sendependecon. Ĝi konstruas kun `SITE_URL` agordita por kaj radika servado (`BASE_PATH=/`) kaj subvoja servado (`BASE_PATH=/snsn-wiki`), kaj kontrolas en la eligo, ke neniu lokokupilo (`example.com`) restas en canonical, reteja mapo aŭ robots, inter aliaj aferoj.

Itineraj kolizioj, mankantaj gepatraj paĝoj kaj malkoherecoj de `getStaticPaths` estas detektataj nur de la konstruo, do pasigu ĉiujn tri el `check`, `test` kaj `build` antaŭ komito. Testoj kovras regresan malhelpon por puraj funkcioj (kiel traktado de malplena slug), kaj la konstruo verifikas la itineran generon mem. La versia postulo de Node.js estas `engines` en `package.json` (`>=22.23.4`).

## Deplojaj agordoj
Retejaj agordoj povas esti superregataj per konstru-tempaj mediovariabloj ([[astro.config.ts]]).
- `SITE_URL`: la absoluta URL de la retejo (kiam neagordita, `url` en [[site.config.ts]])
- `BASE_PATH`: la baza vojo (kiam neagordita, `basePath` en [[site.config.ts]])

Konstruado dum `url` ankoraŭ estas `example.com` produktas averton. En produkto, agordu `SITE_URL` aŭ ŝanĝu `site.config.ts`. Canonical, OGP kaj la reteja mapo dependas de ĉi tiu valoro.

La fonto de vero por la Node.js-versio estas `.nvmrc` (`22.23.4`); CI, deplojo kaj la ŝablonoj legas ĝin per `node-version-file: .nvmrc`. Krom ŝablona kohereco, `npm run check:hosting` kontrolas, ke `.nvmrc` kongruas kun la `engines`-minimumo kaj la Netlify-ŝablona `NODE_VERSION`, kaj ke la reala `deploy.yml` estas sinkrona kun la ŝablono (neniuj diferencoj krom komentoj kaj `SITE_URL` / `BASE_PATH`). Dependecaj ĝisdatigoj estas proponataj semajne de `.github/dependabot.yml` (npm / GitHub Actions; kunfando estas mana decido).
