---
title: Testoj
description: Disvolvigaj notoj pri unuotestoj.
order: 7
tags: [Disvolvigo, Testoj]
date: 2026-12-07
updated: 2026-12-26
stableId: 97faefca-f69a-42c4-9934-6dfa7f160972
---
`tests/` enhavas unuotestojn per la norma `node:test` de Node.js. Ne estas aldonaj dependaĵoj de testa kadro; TypeScript-testdosieroj funkcias rekte per tipforigo de Node.js 22. Principe, celoj estas limigitaj al puraj funkcioj. La esceptoj estas skanaj/fiksturaj testoj: `fontawesome-subset.test.ts` skanas `src/` kaj fiksas, ke ĉiuj uzataj Font Awesome-piktogramoj estas inkluzivitaj en la generita subara CSS (detektante forgesitan regeneron), kaj `data.test.ts` / `directives.test.ts` kontrolas per provizoraj dosieroj kaj fiksturaj artikoloj. Malkoherecoj en Astro-dependa prilaboro estas detektataj de la konstruo en [[CI kaj deplojo]].

## Rulado
```sh
npm test
```
La skripto en `package.json` estas la sekva.
```json
"test": "node --import ./tests/loader.mjs --test \"tests/*.test.ts\""
```
1. `--import ./tests/loader.mjs` registras la ŝargilon antaŭ ol testoj funkcias.
2. `--test "tests/*.test.ts"` ruligas ĉiujn testdosierojn sub `tests/`.

## loader.mjs
Dosiero, kiu nur registras la kromnomo-solvan hokon.
```js
import { register } from 'node:module';

register('./hooks.mjs', import.meta.url);
```
- `register()` el `node:module` registras `hooks.mjs` kiel modul-solvan hokon.

## hooks.mjs
Minimuma hoko, kiu ebligas al `node --test` solvi vojo-kromnomojn de tsconfig (`@lib/` ktp.) kaj senfinaĵajn relativajn importojn.
```js
const aliases = [
    ['@lib/', 'lib'],
    ['@i18n/', 'i18n'],
    ['@graph/', 'graph'],
    ['@/', ''],
];

function withTsExtension(file) {
    if (existsSync(file)) return file;
    if (existsSync(`${file}.ts`)) return `${file}.ts`;
    return file;
}
```
1. La kromnoma mapotabelo havas la samajn kombinaĵojn kiel la vojoj en [[tsconfig.json]]. `@lib/` respondas al `src/lib/`, `@i18n/` al `src/i18n/`, `@graph/` al `src/graph/`, kaj `@/` al `src/`.
2. `withTsExtension()` aldonas `.ts` al importceloj skribitaj sen finaĵo.
3. `resolve()` solvas specifilojn komenciĝantajn per kromnomo al realaj dosieroj kaj delegas aliajn specifilojn al normala solvado. Se relativa importo malsukcesas solviĝi, ĝi reprovas kun aldonita `.ts`.

Aldonante kromnomon, aldonu ĝin al ambaŭ tsconfig kaj ĉi tiu mapotabelo.

