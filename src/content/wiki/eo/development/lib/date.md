---
title: Data biblioteko
description: Disvolvigaj notoj pri la data biblioteko.
order: 10
aliases: [date.ts]
tags: [Disvolvigo]
date: 2026-12-07
updated: 2026-12-07
stableId: ec574cbc-8332-44fe-848b-2ffb597e1ab2
---
`@lib/date.ts` estas biblioteko, kiu provizas dat-rilatajn helpfunkciojn.

## Importoj
```ts
import { defaultLocale } from '@i18n/i18n.config';
import { t, type Locale } from '@lib/i18n';
```

## formatDate()
Funkcio, kiu konvertas daton al ĉeno laŭ la lokaĵo.

```ts
export function formatDate(date: Date, locale: Locale = defaultLocale): string {
    return date.toLocaleDateString(t('lang.locale', locale), {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        timeZone: 'UTC',
    });
}
```
- La montra lokaĵo estas determinita de la tradukŝlosilo `lang.locale` (ekzemple `ja-JP`). Se la lokaĵo estas ellasita, la defaŭlta lokaĵo estas uzata.
- Frontmatter-datoj estas traktitaj kiel UTC-datoj, do `timeZone: 'UTC'` estas specifita por malhelpi, ke la dato ŝoviĝu pro la horzono.

Uzata por la montro de kreita/ĝisdatigita dato en [[Ĉefa enhavo]] kaj la datmontro en [[Listero]].
