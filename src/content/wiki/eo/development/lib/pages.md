---
title: Paĝa biblioteko
description: Disvolvigaj notoj pri la paĝa biblioteko.
order: 3
aliases: [pages.ts]
tags: [Itineroj]
date: 2026-10-23
updated: 2026-12-25
stableId: e65c1a5c-6604-4883-808b-fed3c8c08f60
---
`@lib/pages.ts` estas biblioteko rilata al paĝa itinerado.

## Importoj
```ts
import { getCollection, type CollectionEntry } from 'astro:content';
import { defaultLocale } from '@i18n/i18n.config';
import { locales, type Locale } from '@lib/i18n';
import { getLocale, getNormalizedSlug, getParentSlug, normalizeSlugLike } from '@lib/path';
```

## ResolvedWikiPage
La tipo de paĝaj informoj redonitaj de `resolveWikiPages()`.

```ts
export interface ResolvedWikiPage {
    locale: Locale;
    slug: string;
    page: CollectionEntry<'wiki'>;
    isFallback: boolean;
    fallbackLocale: Locale;
    availableLocales: Locale[];
}
```
- `locale` : paĝa lokaĵo
- `slug` : paĝa slug
- `page` : paĝaj datumoj
- `isFallback` : ĉu ĝi estas rezerva paĝo
- `fallbackLocale` : lokaĵo de la rezerva paĝo
- `availableLocales` : listo de lokaĵoj, en kiuj la artikolo fakte ekzistas

## Akirado kaj kaŝmemorado de publikigitaj artikoloj
Akiras artikolojn ekskludante malnetojn el la `wiki`-kolekto, kaj kaŝmemoras la rezulton en la produkta medio.

### published
Variablo, kiu konservas la rezulton de la artikola akiroprocezo. Ĝi estas `undefined`, kiam nenio ankoraŭ estas akirita.

```ts
let published: Promise<CollectionEntry<'wiki'>[]> | undefined;
```

### load()
Procezo, kiu akiras nur artikolojn, kiuj ne estas malnetoj, el la `wiki`-kolekto.

```ts
const load = () => getCollection('wiki', ({ data }) => !data.draft);
```

### getPublishedWikiPages()
Funkcio, kiu komencas la artikolan akiroprocezon. Uzas la kaŝmemoron en la produkta medio.

```ts
export const getPublishedWikiPages = () => 
    import.meta.env.PROD ? (published ??= load()) : load();
```

1. Determinas, ĉu ĉi tio estas produkta konstrumedio.
2. En produkta konstrumedio, se `published` estas neagordita, komencas la artikolan akiroprocezon kaj konservas ĝian Promise. Se `published` jam estas agordita, reuzas ĝin.
3. En la disvolviga medio, ne uzas la kaŝmemoron kaj vokas `load()` ĉiufoje. Tio estas por ke malnovaj akiraj rezultoj ne restu, kiam dosieroj ŝanĝiĝas.

## resolveWikiPages()
Funkcio, kiu solvas vikipaĝojn. Ĝi kolektas vikipaĝojn, eltiras lokaĵojn kaj slug, detektas koliziojn kaj determinas rezervojn.

### Organizado de artikoloj
#### wikiPages
Kolektas vikipaĝojn kun publikaj agordoj per la funkcio `getCollection()`.

```ts
const wikiPages = await getPublishedWikiPages();
```

#### pagesBySlugLocale
Map, kiu grupigas lokaĵajn variantojn de la sama artikolo. Ĝi havas duoblan ŝlosilon de slug → lokaĵo.

```ts
const pagesBySlugLocale = new Map<string, Partial<Record<Locale, CollectionEntry<'wiki'>>>>();
```

#### normalizedIdOwners
Map por detekti artikolojn, kies ID kolizias post normigo.
```ts
const normalizedIdOwners = new Map<string, Set<string>>();
```
Konservas la normigitan ID kiel ŝlosilon kaj la antaŭ-normigajn ID kiel valoron.

### Registrado de artikoloj
Traktas la akiritajn artikolojn laŭorde kaj registras ilin en la du Map.

1. Akiras la lokaĵon kaj slug.
2. Registras la artikolon kun la slug kiel ŝlosilo.
3. Asocias la antaŭ- kaj post-normigajn ID.

