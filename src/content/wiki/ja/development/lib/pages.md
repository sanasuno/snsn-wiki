---
title: ページライブラリ
description: ページライブラリの開発メモです。
order: 3
aliases: [pages.ts]
tags: [ルーティング]
date: 2026-10-23
updated: 2026-12-25
stableId: e65c1a5c-6604-4883-808b-fed3c8c08f60
---
`@lib/pages.ts` は、ページルーティング関連のライブラリです。

## インポート
```ts
import { getCollection, type CollectionEntry } from 'astro:content';
import { defaultLocale } from '@i18n/i18n.config';
import { locales, type Locale } from '@lib/i18n';
import { getLocale, getNormalizedSlug, getParentSlug, normalizeSlugLike } from '@lib/path';
```

## ResolvedWikiPage
`resolveWikiPages()` が返すページ情報の型です。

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
- `locale` : ページのロケール
- `slug` : ページのスラッグ
- `page` : ページデータ
- `isFallback` : フォールバックページかどうか
- `fallbackLocale` : フォールバックページのロケール
- `availableLocales` : 記事が実在するロケールの一覧

## 公開済み記事の取得とキャッシュ
`wiki` コレクションから下書きを除いた記事を取得し、本番環境では取得結果をキャッシュします。

### published
記事取得処理の結果を保存する変数です。取得していない状態では `undefined` です。

```ts
let published: Promise<CollectionEntry<'wiki'>[]> | undefined;
```

### load()
`wiki` コレクションから下書きではない記事だけを取得する処理です。

```ts
const load = () => getCollection('wiki', ({ data }) => !data.draft);
```

### getPublishedWikiPages()
記事取得処理を開始する関数です。本番環境ではキャッシュを利用します。

```ts
export const getPublishedWikiPages = () => 
    import.meta.env.PROD ? (published ??= load()) : load();
```

1. 本番ビルド環境かどうかを判定します。
2. 本番ビルド環境の場合、`published` が未設定なら記事取得処理を開始し、その Promise を保存します。`published` が設定済みなら再利用します。
3. 開発環境ではキャッシュを利用せず、毎回 `load()` を呼び出します。これはファイル変更時に古い取得結果が残らないようにするためです。

## resolveWikiPages()
ウィキページを解決する関数です。ウィキページ収集、ロケール・スラッグ抽出、衝突の検知、フォールバック判定を行います。

### 記事整理
#### wikiPages
`getCollection()` 関数で公開設定のウィキページを収集します。

```ts
const wikiPages = await getPublishedWikiPages();
```

#### pagesBySlugLocale
同じ記事のロケール違いをまとめる Map です。スラッグ → ロケール の二重のキーを持ちます。

```ts
const pagesBySlugLocale = new Map<string, Partial<Record<Locale, CollectionEntry<'wiki'>>>>();
```

#### normalizedIdOwners
正規化で ID が衝突する記事を検出するための Map です。
```ts
const normalizedIdOwners = new Map<string, Set<string>>();
```
キーに正規化後、値に正規化前の ID を保存します。

### 記事登録
取得した記事を順番に処理し、2つの Map に登録します。

1. ロケールとスラッグを取得します。
2. スラッグをキーとし、記事を登録します。
3. 正規化前後の ID を紐付けます。

