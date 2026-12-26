---
title: Category
description: Development notes on categories.
order: 5
aliases: [category.ts]
tags: [Development notes]
date: 2026-10-20
updated: 2026-12-25
stableId: a37a16ff-e10b-477e-91d7-d1fdbc58275a
---
## Category
Categories are set only for wiki pages. A page's category is derived from its placement path.

Category-related utility functions are written in `@lib/category.ts`.

### getCategoryArray()
A function that gets the category array from a page ID.
- Splits the page ID by `/` and returns everything except the last element (the page's file name) as the category array.

```ts
export function getCategoryArray(pageId: string, isSubpage: boolean = false): string[] {
    const parts = pageId.split('/').slice(1, isSubpage ? -2 : -1).map(slugify);
    return parts.map((_, i) => parts.slice(0, i + 1).join('/'));
}
```

### getCategory()
A function that gets the category string from a page ID.
- Returns the last element of the category array.

```ts
export function getCategory(pageId: string, isSubpage: boolean = false): string {
    return getCategoryArray(pageId, isSubpage).at(-1) ?? '';
}
```

### translateCategory()
A function that translates a category.
- Splits the category by `/`, joins the parts with `.`, and prefixes `category.` to form the translation key.

```ts
export function translateCategory(category: string, locale: Locale): string {
    const parts = category.split('/');
    const key = `category.${parts.join('.')}`;
    return isTranslationKey(key) ? t(key, locale) : parts[parts.length - 1];
}
```

### getTranslatedCategory()
A function that gets the translated category name from a page ID.
- Gets the category from the page ID with `getCategory()` and translates it with `translateCategory()`.

```ts
export function getTranslatedCategory(pageId: string, locale: Locale, isSubpage: boolean = false ): string {
    const category = getCategory(pageId, isSubpage);
    return translateCategory(category, locale);
}
```

### translateCategoryPath()
A function that translates a category path.
- Splits the category path by `/` and translates each part with `translateCategory()`.

```ts
export function translateCategoryPath(category: string, locale: Locale): string {
    return category.split('/').map((_, i, arr) => translateCategory(arr.slice(0, i + 1).join('/'), locale)).join(' / ');
}
```

### matchCategory()
A function that determines whether the target category array is the filter category array itself or underneath it.
- Always returns true when the filter category array is empty.

```ts
export function matchCategory(pageCategory: string, filterCategory: string): boolean {
    return filterCategory === ''
        || pageCategory === filterCategory
        || pageCategory.startsWith(`${filterCategory}/`);
}
```

### getChildCategory()
A function that gets a child category.
- When the parent category is empty, returns the first part of the page category.
- When the parent category is not empty, returns the part of the page category with the parent category removed.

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
