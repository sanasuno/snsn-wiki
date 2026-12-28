---
title: Komenta biblioteko
description: Disvolvigaj notoj pri la agordaj tipoj kaj la validiga kaj mapiga logiko de la nedeviga komenta funkcio.
order: 13
aliases: [comments.ts, Comments.astro, CustomComments.astro]
tags: [Disvolvigo, Komentoj]
date: 2026-12-25
updated: 2026-12-25
stableId: 2113caa5-44a7-48fe-9552-5f65d1d60436
---
`@lib/comments.ts` enhavas la agordajn tipojn kaj la validigan kaj mapigan logikon de la nedeviga komenta funkcio (malŝaltita defaŭlte). Por uzantaj instrukcioj, vidu `docs/comments.md` en la deponejo.

## Principoj
- La oficiale subtenataj statoj estas du: "neniu" (`none`) kaj "giscus". `custom` estas eskapa vojo por konekti je propra respondeco, kaj la kerno ne garantias ĝian enhavon.
- Artikoloj estas mapigitaj al komentaj fadenoj per la frontmatter `stableId` (neŝanĝebla UUID). Ĝi ne dependas de la slug, vojo aŭ baza vojo, do renomado ne disigas fadenojn. La nomo `pageId` ne estas uzata, ĉar ĝi estas ekzistanta termino, kiu rilatas al la voj-derivita `entry.id`.
- Fadenoj estas dividitaj laŭ lokaĵo (la mapiga ŝlosilo estas `<stableId>:<locale>`).
- Vojaj alinomoj ne estas uzataj, ĉar ĉi tio ankaŭ estas ŝargita el [[astro.config.ts]].

## CommentsConfig
La diskriminata kuna tipo skribita en `comments` en [[site.config.ts]].

```ts
export type CommentsConfig =
    | { provider: 'none' }
    | {
          provider: 'giscus';
          repo: string;        // GitHub リポジトリ "owner/name"
          repoId: string;      // giscus 設定画面で発行されるリポジトリID
          category: string;    // Discussions カテゴリ名
          categoryId: string;  // giscus 設定画面で発行されるカテゴリID
          reactionsEnabled?: boolean;
      }
    | { provider: 'custom' };
```

## validateCommentsConfig()
Validigas la komentan agordon kaj, se io mankas, ĵetas escepton por malsukcesigi la konstruadon. Tio evitas la silentan malsukceson de "nur la komenta sekcio finiĝas malplena". Ĝi estas vokita kiam [[astro.config.ts]] estas ŝargita.

- Por `giscus`, `repo` / `repoId` / `category` / `categoryId` estas devigaj, kaj `repo` devas esti en `owner/name`-formato.
- Nekonata `provider` estas eraro.

## commentTerm() / giscusLang()
- `commentTerm(stableId, locale)` redonas la mapigan ŝlosilon `<stableId>:<locale>`.
- `giscusLang(locale)` redonas la `data-lang` por giscus. Lingvoj ne disponeblaj en giscus (kiel eo) revenas al `en`.

## resolveComments()
Solvas la komentajn bildigajn informojn laŭ paĝo (la redonvaloro estas `ResolvedComments`).

- Kun `provider: 'none'`, redonas `{ kind: 'none' }`, kaj nek komenta sekcio nek iu ekstera skripto estas bildigita entute.
- Se komentoj estas ŝaltitaj sed paĝo ne havas `stableId`, aŭ ĝi ne estas en UUID-formato, escepto estas ĵetita por malsukcesigi la konstruadon (por ke komenta sekcio sen mapigo ne estu silente montrita). La formatkontrolo uzas `STABLE_ID_PATTERN`.

## Komponantoj
`src/components/comments/Comments.astro` estas la komenta sekcio ĉe la fino de artikolo. La provizanta branĉado estas enhavita ĉi tie, kaj la aranĝa flanko ([[Ĉefa enhavo]]) ne scias pri ĝi.

- `giscus`: Malfrue ŝargita per `IntersectionObserver`, kiam ĝi proksimiĝas al la ekrano. Tema ŝanĝo sekvas per `postMessage` (`setConfig`) al la iframe. Mapigado estas farita per `data-mapping="specific"`, `data-strict="1"` kaj `data-term`.
- `custom`: Enmetas `CustomComments.astro` (kiun vi mem provizas). `stableId` / `term` / `locale` / `theme` / `title` estas transdonitaj kiel props, kaj temaj ŝanĝoj estas anoncitaj per la CustomEvent `snsn:theme-change`.

## Testoj
`tests/comments.test.ts` fiksas la agordan validigon, la mapigan ŝlosilon kaj la lingvan revenon ([[Testoj]]).

Ankaŭ nekonataj agordaj ŝlosiloj (io ajn krom la ŝlosiloj permesataj por ĉiu `provider`) estas eraro, traktataj kiel tajperaroj. `reactionsEnabled` devas esti bulea.