#### locale
記事のロケールです。<code>[[path.ts#getLocale|getLocale()]]</code> 関数を使用します。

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

1. <code>[[path.ts#getNormalizedSlug|getNormalizedSlug()]]</code> 関数でページの ID からロケール部分を取り除き、正規化したスラッグを取得します。
2. スラッグに危険な文字（`?` `#` `%` `\` ）が入っている場合はエラーをスローします。


#### pagesBySlugLocaleへの登録
```ts
if (!pagesBySlugLocale.has(normalizedSlug)) {
    pagesBySlugLocale.set(normalizedSlug, {});
}
pagesBySlugLocale.get(normalizedSlug)![locale] = page;
```
1. スラッグが `pagesBySlugLocale` のキーに存在しなければ、スラッグをキーとして空のオブジェクトを登録します。
2. 現在の記事を、スラッグとロケールをキーとして `pagsBySlugLocale` に登録します。

#### normalizedIdOwnersへの登録
```ts
const normalizedId = normalizeSlugLike(page.id);
if (!normalizedIdOwners.has(normalizedId)) {
    normalizedIdOwners.set(normalizedId, new Set());
}
normalizedIdOwners.get(normalizedId)!.add(page.id);
```
1. 記事 ID を正規化します。
2. 正規化 ID が `normalizedIdOwners` に存在しなければ、正規化 ID をキーとして空の Set を登録します。
3. 正規化前の ID を Set に追加します。

### サブページの親記事検証
```ts
for (const page of wikiPages) {
    if (!page.data.isSubpage) continue;
    // 親はどれかのロケールにあればよい（他ロケールは fallback ページになる）
    if (!pagesBySlugLocale.has(getParentSlug(page.id))) {
        throw new Error(`[wiki routing] Parent page not found for subpage: ${page.id}`);
    }
}
```
1. サブページフラグが設定されているか検証します。サブページでなければこのループ処理を終了し、次に進みます。
2. ID の最後の階層を取り除き、正規化したものを親ページのスラッグとします。
3. 親ページがどのロケールにも存在しなければ、エラーをスローします（他ロケールではフォールバック表示になるため、同一ロケールにある必要はありません）。

### 衝突検知
`normalizedIdOwners`に登録したすべての正規化 ID について、正規化前の ID の登録数を検証します。登録数が1より多ければ衝突とみなし、エラーをスローします。
```ts
for (const [normalizedId, owners] of normalizedIdOwners) {
    if (owners.size > 1) {
        throw new Error(`[wiki routing] Multiple owners for normalized ID "${normalizedId}": ${Array.from(owners).join(', ')}`);
    }
}
```

### ページ生成
`pagesBySlugLocale` に登録されているすべてのスラッグとロケールを組み合わせ、フォールバック判定を行ってからウィキページを生成します。

#### フォールバック処理
ページの存在をチェックし、存在しない場合は同スラッグ・別ロケールのページ内容をフォールバックとして使用します。

##### isFallback
実際にページが存在するかをチェックします。`true` なら存在せず、`false` なら存在します。

```ts
const isFallback = !availablePages[locale];
```
##### フォールバック処理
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
以下の優先度で判定します。
1. 本来のロケール
2. デフォルトロケール (`defaultLocale`)
3. `locales` の配列順で最初に見つかった、記事が存在するロケール

- ページが存在しない場合、 `isFallback` フラグが `true` になります。
- `fallbackLocale` は実際に表示される記事のロケールです。
- いずれのロケールでもページが存在しない場合、エラーをスローします。

#### ページ生成
いずれのロケールでもページが取得できない場合は、上記のフォールバック処理の中でエラーをスローします。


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
最終的なページ情報を出力します。

### 出力
```ts
return resolved;
```
`resolved` 配列を返します。

## getUniquePagesByLocale()
指定した言語を優先して、同じスラッグの記事を1つにまとめる関数です。
- 指定されたロケール、デフォルトロケール、その他のロケール（ `locales` の配列順）の順序で、同じスラッグを持つページ同士で比較し、最も優先度の高いものを格納して返します。

### proority
ロケールの優先順位を表す変数です。引数で指定されたロケールに0、デフォルトロケールに1、それ以外のロケールには `locales` の登録順に2以降の数値を順に割り当てます。
```ts
const priority = (l: Locale) =>
    l === locale
        ? 0
        : l === defaultLocale
            ? 1
            : 2 + locales.indexOf(l);
```

### best
スラッグごとに最も優先順位の高いロケールの記事を保存する変数です。

```ts
const best = new Map<string, CollectionEntry<'wiki'>>();
```

### 記事の処理
対象となる全てのページについて処理を行います。
```ts
for (const page of pages) {
    const key = getNormalizedSlug(page.id);
    const current = best.get(key);
    if (!current || priority(getLocale(page.id)) < priority(getLocale(current.id))) {
        best.set(key, page);
    }
}
```
1. 正規化したスラッグを取得し、同じスラッグのキーが登録されているか調べます。
2. 同じスラッグの記事が他に登録されていないか、登録済みの記事の優先度が現在の記事の優先度より低い場合、`best` を現在の記事に更新します。

### 結果を返す
`best` の Map に登録されている値を取得し、配列に変換して返します。
```ts
return [...best.values()];
```

## findPageBySlug()
指定されたスラッグとロケールに対応するWiki記事を検索する関数です。

```ts
export async function findPageBySlug(slug: string, locale: Locale) {
    const pages = await getPublishedWikiPages();
    return getUniquePagesByLocale(pages, locale).find((p) => getNormalizedSlug(p.id) === slug);
}
```
1. 公開済み記事を取得します。
2. 指定ロケールを優先し、スラッグのロケールを1つに絞ります。
3. スラッグが一致する記事を検索し、返します。存在しなければ `undefined` になります。
## getCategoryId()
カテゴリ導出に使うページIDを返す関数です。サブページは親ページのIDを使います（親もサブページなら再帰します）。カテゴリ表示・検索インデックス・グラフデータのカテゴリは、ページIDそのものではなくこの関数の結果から導出します。

```ts
export function getCategoryId(page: CollectionEntry<'wiki'>, pages: CollectionEntry<'wiki'>[]): string
```

## getSubpages()
直下のサブページを `order` → タイトル順で返す関数です。[[メインコンテンツ]] のサブページ一覧で使います。

```ts
export function getSubpages(parentId: string, pages: CollectionEntry<'wiki'>[], locale: Locale): CollectionEntry<'wiki'>[]
```