#### locale
La lokaĵo de la artikolo. Uzas la funkcion <code>[[path.ts#getLocale|getLocale()]]</code>.

```ts
const locale = getLocale(page.id);
```

#### normalizedSlug
```ts
const normalizedSlug = getNormalizedSlug(page.id);
if (/[?#%\\]/.test(normalizedSlug)) {
    throw new Error(`[wiki routing] Unsafe characters in slug: ${page.id}`);
}
```

1. Uzas la funkcion <code>[[path.ts#getNormalizedSlug|getNormalizedSlug()]]</code> por forigi la lokaĵan parton el la paĝa ID kaj akiri la normigitan slug.
2. Se la slug enhavas danĝerajn signojn (`?` `#` `%` `\`), ĵetas eraron.


#### Registrado en pagesBySlugLocale
```ts
if (!pagesBySlugLocale.has(normalizedSlug)) {
    pagesBySlugLocale.set(normalizedSlug, {});
}
pagesBySlugLocale.get(normalizedSlug)![locale] = page;
```
1. Se la slug ne ekzistas kiel ŝlosilo en `pagesBySlugLocale`, registras malplenan objekton kun la slug kiel ŝlosilo.
2. Registras la nunan artikolon en `pagsBySlugLocale` kun la slug kaj lokaĵo kiel ŝlosiloj.

#### Registrado en normalizedIdOwners
```ts
const normalizedId = normalizeSlugLike(page.id);
if (!normalizedIdOwners.has(normalizedId)) {
    normalizedIdOwners.set(normalizedId, new Set());
}
normalizedIdOwners.get(normalizedId)!.add(page.id);
```
1. Normigas la artikolan ID.
2. Se la normigita ID ne ekzistas en `normalizedIdOwners`, registras malplenan Set kun la normigita ID kiel ŝlosilo.
3. Aldonas la antaŭ-normigan ID al la Set.

### Validigo de gepatraj artikoloj de subpaĝoj
```ts
for (const page of wikiPages) {
    if (!page.data.isSubpage) continue;
    // 親はどれかのロケールにあればよい（他ロケールは fallback ページになる）
    if (!pagesBySlugLocale.has(getParentSlug(page.id))) {
        throw new Error(`[wiki routing] Parent page not found for subpage: ${page.id}`);
    }
}
```
1. Kontrolas, ĉu la subpaĝa flago estas agordita. Se ĝi ne estas subpaĝo, finas ĉi tiun buklan iteracion kaj iras al la sekva.
2. Forigas la lastan nivelon de la ID kaj normigas ĝin por akiri la slug de la gepatra paĝo.
3. Se la gepatra paĝo ne ekzistas en iu lokaĵo, ĵetas eraron (ĝi ne bezonas esti en la sama lokaĵo, ĉar aliaj lokaĵoj montras rezervon).

### Kolizia detekto
Por ĉiu normigita ID registrita en `normalizedIdOwners`, kontrolas la nombron de registritaj antaŭ-normigaj ID. Se la nombro estas pli granda ol 1, ĝi estas konsiderata kolizio kaj eraro estas ĵetita.
```ts
for (const [normalizedId, owners] of normalizedIdOwners) {
    if (owners.size > 1) {
        throw new Error(`[wiki routing] Multiple owners for normalized ID "${normalizedId}": ${Array.from(owners).join(', ')}`);
    }
}
```

### Paĝgenerado
Kombinas ĉiujn slug kaj lokaĵojn registritajn en `pagesBySlugLocale`, determinas rezervojn, kaj poste generas la vikipaĝojn.

#### Rezerva traktado
Kontrolas, ĉu la paĝo ekzistas, kaj se ĝi ne ekzistas, uzas la paĝan enhavon de la sama slug en alia lokaĵo kiel rezervon.

##### isFallback
Kontrolas, ĉu la paĝo fakte ekzistas. `true` signifas, ke ĝi ne ekzistas, `false` signifas, ke ĝi ekzistas.

```ts
const isFallback = !availablePages[locale];
```
##### Rezerva traktado
```ts
let page: CollectionEntry<'wiki'>;
let fallbackLocale: Locale;
const ownPage = availablePages[locale];
const defaultPage = availablePages[defaultLocale];
if (ownPage) {
    page = ownPage;
    fallbackLocale = locale;
} else if (defaultPage) {
    page = defaultPage;
    fallbackLocale = defaultLocale;
} else {
    const firstPage = locales.map((loc) => availablePages[loc]).find(
        (p): p is CollectionEntry<'wiki'> => p !== undefined
    );
    if (!firstPage) {
        throw new Error(`[wiki routing] No page found for slug "${slug}"`);
    }
    page = firstPage;
    fallbackLocale = getLocale(page.id);
}
```
Determinita kun la sekva prioritato.
1. La origina lokaĵo
2. La defaŭlta lokaĵo (`defaultLocale`)
3. La unua lokaĵo en `locales`-tabela ordo, en kiu la artikolo ekzistas

- Se la paĝo ne ekzistas, la flago `isFallback` fariĝas `true`.
- `fallbackLocale` estas la lokaĵo de la artikolo fakte montrita.
- Se la paĝo ne ekzistas en iu lokaĵo, eraro estas ĵetita.

#### Paĝgenerado
Se la paĝo ne povas esti akirita en iu lokaĵo, eraro estas ĵetita ene de la supra rezerva traktado.


```ts
resolved.push({
    locale,
    slug,
    page,
    isFallback,
    fallbackLocale,
    availableLocales: locales.filter((l) => availablePages[l])
});
```
Eldonas la finan paĝan informon.

### Eligo
```ts
return resolved;
```
Redonas la tabelon `resolved`.

## getUniquePagesByLocale()
Funkcio, kiu kunigas artikolojn kun la sama slug en unu, preferante la specifitan lingvon.
- Komparas paĝojn kun la sama slug en la ordo de la specifita lokaĵo, la defaŭlta lokaĵo kaj la aliaj lokaĵoj (en `locales`-tabela ordo), kaj konservas kaj redonas tiun kun la plej alta prioritato.

### proority
Variablo reprezentanta la prioritaton de lokaĵoj. Asignas 0 al la lokaĵo specifita de la argumento, 1 al la defaŭlta lokaĵo, kaj nombrojn ekde 2 en `locales`-registrada ordo al la aliaj lokaĵoj.
```ts
const priority = (l: Locale) =>
    l === locale
        ? 0
        : l === defaultLocale
            ? 1
            : 2 + locales.indexOf(l);
```

### best
Variablo, kiu konservas, por ĉiu slug, la artikolon en la lokaĵo kun la plej alta prioritato.

```ts
const best = new Map<string, CollectionEntry<'wiki'>>();
```

### Traktado de artikoloj
Traktas ĉiujn celajn paĝojn.
```ts
for (const page of pages) {
    const key = getNormalizedSlug(page.id);
    const current = best.get(key);
    if (!current || priority(getLocale(page.id)) < priority(getLocale(current.id))) {
        best.set(key, page);
    }
}
```
1. Akiras la normigitan slug kaj kontrolas, ĉu ŝlosilo por la sama slug estas registrita.
2. Se neniu alia artikolo kun la sama slug estas registrita, aŭ la prioritato de la registrita artikolo estas pli malalta ol la prioritato de la nuna artikolo, ĝisdatigas `best` al la nuna artikolo.

### Reveno de la rezulto
Akiras la valorojn registritajn en la Map `best`, konvertas ilin al tabelo kaj redonas ĝin.
```ts
return [...best.values()];
```

## findPageBySlug()
Funkcio, kiu serĉas la vikiartikolon respondan al la specifita slug kaj lokaĵo.

```ts
export async function findPageBySlug(slug: string, locale: Locale) {
    const pages = await getPublishedWikiPages();
    return getUniquePagesByLocale(pages, locale).find((p) => getNormalizedSlug(p.id) === slug);
}
```
1. Akiras la publikigitajn artikolojn.
2. Preferas la specifitan lokaĵon kaj mallarĝigas la slug al unu lokaĵo.
3. Serĉas kaj redonas la artikolon, kies slug kongruas. Se ĝi ne ekzistas, la rezulto estas `undefined`.
## getCategoryId()
Funkcio, kiu redonas la paĝan ID uzatan por kategoria derivado. Subpaĝoj uzas la ID de la gepatra paĝo (rekursie, se la gepatro ankaŭ estas subpaĝo). La kategorioj en la kategoria montro, la serĉindekso kaj la grafikaj datumoj estas derivitaj el la rezulto de ĉi tiu funkcio, ne el la paĝa ID mem.

```ts
export function getCategoryId(page: CollectionEntry<'wiki'>, pages: CollectionEntry<'wiki'>[]): string
```

## getSubpages()
Funkcio, kiu redonas la tujajn subpaĝojn en `order` → titola ordo. Uzata en la subpaĝa listo en [[Ĉefa enhavo]].

```ts
export function getSubpages(parentId: string, pages: CollectionEntry<'wiki'>[], locale: Locale): CollectionEntry<'wiki'>[]
```
