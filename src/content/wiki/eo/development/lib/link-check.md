---
title: Kontrolo de rompitaj ligoj
description: Disvolvigaj notoj pri la kontrolo de rompitaj ligoj (@lib/link-check kaj check:links).
order: 29
aliases: [link-check.ts, check-links]
tags: [CI, kontrolo]
date: 2026-12-29
updated: 2026-12-29
stableId: d528a2b4-5868-4018-94b7-effb45edf15a
---
Kontrolas, ke ĉiu vikiligo en ĉiu artikolo montras al ekzistanta artikolo. Rezolvo uzas la samajn `extractAllWikiLinks` de [[Vikiligiloj]] kaj `buildCache` de [[Slug-mapo]] kiel bildigo, do `[[...]]` en kodblokoj aŭ enlinia kodo kaj eskapita `\[[...]]` estas ekskluditaj.

## Rulado
```sh
npm run check:links
```
Ĝi ankaŭ ruliĝas en CI kaj malsukcesas, kiam rompita ligo ne estas en la permeslisto.

## Permeslisto
Intencaj ligoj al neskribitaj artikoloj (ekzemple dokumentaj ekzemploj) iras en `src/data/link-allowlist.json`. `from` estas la artikola ID (slugo kun lokaĵo) kaj `to` estas la liga celo kiel skribita.

```json
{
    "allow": [
        { "from": "ja/guide/syntax", "to": "ページ名", "note": "sintaksa ekzemplo" }
    ]
}
```

## Ekzemplo
Permeslistita ligo ankoraŭ bildigas kiel mankanta-artikola ligo, same kiel iu ajn ligo al neskribita artikolo:

[[Ekzemplo de neekzistanta artikolo]]

## Operacio
- Kiam vi kreas la artikolon kaj la ligo ekrezolviĝas, forigu la permeslistan eron. Restantaj eroj malsukcesigas la kontrolon kiel malaktualaj.
- Nekonataj ŝlosiloj, duplikatoj kaj malplenaj `from` / `to` en la permeslisto estas eraroj.
- La kontrola logiko (permeslista validigo, kongruigo, raporta formatado) estas puraj funkcioj en `@lib/link-check.ts`; la enirejo estas `scripts/check-links.mjs`.
