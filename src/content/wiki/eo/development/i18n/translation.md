---
title: Tradukdosieroj
description: Disvolvigaj notoj pri la tradukdosieroj.
order: 3
tags: [Internaciigo, Tradukado]
date: 2026-10-20
stableId: 5a193b4d-634a-4126-a3ec-6b9de73df7b4
---
Tradukdosieroj estas metataj sub `@i18n/`. La sistemnormaj kaj uzante redakteblaj estas metataj aparte, kiel `ja.ts` kaj `ja.custom.ts`.
- La skribformato estas `[key]: [value]`.

## Sistemnormaj tradukdosieroj
Dosieroj, kiuj priskribas tradukojn, kiujn la sistemo bezonas norme kaj kiujn la uzanto principe ne bezonas ŝanĝi. La eliga nomo fariĝas la lokaĵa nomo.
- Post ankaŭ kunigi la tradukojn difinitajn en la uzante redakteblaj tradukdosieroj, tipkontrolas la tradukŝlosilojn per <code>[[keys.ts#TranslationKey|TranslationKey]]</code> kaj kontrolas, ke ne estas trooj aŭ mankoj.

## Uzante redakteblaj tradukdosieroj
Dosieroj, kiuj priskribas tradukojn, kiujn la uzanto nepre devas ŝanĝi (kiel la reteja nomo kaj reteja priskribo), tradukojn de kategoriaj nomoj, kaj aliajn proprajn tradukojn de la uzanto.
- Tipkontrolas la tradukŝlosilojn per <code>[[keys.custom.ts#CustomKey|CustomKey]]</code> kaj kontrolas, ke ne estas trooj aŭ mankoj.
