---
title: Date library
description: Development notes on the date library.
order: 10
aliases: [date.ts]
tags: [Development]
date: 2026-12-07
updated: 2026-12-07
stableId: ec574cbc-8332-44fe-848b-2ffb597e1ab2
---
`@lib/date.ts` is a library that provides date-related utility functions.

## Imports
```ts
import { defaultLocale } from '@i18n/i18n.config';
import { t, type Locale } from '@lib/i18n';
```

## formatDate()
A function that converts a date to a string according to the locale.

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
- The display locale is determined by the translation key `lang.locale` (for example `ja-JP`). If the locale is omitted, the default locale is used.
- Frontmatter dates are treated as UTC dates, so `timeZone: 'UTC'` is specified to prevent the date from shifting due to the time zone.

Used for the created/updated date display in [[Main content]] and the date display in [[List item]].