## Testdosieroj
| Dosiero | Celo | Nombro |
|---|---|---|
| `tests/slug-core.test.ts` | Slug-normaligo kaj itinera konverto en [[slug-core.ts]] | 8 |
| `tests/category.test.ts` | Kategoria hierarkio kaj traduko en [[category.ts]] | 8 |
| `tests/path.test.ts` | Lingva akiro, slug-akiro kaj traktado de fina oblikvo en [[path.ts]] | 7 |
| `tests/search.test.ts` | Demandodivido, AND, pezado, normaligo, kodkonservado (inkluzive juĝon de barila longo), konservado de bilda alt/aŭtoligilo, eltiraĵoj (inkluzive grafemajn limojn), DTO-validigo kaj paĝdivido en [[search.ts]] | 36 |
| `tests/recent.test.ts` | Eltiro de lastaj ĝisdatigoj en [[recent.ts]] (prioritato de updated, ekskludo de sendataj paĝoj, samtagaj titola ordo, nombra limo) | 4 |
| `tests/sanitize.test.ts` | Sanigado de kruda HTML en `src/lib/sanitize.ts` kaj detekto de danĝera sintakso en `scripts/check-content.mjs` (XSS-regreso) | 17 |
| `tests/code-theme.test.ts` | Ke la duobla-tema CSS de kodblokoj kongruas kun eligo de Sätteri (`pre[data-language]`) | 2 |
| `tests/code-block.test.ts` | Lingvonomo-konverto, kaplinia alkroĉo kaj ordo kun la sanigilo en [[Kodblokoj]] | 5 |
| `tests/lightbox.test.ts` | Antaŭa/sekva ciklado kaj subskriba elekto en la [[Lightbox-skripto]] | 2 |
| `tests/fontawesome-subset.test.ts` | Ke ĉiuj Font Awesome-piktogramoj kaj utilaĵoj uzataj en `src/` estas en la subara CSS | 2 |
| `tests/comments.test.ts` | Agorda validigo, kunligaj ŝlosiloj kaj lingva rezervo en la [[Komenta biblioteko]] | 12 |
| `tests/stable-id.test.ts` | Atribuo, kontroloj de duobliĝintaj/emeritigita ID, kaj diferenca neŝanĝebleco en `scripts/stable-id-lib.mjs` | 17 |
| `tests/talk.test.ts` | Kunligo, agregado kaj afiŝa bildigo en la [[Diskuta biblioteko]], plus diskuto-kontroloj en check-content | 15 |
| `tests/data.test.ts` | Vojkontrolo, kaŝmemoro, frostigo kaj erardistingo en [[Datum-JSON-ŝargado]] | 7 |
| `tests/infobox.test.ts` | Rezolvo, validigo kaj kampaj vicoj en [[Infobox]] | 15 |
| `tests/kbd.test.ts` | Analizo de klavkombinoj en [[Klavmontrado]] | 4 |
| `tests/controller.test.ts` | Difinoj, aliasoj kaj normaligo en [[Regilbutonoj]] | 8 |
| `tests/keyword-color.test.ts` | Serĉo, plej longa kongruo kaj kolora validigo en [[Ŝlosilvorta kolorigado]] | 6 |
| `tests/directives.test.ts` | Bildigo kaj eraroj de artikola sintakso (infobox / kbd / regilo / enpreno / koloro / langetoj / kolumnoj) | 40 |
| `tests/wikilink.test.ts` | Konverto kaj subpremo de nestitaj ligoj en [[Vikiligiloj]] | 7 |
| `tests/sync-constants.test.ts` | Sinkroniga kontrolo de duobligitaj konstantoj (DROP_TAGS / STABLE_ID_PATTERN) | 2 |
| `tests/slug.test.ts` | Skanado, registrado, ambigueca solvo kaj solvo en [[slug.ts]] | 6 |
| `tests/contrast.test.ts` | Kontrastaj rilatoj de ŝlosilvortaj koloroj kaj regilbutonoj | 3 |

Entute 233. `slug-core.test.ts` fiksas, ke malplena slug ne redonas `undefined` aŭ malplenan ĉenon. La reguloj pri malplena slug mem estas en la sekcioj [[slug-core.ts#routeSlug|routeSlug()]] kaj aliaj.

## Aldonado de testoj
1. Metu dosieron `*.test.ts` en `tests/`. Importoj povas uzi la samajn kromnomojn kiel normala kodo (`@lib/...`).
2. Skribu testojn per `describe` / `it` el `node:test` kaj `node:assert/strict`.
3. Principe, limigu celojn al senefikaj puraj funkcioj. Skanaj testoj kiel `fontawesome-subset.test.ts`, kiuj detektas forgesitan regeneron de generitaj produktoj, estas escepto. Prilaboro dependa de la Astro-kunteksto estas respondeco de la konstrua verifiko.
