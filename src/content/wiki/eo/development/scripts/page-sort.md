---
title: Paĝordiga skripto
description: Disvolvigaj notoj pri la ordiga skripto de la paĝlisto.
order: 12
aliases: [page-sort.ts]
tags: [Listoj]
date: 2026-12-17
updated: 2026-12-17
stableId: 02cf2f1f-4ea7-4959-a878-d548eb76b1d6
---
`@scripts/page-sort.ts` estas la skripto respondeca pri ordigado de la [[Paĝlisto]]. Ĝi estas ŝargata el la [[Paĝlisto]].

## setupPageSort()
- Faras nenion sur paĝoj sen la ordiga interfaco (`#page-sort`, `#page-sort-key`, `#sort-order`) kaj la listo (`#page-list`).
- Legas `data-title` / `data-date` / `data-updated` de ĉiu listero ([[Listero]]) kaj ordigas laŭ titolo, kreodato aŭ ĝisdatiga dato. Titola komparo uzas `Intl.Collator` por la montra lingvo.
- Kiam la ordiga ŝlosilo estas ŝanĝita, la defaŭlta direkto estas kreskanta por titolo kaj malkreskanta (plej novaj unue) por datoj. La butono kreskanta/malkreskanta inversigas ĝin.
- Listeroj sen dato estas metitaj ĉe la fino kaj en kreskanta kaj en malkreskanta ordo, kaj egalaj valoroj estas stabiligitaj per kreskanta titolo. La `hidden` metita de filtrado estas transprenita post ordigado.
- Kiam oni ordigas laŭ kreodato, la datmontro de ĉiu listero estas ŝanĝita al la kreodato (listeroj sen kreodato montras neniun daton).
- Kiam JavaScript estas malŝaltita, la ordiga interfaco mem ne estas montrata, do pravalorigo forigas la `hidden` de la interfaco. Por konsideri, ke la retumilo restarigas la valoron de la elekta kampo, la ordo estas egaligita ĉe la komenca montro.
