---
title: 一覧項目
description: 一覧ページ用のページ項目コンポーネントの開発メモです。
order: 9
aliases: [ListPageItem.astro]
tags: [レイアウト]
date: 2026-12-07
updated: 2026-12-25
stableId: 36ad5b8a-4477-41fb-81d4-efd07b96b296
---
`@layouts/ListPageItem.astro` は、トップの最近更新一覧、[[ページ一覧]]、カテゴリページ、タグページで使うページ項目コンポーネントです。

## Props
```ts
interface Props {
    page: CollectionEntry<'wiki'>;
    locale: Locale;
}
const { page, locale } = Astro.props;
const shown = page.data.updated ?? page.data.date;
const wikiPages = await getPublishedWikiPages();
const category = getCategory(getCategoryId(page, wikiPages));
const pageLocale = getLocale(page.id);
const isFallback = pageLocale !== locale;
const contentLang = isFallback ? pageLocale : undefined;
```
- 表示する日付は、更新日があれば更新日、なければ作成日です。どちらも無い場合は日付欄自体を表示しません（現在日時で代替しません）。
- 表示ロケールに記事がなく別ロケールの記事で代替している場合は、タイトル・説明に `lang` 属性を付け、フォールバックバッジを表示します。

## 表示
```astro
<li class="list-page-item" data-tags={JSON.stringify(page.data.tags)} data-title={page.data.title} data-date={page.data.date?.getTime()} data-updated={shown?.getTime()}>
    <div class="list-page-item-left">
        <div class="list-page-item-content">
            <a href={getWikiUrl(page.id, locale)} class="list-page-item-title">
                <i class="far fa-file-lines" aria-hidden="true"></i>
                {title}
            </a>
            {tags.length > 0 && (
                <div class="list-page-item-tags">
                    {tags.map((tag) => (
                        <a href={getTagUrl(locale, tag)} class="list-page-item-tag">#{tag}</a>
                    ))}
                </div>
            )}
        </div>
        {description && <p class="list-page-item-description">{description}</p>}
    </div>
    {shown && (
        <div class="list-page-item-right">
            <p class="list-page-item-updated list-page-item-date-shown">
                <i class={updated ? 'fas fa-clock-rotate-left' : 'far fa-calendar-plus'} aria-hidden="true"></i>
                {formatDate(shown, locale)}
            </p>
            {date && (
                <p class="list-page-item-updated list-page-item-date-created" hidden>
                    <i class="far fa-calendar-plus" aria-hidden="true"></i>
                    {formatDate(date, locale)}
                </p>
            )}
        </div>
    )}
</li>
```
1. タイトルは `fa-file-lines` アイコン付きで、ウィキページへのリンクとして表示します。URL は <code>[[path.ts#getWikiUrl|getWikiUrl()]]</code> で生成します。
2. カテゴリ（サブページは親ページ基準、[[pages.ts]] の `getCategoryId()`）へのリンクと、タグ（`#タグ名` 形式でタグページへのリンク）を表示します。
3. `description` がある場合に説明文を表示します。
4. 日付は右側に表示します。アイコンは更新日で `fa-clock-rotate-left`、作成日で `fa-calendar-plus` を使い分け、日付は <code>[[date.ts#formatDate|formatDate()]]</code> で整形します。作成日は `hidden` 付きの別要素（`.list-page-item-date-created`）としても描画し、ページ一覧で作成日順に並び替えたときにスクリプトが表示を切り替えます（作成日がないページはその間日付なしになります）。

一覧側の並び順は呼び出し側で決めます。`data-tags` / `data-title` / `data-date` / `data-updated` は [[ページ一覧]] の絞り込み・並び替えスクリプト（[[ページ絞り込みスクリプト]]・[[ページ並び替えスクリプト]]）が読みます。
