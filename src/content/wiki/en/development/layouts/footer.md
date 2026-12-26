---
title: Footer
description: Development notes on the footer.
order: 8
aliases: [Footer.astro, footer.nav.ts]
tags: [Layout]
date: 2026-12-07
updated: 2026-12-07
stableId: aadf9b11-4cad-47a5-b9e5-d81bd36fb135
---
`@layouts/Footer.astro` is the footer layout component.

## Imports
```ts
import { t, type Locale } from '@lib/i18n';
import { getLocalePathUrl } from '@lib/path';
import { footerNavItems } from '@layouts/footer.nav';
import { siteConfig } from '@/site.config';
```

## Footer navigation
The items described in `@layouts/footer.nav.ts` are placed as links.

```ts
export type FooterNavItem = {
    path: string;
    i18nKey: TranslationKey;
    icon: string;
};

export const footerNavItems: FooterNavItem[] = [
    /*
    {
        path: '/privacy',
        i18nKey: 'privacy.title',
        icon: 'fas fa-shield-alt'
    },
    {
        path: '/terms',
        i18nKey: 'terms.title',
        icon: 'fas fa-file-contract'
    }
    */
];
```
- No items are currently configured (examples for privacy and terms are commented out). Adding an item displays a link with an icon.
- The link target is made into a locale-prefixed URL with <code>[[path.ts#getLocalePathUrl|getLocalePathUrl()]]</code>. The display name is the translation of `i18nKey`.

```astro
<div class="site-footer-links">
    {footerNavItems.map((item) => (
        <a href={getLocalePathUrl(locale, item.path)}>
            <i class={item.icon} aria-hidden="true"></i>
            {t(item.i18nKey, locale)}
        </a>
    ))}
</div>
```

## Credit
```ts
const startYear = siteConfig.startYear;
const year = new Date().getFullYear();
```
```astro
<div class="site-footer-credit">
    © {startYear === year ? startYear : `${startYear} - ${year}`} {t('site.title', locale)}.
</div>
```
- The start year uses `startYear` from [[site.config.ts]]. If it is the same as the current year, only the start year is shown; otherwise it is shown in the form `start year - current year`.
