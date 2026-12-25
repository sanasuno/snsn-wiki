---
title: カテゴリ
description: カテゴリの開発記録です。
order: 5
aliases: [category.ts]
tags: [開発記録]
date: 2026-10-20
updated: 2026-12-25
stableId: a37a16ff-e10b-477e-91d7-d1fdbc58275a
---
## カテゴリ
カテゴリはウィキページのみ設定します。各ページの配置パスをもとにカテゴリを導出します。

カテゴリ関連のユーティリティ関数は `@lib/category.ts` に記述します。

### getCategoryArray()
ページ ID からカテゴリ配列を取得する関数です。
- ページ ID を `/` で分割したときの、最後の1つ（ページのファイル名）を除いた部分をカテゴリ配列として返します。

```ts
export function getCategoryArray(pageId: string, isSubpage: boolean = false): string[] {
    const parts = pageId.split('/').slice(1, isSubpage ? -2 : -1).map(slugify);
    return parts.map((_, i) => parts.slice(0, i + 1).join('/'));
}
```

### getCategory()
ページ ID からカテゴリ文字列を取得する関数です。
- カテゴリ配列の最後の要素を返します。

```ts
export function getCategory(pageId: string, isSubpage: boolean = false): string {
    return getCategoryArray(pageId, isSubpage).at(-1) ?? '';
}
```

### translateCategory()
カテゴリを翻訳する関数です。
- カテゴリを `/` で分割し、`.` でつないで先頭に `category.` を付けた文字列を翻訳キーとして使用します。

```ts
export function translateCategory(category: string, locale: Locale): string {
    const parts = category.split('/');
    const key = `category.${parts.join('.')}`;
    return isTranslationKey(key) ? t(key, locale) : parts[parts.length - 1];
}
```

### getTranslatedCategory()
ページ ID から翻訳されたカテゴリ名を取得する関数です。
- `getCategory()` 関数でページ ID からカテゴリを取得し、`translateCategory()` 関数で翻訳します。

```ts
export function getTranslatedCategory(pageId: string, locale: Locale, isSubpage: boolean = false ): string {
    const category = getCategory(pageId, isSubpage);
    return translateCategory(category, locale);
}
```

### translateCategoryPath()
カテゴリパスを翻訳する関数です。
- カテゴリパスを `/` で分割し、各部分を `translateCategory()` 関数で翻訳します。

```ts
export function translateCategoryPath(category: string, locale: Locale): string {
    return category.split('/').map((_, i, arr) => translateCategory(arr.slice(0, i + 1).join('/'), locale)).join(' / ');
}
```

### matchCategory()
対象のカテゴリ配列が、フィルタカテゴリ配列自身もしくはその配下にあるかを判定する関数です。
- フィルタカテゴリ配列が空の場合は、常に true を返します。

```ts
export function matchCategory(pageCategory: string, filterCategory: string): boolean {
    return filterCategory === ''
        || pageCategory === filterCategory
        || pageCategory.startsWith(`${filterCategory}/`);
}
```

### getChildCategory()
子カテゴリを取得する関数です。
- 親カテゴリが空の場合は、ページカテゴリの先頭部分を返します。
- 親カテゴリが空ではない場合は、ページカテゴリから親カテゴリを削除した部分を返します。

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