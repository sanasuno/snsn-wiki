---
title: astro.config.ts
description: Disvolvigaj notoj pri astro.config.ts.
order: 3
aliases: [astro.config.ts]
tags: [Disvolvigo, Agordo]
date: 2026-10-20
updated: 2026-12-25
stableId: 6c0b040f-063d-497b-9b1d-f888acffa7c0
---
`astro.config.ts` administras la retejajn agordojn. Ĉar ĝi estas tre grava dosiero, la partoj redaktataj de uzantoj estas apartigitaj en aliajn dosierojn.
- [[site.config.ts]]: la dosiero, kiu administras la bazajn agordojn de la retejo
- [[i18n.config.ts]]: la dosiero, kiu administras internaciigajn agordojn

## Importoj
Importu la uzendajn funkciojn.
```ts
import { defineConfig } from 'astro/config';
import type { HookParameters } from 'astro';

import { siteConfig } from './src/site.config';
import { validateCommentsConfig } from './src/lib/comments';
import { translations, defaultLocale } from './src/i18n/i18n.config';

import { remarkWikiLinks } from './src/lib/wikilink';
import { sanitizeRawHtml } from './src/lib/sanitize';
import { codeBlockHeader } from './src/lib/code-block';
import { remarkDirectives } from './src/lib/directives';
import { buildCache, resetCache } from './src/lib/slug';

import { satteri } from '@astrojs/markdown-satteri';
import sitemap from '@astrojs/sitemap';
```
- Kromnomoj ne povas esti uzataj en `astro.config.ts` aŭ en la dosieroj importitaj ĉi tie. Oni devas uzi relativajn vojojn.
- La komentaj agordoj estas validigataj tuj post ŝargado per `validateCommentsConfig(siteConfig.comments)` ([[Komenta biblioteko]]), do mankantaj devigaj valoroj de giscus kaj similaj kaŭzas konstrueraron sen atendi paĝgeneron.

