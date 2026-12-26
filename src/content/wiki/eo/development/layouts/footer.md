---
title: Piedlinio
description: Disvolvigaj notoj pri la piedlinio.
order: 8
aliases: [Footer.astro, footer.nav.ts]
tags: [Aranĝo]
date: 2026-12-07
updated: 2026-12-07
stableId: aadf9b11-4cad-47a5-b9e5-d81bd36fb135
---
`@layouts/Footer.astro` estas la aranĝa komponanto de la piedlinio.

## Importoj
```ts
import { t, type Locale } from '@lib/i18n';
import { getLocalePathUrl } from '@lib/path';
import { footerNavItems } from '@layouts/footer.nav';
import { siteConfig } from '@/site.config';
```

## Piedlinia navigado
La eroj priskribitaj en `@layouts/footer.nav.ts` estas metitaj kiel ligiloj.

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
- Nuntempe neniuj eroj estas agorditaj (ekzemploj pri privateco kaj uzkondiĉoj estas enkomentigitaj). Aldono de ero montras ligilon kun piktogramo.
- La ligila celo estas farita lokaĵa URL per <code>[[path.ts#getLocalePathUrl|getLocalePathUrl()]]</code>. La montra nomo estas la traduko de `i18nKey`.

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

## Kredito
```ts
const startYear = siteConfig.startYear;
const year = new Date().getFullYear();
```
```astro
<div class="site-footer-credit">
    © {startYear === year ? startYear : `${startYear} - ${year}`} {t('site.title', locale)}.
</div>
```
- La komenca jaro uzas `startYear` el [[site.config.ts]]. Se ĝi samas kiel la nuna jaro, nur la komenca jaro estas montrata; alie ĝi estas montrata en la formo `komenca jaro - nuna jaro`.
