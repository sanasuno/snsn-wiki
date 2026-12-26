---
title: Kategorio
description: Disvolvigaj notoj pri kategorioj.
order: 5
aliases: [category.ts]
tags: [Disvolvigaj notoj]
date: 2026-10-20
updated: 2026-12-25
stableId: a37a16ff-e10b-477e-91d7-d1fdbc58275a
---
## Kategorio
Kategorioj estas agorditaj nur por vikipaĝoj. La kategorio de paĝo estas derivita el ĝia loka vojo.

Kategorio-rilataj helpfunkcioj estas skribitaj en `@lib/category.ts`.

### getCategoryArray()
Funkcio, kiu akiras la kategorian tabelon el paĝa ID.
- Dividas la paĝan ID per `/` kaj redonas ĉion krom la lasta elemento (la dosiernomo de la paĝo) kiel kategorian tabelon.

```ts
export function getCategoryArray(pageId: string, isSubpage: boolean = false): string[] {
    const parts = pageId.split('/').slice(1, isSubpage ? -2 : -1).map(slugify);
    return parts.map((_, i) => parts.slice(0, i + 1).join('/'));
}
```

### getCategory()
Funkcio, kiu akiras la kategorian ĉenon el paĝa ID.
- Redonas la lastan elementon de la kategoria tabelo.

```ts
export function getCategory(pageId: string, isSubpage: boolean = false): string {
    return getCategoryArray(pageId, isSubpage).at(-1) ?? '';
}
```

### translateCategory()
Funkcio, kiu tradukas kategorion.
- Dividas la kategorion per `/`, kunligas la partojn per `.` kaj aldonas `category.` antaŭe por formi la tradukŝlosilon.

```ts
export function translateCategory(category: string, locale: Locale): string {
    const parts = category.split('/');
    const key = `category.${parts.join('.')}`;
    return isTranslationKey(key) ? t(key, locale) : parts[parts.length - 1];
}
```

### getTranslatedCategory()
Funkcio, kiu akiras la tradukitan kategorian nomon el paĝa ID.
- Akiras la kategorion el la paĝa ID per `getCategory()` kaj tradukas ĝin per `translateCategory()`.

```ts
export function getTranslatedCategory(pageId: string, locale: Locale, isSubpage: boolean = false ): string {
    const category = getCategory(pageId, isSubpage);
    return translateCategory(category, locale);
}
```

### translateCategoryPath()
Funkcio, kiu tradukas kategorian vojon.
- Dividas la kategorian vojon per `/` kaj tradukas ĉiun parton per `translateCategory()`.

```ts
export function translateCategoryPath(category: string, locale: Locale): string {
    return category.split('/').map((_, i, arr) => translateCategory(arr.slice(0, i + 1).join('/'), locale)).join(' / ');
}
```

### matchCategory()
Funkcio, kiu determinas, ĉu la cela kategoria tabelo estas la filtra kategoria tabelo mem aŭ sub ĝi.
- Ĉiam redonas true, kiam la filtra kategoria tabelo estas malplena.

```ts
export function matchCategory(pageCategory: string, filterCategory: string): boolean {
    return filterCategory === ''
        || pageCategory === filterCategory
        || pageCategory.startsWith(`${filterCategory}/`);
}
```

### getChildCategory()
Funkcio, kiu akiras infanan kategorion.
- Kiam la gepatra kategorio estas malplena, redonas la unuan parton de la paĝa kategorio.
- Kiam la gepatra kategorio ne estas malplena, redonas la parton de la paĝa kategorio sen la gepatra kategorio.

```ts
export function getChildCategory(pageCategory: string, parentCategory: string): string | null {
    if (pageCategory === parentCategory) {
        return null;
    }
    if (!matchCategory(pageCategory, parentCategory)) {
        return null;
    }
    const rest = parentCategory === '' ? pageCategory : pageCategory.slice(parentCategory.length + 1);
    const head = rest.split('/')[0];
    return parentCategory === '' ? head : `${parentCategory}/${head}`;
}
```