## site
La variablo, kiu determinas la originon de la retejo.
```ts
const rawUrl = process.env.SITE_URL || siteConfig.url;
let site: string;
try {
    site = new URL(rawUrl).toString().replace(/\/+$/, '');
} catch (error) {
    throw new Error(
        '[site.config] url is invalid',
        { cause: error }
    );
}
```
1. Prenu la krudan URL antaŭ normaligo kiel `rawUrl`. Se la mediovariablo `SITE_URL` estas agordita, uzu ĝin; se ne, uzu <code>[[site.config.ts#url|siteConfig.url]]</code>.
2. Verifiku, ĉu `rawUrl` estas en valida URL-formato, konvertante ĝin al URL per `new URL()`.
3. Rekonvertu la URL al ĉena formo kaj forigu ĉiujn finajn `/`.
4. Se eraro okazas, haltigu la konstruon kaj ĵetu la eraron.

```ts
if (new URL(site).hostname === 'example.com' && process.argv.includes('build')) {
    console.warn('[site.config] url is still "example.com". canonical / OGP / sitemap will be wrong.');
}
```
Se la gastignomo ankoraŭ estas `example.com` dum konstruo, averto estas montrata (la konstruo mem ne haltas).

## base
La variablo, kiu determinas la bazan vojon de la retejo. Ĉi tio estas la vojo, kiam la retejo estas lokita sub specifa dosierujo anstataŭ rekte sub la domajno.
```ts
const rawBase = process.env.BASE_PATH || siteConfig.basePath
if (!rawBase.startsWith('/')) {
    throw new Error(
        '[site.config] basePath must start with "/"'
    );
}
const base = rawBase.replace(/\/+$/, '') || '/';
```
1. Prenu la krudan bazan vojon antaŭ normaligo kiel `rawBase`. Se la mediovariablo `BASE_PATH` estas agordita, uzu ĝin; se ne, uzu <code>[[site.config.ts#basePath|siteConfig.basePath]]</code>.
2. Kontrolu, ĉu `rawBase` komenciĝas per `/`. Se ĝi ne komenciĝas per `/`, ĵetu eraron.
3. Forigu ĉiujn finajn `/` el `rawBase` kaj atribuu ĝin al `base`. Se la rezulto estas malplena ĉeno, atribuu `/`.

## locales
Tabelo de la disponeblaj lingvoj.
```ts
const locales = Object.keys(translations);
```
Ĝi eltiras la ŝlosilojn de la objekto <code>[[i18n.config.ts#translations|translations]]</code>.

## relativePath
Funkcio, kiu konvertas paĝan vojon al vojo relativa al la baza vojo. Uzata por juĝi, kiujn paĝojn la reteja mapo celas.
```ts
const relativePath = (page: string) => {
    const pathname = new URL(page).pathname;
    const prefix = base === '/' ? '/' : `${base}/`;
    if (!pathname.startsWith(prefix) && pathname !== base) {
        throw new Error(`Page is outside base path: ${page}`);
    }
    return pathname
        .slice(base === '/' ? 1 : base.length + 1)
        .replace(/^\/|\/$/g, '');
};
```
1. Prenu la vojnonom el la URL per `new URL().pathname`.
2. Kreu `prefix` por juĝi, ĉu la paĝo estas ene de la baza vojo.
3. Kontrolu, ĉu la cela paĝo estas ene de la baza vojo. Se ĝi estas ekstere, ĵetu eraron.
4. Forigu la bazvoja parton el la vojnomo kaj senigu komencajn kaj finajn `/` por akiri la relativan vojon.

## wikiLinkReload
Agordoj por senvalidigi modulojn enhavantajn solvojn de WikiLink, kiam vikipaĝo ŝanĝiĝas en la disvolviga medio.
```ts
const wikiLinkReload = {
    name: 'wikilink-reload',
    hooks: {
        'astro:server:setup': ({ server, refreshContent }: HookParameters<'astro:server:setup'>) => {
            const onChange = async (file: string) => {
                if (!/src[\\/]content[\\/]wiki[\\/].+\.md$/.test(file)) return;
                resetCache();
                await refreshContent?.({ loaders: ['glob-loader'] });
                for (const env of Object.values(server.environments)) env.moduleGraph.invalidateAll();
                server.ws.send({ type: 'full-reload' });
            };
            server.watcher.on('add', onChange).on('change', onChange).on('unlink', onChange);
        },
    },
};
```
1. Uzu la hokon `astro:server:setup` por registri eventaŭskultilojn, kiam la servilo estas starigata.
2. La funkcio `onChange` funkcias, kiam vikidosiero estas aldonita, ŝanĝita aŭ forigita.
3. Prilaboro funkcias nur, kiam la dosiervojo estas `.md`-dosiero sub la dosierujo `src/content/wiki/`.
4. Voku <code>[[slug.ts#resetCache|resetCache()]]</code> por restarigi la kaŝmemoron, kaj reŝargu la enhavkolekton per `refreshContent` (la teksto estas rebildigita pro la ŝanĝo de la ligila indekso digest; [[Kolekta ŝargilo]]).
5. Senvalidigu la modulan grafikon de ĉiu medio en `server.environments`.
6. Voku `server.ws.send({ type: 'full-reload' })` por reŝargi la retumilon.
7. Uzu `server.watcher.on()` por aŭskulti eventojn de dosieraldono, ŝanĝo kaj forigo.

## defineConfig
Difinas la agordojn transdonitajn al Astro.

### site
Indikas la absolutan URL de la retejo.
```ts
site,
```

### base
Indikas la publikan dosierujon de la retejo.
```ts
base,
```

### trailingSlash
La agordo pri tio, ĉu aldoni `/` al la fino de URL-oj.
```ts
trailingSlash: 'always',
```
- Indiki `always` aldonas `/` al la fino de la URL de ĉiu paĝo.

### markdown
Agordoj pri tio, kiel Markdown estas analizata kaj konvertata.

#### processor
Agordoj por la procesoro, kiu traktas Markdown.
```ts
processor: satteri({
    mdastPlugins: [
        remarkWikiLinks({ base }),
        remarkDirectives({ base }),
    ],
    hastPlugins: [
        ...sanitizeRawHtml(),
        // コードブロックの言語名＋コピーボタン（button を落とす
        // サニタイザの後段に置く）
        codeBlockHeader(),
    ],
    features: {
        rawHtml: true,
        directive: true,
    },
}),
```
La procesoro estas `satteri`, kun [[wikilink.ts#remarkwikilinks|remarkWikiLinks]] kaj `remarkDirectives` el [[Infobox]] por la artikola `:::infobox`-sintakso kiel mdast-kromaĵoj, kaj `sanitizeRawHtml()` el la [[Sanigilo]] kaj `codeBlockHeader()` el [[Kodblokoj]], kiu aldonas la lingvonomon kaj kopibutonon al kodblokoj, kiel hast-kromaĵoj. `codeBlockHeader()` estas metita post la sanigilo, kiu forigas `button`. `features.rawHtml: true` estas bezonata por igi krudan HTML elementoj, kaj `features.directive: true` por la Infobox-sintakso.

#### shikiConfig
Agordoj por sintaksa reliefigo de kodblokoj.
```ts
shikiConfig: {
    themes: { light: 'github-light', dark: 'github-dark' },
},
```
- Hela reĝimo uzas `github-light` kaj malhela reĝimo uzas `github-dark`.

### i18n
Agordoj por la internaciiga funkcio.

#### locales
Tabelo de subtenataj lingvoj.
```ts
locales,
```

#### defaultLocale
La defaŭlta lingvo. Ĝi estas difinita en [[i18n.config.ts#defaultLocale|i18n.config.ts]].

```ts
defaultLocale,
```

#### prefixDefaultLocale
La agordo pri tio, kiel la lingvokodo de la defaŭlta lingvo estas traktata en URL-oj.
```ts
routing: {
    prefixDefaultLocale: true
}
```
- Indiki `true` aldonas lingvokodon kiel `/ja/` eĉ al URL-oj de la defaŭlta lingvo.

### integrations
Agordas integriĝojn.

Enhavo estas nur ordinara Markdown (`.md`), kaj la MDX-integriĝo ne estas instalita. Kruda HTML en la teksto estas filtrata tra permeslisto de la hast-kromaĵo en `markdown.processor` (`src/lib/sanitize.ts`), malhelpante konservitan XSS.

#### wikiLinkReload
La integriĝo por senvalidigi modulojn enhavantajn solvojn de WikiLink, kiam vikipaĝo ŝanĝiĝas en la disvolviga medio.

#### sitemap
La integriĝo por uzi retejan mapon.

##### filter
Funkcio, kiu elektas, kiujn paĝojn registri en la reteja mapo.
```ts
filter: (page) => {
    const path = relativePath(page);
    if (/^[^/]+\/(404|search)$/.test(path) || path === '') return false;
    if (/^[^/]+\/talk(\/|$)/.test(path)) return false;
    let slugs: Set<string> | undefined;
    const getSlugs = () => (slugs ??= buildCache().slugs);
    const m = path.match(/^([^/]+)\/wiki(?:\/(.*))?$/);
    if (m) {
        return getSlugs().has(`${m[1]}/${decodeURIComponent(m[2] ?? '')}`);
    }
    return true;
},
```
1. Prenu la relativan vojon de la paĝo.
2. Ekskludu 404-paĝojn, serĉpaĝojn, la retejan radikon (`/`) kaj diskutpaĝojn (`noindex` redakta diskuto). La ĉefpaĝo de ĉiu lingvo ne estas ekskludita.
3. Kreu kaŝmemoron de la slug-listo.
4. Se la paĝo estas vikipaĝo, kontrolu, ke la slug ekzistas, antaŭ ol aldoni ĝin al la reteja mapo.
5. Nevikipaĝoj estas inkluzivitaj en la reteja mapo krom tiuj ekskluditaj en paŝo 2.

##### i18n
Plurlingvaj informaj agordoj por la reteja mapo.
```ts
i18n: {
    defaultLocale,
    locales: Object.fromEntries(locales.map(locale => [locale, locale]))
}
```
- `defaultLocale`: indikas la defaŭltan lingvon.
- `locales`: indikas la respondon inter lingvoj.
