---
title: スラッグコアライブラリ
description: スラッグライブラリの開発メモです。
order: 4
aliases: [slug-core.ts]
tags: [スラッグ]
date: 2026-11-27
updated: 2026-12-07
stableId: 4de91f74-877b-41ff-8647-4d83d050e14f
---
`@lib/slug-core.ts` は、スラッグ関連のコアライブラリです。

## slugify()
テキストをスラッグに変換する関数です。
```ts
export function slugify(text: string): string {
    return text
        .normalize('NFKC')
        .trim()
        .toLowerCase()
        .replace(/\s+/g, '-');
}
```
1. NFKC で正規化します。
2. 前後の空白を削除します。
3. 英字を小文字に統一します。
4. 空白を `-` に変換します。

## normalizeSlugLike()
スラッグを正規化する関数です。
```ts
export function normalizeSlugLike(rawSlug: string): string {
    const normalized = slugify(rawSlug);
    return normalized === 'index'
        ? ''
        : normalized.replace(/\/index$/, '');
}
```
1. `slugify()` を実行してスラッグを取得します。
2. 結果全体が `index` になった場合は空文字を返します。
3. 末尾に `/index` がある場合はそれを削除して返します。それ以外の場合はそのまま返します。

## routeSlug()
ルートパラメータ用のスラッグ変換です。サフィックス付きルートで使います。
```ts
export function routeSlug(slug: string, emptyAs: string): string {
    return slug === '' ? emptyAs : slug;
}
```
1. 空スラッグ（トップページ）の場合は代替名 `emptyAs` を返します。
2. それ以外の場合はスラッグをそのまま返します。

`[...slug].json` のようなサフィックス付きルートでは、パラメータが `undefined` や空文字だとパス生成が壊れます（CI #38 のビルド失敗はこれが原因でした）。グラフAPI（[[api]]）は `routeSlug(n.id, 'index')` と呼び、トップページのノードを `index` として出力します。サフィックス付きルートを新しく追加するときは、空スラッグをこの関数で代替名に置き換えてください。

## optionalRouteSlug()
ルートパラメータ用のスラッグ変換です。省略可能なルートで使います。
```ts
export function optionalRouteSlug(slug: string): string | undefined {
    return slug === '' ? undefined : slug;
}
```
1. 空スラッグの場合は `undefined`（パラメータ省略）を返します。
2. それ以外の場合はスラッグをそのまま返します。

サフィックスなしの `[...slug]` ルート（ウィキページ）では、空スラッグを省略として扱うのが正しい形です。

## prefixedRouteSlug()
プレフィックス付きのルートパラメータ用スラッグ変換です。
```ts
export function prefixedRouteSlug(prefix: string, slug: string): string {
    return slug === '' ? prefix : `${prefix}/${slug}`;
}
```
1. 空スラッグの場合はプレフィックスのみを返します。
2. それ以外の場合は `プレフィックス/スラッグ` を返します。

OG画像ルートは `prefixedRouteSlug('wiki', slug)` と呼び、トップページを `wiki` として出力します。

空スラッグの扱いはルートの形で決まります。サフィックス付きは [[slug-core.ts#routeSlug|routeSlug()]]、省略可能は [[slug-core.ts#optionalRouteSlug|optionalRouteSlug()]]、プレフィックス付きは [[slug-core.ts#prefixedRouteSlug|prefixedRouteSlug()]] を使ってください。この規則は [[テスト]] で固定されています。