---
title: メインレイアウト
description: メインレイアウトの開発メモです。
order: 1
aliases: [MainLayout.astro, MainLayout]
tags: [レイアウト]
date: 2026-10-20
updated: 2026-12-25
stableId: c8b8535a-084c-4978-bddf-3141ca6e02de
---
`@layouts/MainLayout.astro` は、レイアウトの全体構造を記述するファイルです。主に `<head>` 部分を記述し、 `<body>` 部分の要素は個別のレイアウトコンポーネントに切り出します。

## フロントマター

### インポート
必要な機能やコンポーネントを読み込みます。
```ts
import { defaultLocale } from '@i18n/i18n.config';
import { t, type Locale } from '@lib/i18n';
import { getBaseUrl, getLocaleBaseUrl, getWikiBaseUrl, getCurrentPath, removeTrailingSlash } from '@lib/path';
```
別ファイルで定義された変数や関数です。

```ts
import Header from '@layouts/Header.astro';
import Sidebar from '@layouts/Sidebar.astro';
import MainContent from '@layouts/MainContent.astro';
import Footer from '@layouts/Footer.astro';
import Toc from '@layouts/Toc.astro';
import Minigraph from '@layouts/Minigraph.astro';
```
レイアウトコンポーネントです。

```ts
import '@styles/fontawesome-subset.css';
```
Font Awesome のサブセット CSS です。使用中の34種のアイコンとユーティリティ（`fa-fw` / `fa-spin`）だけを含みます。生成は `scripts/subset-fontawesome.py` で行います。アイコンやユーティリティを追加したら、リポジトリのルートで次を実行して生成物（`src/styles/fontawesome-subset.css` と `src/assets/fonts/` の woff2）を差し替えてください。
```sh
python3 scripts/subset-fontawesome.py . .
```

```ts
import '@styles/theme.css';
import '@styles/base.css';
import '@styles/layout.css';
import '@styles/header.css';
import '@styles/sidebar.css';
import '@styles/main-content.css';
import '@styles/toc.css';
import '@styles/minigraph.css';
import '@styles/footer.css';
import '@styles/custom.css';
```
役割ごとに分割した CSS です。

### Props
`MainLayout` で利用できるデータの仕様の定義です。
```ts
interface Props {
    title: string;
    description?: string;
    locale?: Locale;
    alternateLinks?: { locale: Locale; href: string }[];
    type: 'home' | 'wiki' | 'talk' | 'category' | 'tag' | 'list' | 'other';
    isFallback?: boolean;
    fallbackLocale?: Locale;
    switchLinks?: { locale: Locale; href: string }[];
    canonicalHref?: string;
    tags?: string[];
    date?: Date;
    updated?: Date;
    id?: string;
    isSubpage?: boolean;
    headings?: { depth: number; slug: string; text: string }[];
    showSubpanel?: boolean;
    noindex?: boolean;
    stableId?: string;
}
```
- `title` : ページタイトル（必須項目）
- `description` : ページ説明（任意）
- `locale` : ロケール（任意）
- `alternateLinks` : 他言語版ページへのリンク（任意、ロケールとリンクのセット）
- `type` : ページの種類（`home` `wiki` `talk` `category` `tag` `list` `other` の7種類）
- `isFallback` : 代替言語で表示しているかどうか
- `fallbackLocale` : 実際のページ内容のロケール
- `switchLinks` : 言語切り替え用リンク（任意、ロケールとリンクのセット）
- `canonicalHref` : 正規 URL
- `tags` : タグ
- `date` : 公開日
- `updated` : 更新日
- `id` : ページ ID
- `isSubpage` : サブページかどうか
- `headings` 見出し情報
- `showSubpanel` : サブパネルを表示するかどうか
- `noindex` : 検索エンジンにインデックスさせないかどうか
- `stableId` : フロントマターの不変ページID（[[メインコンテンツ]] へ渡し、トークリンクとコメント対応付けに使う）

### Astro.props
`Astro.props` から必要な情報を取り出します。デフォルト値はここで設定します。
```ts
const {
    title,
    description,
    locale = defaultLocale,
    alternateLinks = [],
    type,
    isFallback = false,
    fallbackLocale,
    switchLinks,
    canonicalHref,
    tags = [],
    date,
    updated,
    id,
    isSubpage = false,
    headings = [],
    showSubpanel = true,
    noindex = false,
} = Astro.props;
```

### URL 生成
まず、各種ベース URL を生成します。
```ts
const baseUrl = getBaseUrl();
const localeBaseUrl = getLocaleBaseUrl(locale);
const wikiBaseUrl = getWikiBaseUrl(locale);
```
- `baseUrl` : ベース URL
- `localeBaseUrl` : ロケールつきベース URL
- `wikiBaseUrl` : ウィキページ用ベース URL

続いて、現在のページのパスを取得します。
```ts
const currentPath = getCurrentPath(Astro.url);
```

#### canonicalUrl
ページの正規 URL です。
```ts
const canonicalUrl = new URL(canonicalHref ?? currentPath, Astro.url).href;
```
`canonicalHref` が指定されていればそれを、指定がなければ `currentPath` を使用し、絶対 URl を生成します。

#### OGP 用スラッグ
OGP で使用するための URL を生成します。

##### ogSlug
OGP 画像のスラッグです。
```ts
const ogSlug = type === 'wiki' && currentPath.startsWith(wikiBaseUrl)
    ? removeTrailingSlash(`${currentPath.slice(localeBaseUrl.length)}`)
    : type === 'talk' && currentPath.startsWith(`${localeBaseUrl}talk/`)
        ? removeTrailingSlash(`wiki/${currentPath.slice(`${localeBaseUrl}talk/`.length)}`)
        : 'index';
```
ウィキページの場合はそのスラッグを、トークページの場合は対応するウィキページと同一の OGP 画像（`wiki/<スラッグ>`）を、それ以外のページでは `index` を使用します。

##### ogImageUrl
```ts
const ogImageUrl = new URL(`${localeBaseUrl}og/${ogSlug}.png`, Astro.url).href;
```
OGP 画像の絶対 URL です。`localeBaseUrl` と `ogSlug` を組み合わせて生成します。

#### defaultAlternateLink
他言語版へのリンクの中からデフォルトロケールのものを探します。
```ts
const defaultAlternateLink = alternateLinks.find(link => link.locale === defaultLocale);
```

### タイトルと説明
#### siteTitle
サイトのタイトルです。
```ts
const siteTitle = t('site.title', locale);
```

#### siteDescription
サイトの説明です。
```ts
const siteDescription = t('site.description', locale);
```

#### pageTitle
ページのタイトルです。`siteTitle` も併記します。
```ts
const pageTitle = `${title} | ${siteTitle}`;
```

#### pageDescription
ページの説明です。未設定の場合は `siteDescription` を使用します。
```ts
const pageDescription = description ?? siteDescription;
```

### 表示判定
#### hasToc
目次の表示判定です。
```ts
const hasToc = headings.some((h) => h.depth >= 2 && h.depth <= 4);
```
見出しが `h2` `h3` `h4` のいずれかであれば表示します。

#### graphPageId
ミニグラフの対象ページ ID です。
```ts
const graphPageId = type === 'wiki' ? id : undefined;
```
ウィキページの場合のみページ ID を設定します。[[ミニグラフ]] の表示判定と近傍グラフの取得に使います。

#### hasSubpanel
サブパネルの表示判定です。
```ts
const hasSubpanel = showSubpanel && (hasToc || graphPageId !== undefined);
```
`showSubpanel` が `true` で、目次があるかウィキページである場合に表示します。

## HTML head
ページのメタ情報を設定します。
```astro
<!DOCTYPE html>
<html lang={locale} data-lang={locale}>
```
HTML5 を宣言し、ページの言語を指定します。`data-lang` で HTML にデータ属性として言語を追加しています。

### メタ情報
基本的なメタ情報を設定します。
```astro
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">
<meta name="color-scheme" content="light dark">
```
- `charset` : 文字コードを UTF-8 にしています。
- `viewport` : 表示領域を画面幅に合わせ、初期ズーム倍率を 1.0 倍に設定し、セーフエリアへの対応を宣言しています。
- `color-scheme` : ライト・ダークテーマへの対応を宣言しています。

### タイトルと説明
```astro
<title>{pageTitle}</title>
<meta name="description" content={pageDescription} />
```
- `title` : ブラウザのタブ・検索結果に表示されるタイトル
- `description` : 検索結果などに表示されるページ説明

### ジェネレーター
サイト生成に使用したソフトウェアの情報です。
```astro
<meta name="generator" content="snsn-wiki" />
```

### ファビコン
```astro
<link rel="icon" href={new URL(`${baseUrl}favicon.ico`, Astro.url).href} sizes="48x48" />
<link rel="icon" href={new URL(`${baseUrl}favicon.svg`, Astro.url).href} type="image/svg+xml" />
```
`ico` 形式と `svg` 形式の2種類を用意しています。`svg` 形式が優先的に表示され、`svg` 形式が利用できない環境では `ico` 形式が表示されます。

### サイトマップ
サイトマップの URL を記述します。
```astro
<link rel="sitemap" href={new URL(`${baseUrl}sitemap-index.xml`, Astro.url).href} />
```

### 正規 URL
ページの正規 URL を記述します。
```astro
<link rel="canonical" href={canonicalUrl} />
```

### 他言語版へのリンク
他言語版のページが存在する場合、そのリンクを示します。

```astro
{defaultAlternateLink && (
    <link
        rel="alternate"
        href={new URL(defaultAlternateLink.href, Astro.url).href}
        hreflang="x-default"
    />
)}
```
デフォルトロケールに存在する場合、それを標準ページとし、`hreflang="x-default"` で示します。

```astro
{alternateLinks.map(link => (
    <link
        rel="alternate"
        href={new URL(link.href, Astro.url).href}
        hreflang={link.locale}
    />
))}
```
他言語版のページから `link` 要素の配列を生成します。

### noindex
検索エンジンへのインデックス登録を制御します。
```astro
{noindex && <meta name="robots" content="noindex" />}
```
`noindex` が `true` の場合、インデックスに登録しません。

### OGP
OGP で表示する情報を設定しています。
```astro
<meta property="og:title" content={title} />
<meta property="og:description" content={pageDescription} />
<meta property="og:url" content={canonicalUrl} />
<meta property="og:type" content={type === 'wiki' ? 'article' : 'website'} />
<meta property="og:site_name" content={siteTitle} />
<meta property="og:locale" content={t('og.locale', ogLocale)} />
```
- `og:title` : ページタイトル
- `og:description` : ページ説明
- `og:url` : ページ URL
- `og:type` ページの種類（ウィキページなら `article` 、それ以外のページでは `website`）
- `og:site_name` : サイト名
- `og:locale` : 本文の言語（フォールバック表示ではフォールバック元のロケール）

#### OGP 多言語対応
```astro
{alternateLinks.filter((l) => l.locale !== ogLocale).map((l) => (
    <meta property="og:locale:alternate" content={t('og.locale', l.locale)} />
))}
```
他言語のページへのリンクを抽出し、それぞれの言語をメタ情報として出力します。

#### OGP ウィキページ情報
ウィキページの場合のみ、ページに設定されている情報を出力します。

```astro
{type === 'wiki' && date && (
    <meta property="article:published_time" content={date.toISOString()} />
)}
```
ページの公開日時です。

```astro
{type === 'wiki' && updated && (
    <meta property="article:modified_time" content={updated.toISOString()} />
)}
```
ページの更新日時です。

```astro
{type === 'wiki' && tags.map((tag) => (
    <meta property="article:tag" content={tag} />
))}
```
ページにつけられたタグ情報です。

#### OGP 画像
ページ共有時に表示される画像の設定です。
```astro
<meta property="og:image" content={ogImageUrl} />
<meta property="og:image:width" content="1200" />
<meta property="og:image:height" content="630" />
<meta property="og:image:alt" content={ogImageAlt} />
<meta property="og:image:type" content="image/png" />
```
- `og:image` : 画像の URL です。
- `og:image:width` : 画像の幅です。
- `og:image:height` : 画像の高さです。
- `og:image:alt` : 画像の代替テキストです。ウィキページはページタイトル、それ以外はサイト名を設定します。
- `og:image:type` : 画像形式です。.png 形式が指定されています。

#### Twitter Card
X（Twitter）で共有した場合に表示される情報です。
```astro
<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:title" content={title} />
<meta name="twitter:description" content={pageDescription} />
<meta name="twitter:image" content={ogImageUrl} />
<meta name="twitter:image:alt" content={ogImageAlt} />
```

### Google Fonts
Google Fonts用のURLです。
```astro
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Noto+Sans+Mono:wght@400;700&family=Noto+Sans:ital,wght@0,400;0,500;0,600;0,700;1,400&family=Noto+Sans+JP:wght@400;500;600;700&display=swap" rel="stylesheet">
```

### テーマ初期化スクリプト
テーマ設定を初期化する処理です。インラインで処理します。
```astro
<script is:inline>
    (function() {
        let savedTheme = null;
        try { savedTheme = localStorage.getItem('theme'); } catch (e) {}
        if (savedTheme === 'light' || savedTheme === 'dark') {
            document.documentElement.setAttribute('data-theme', savedTheme);
        } else {
            const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
            document.documentElement.setAttribute('data-theme', prefersDark ? 'dark' : 'light');
        }
    })();
</script>
```
1. localStorage から `theme` に保存されたテーマ設定のデータを取得します。localStorage の使えない環境でも処理が停止しないように `try...catch` を使います。
2. `light` または `dark` が保存されていれば `data-theme` に設定します。
3. 保存されたテーマがなければ OS やブラウザでダークモードが設定されているか確認します。
4. ユーザーの設定に従ったテーマを `data-theme` に設定します。

## HTML body
レイアウトコンポーネントを配置します。

```astro
<body>
    <Header
        locale={locale}
        links={switchLinks ?? alternateLinks}
    />
    <div class={`layout${hasSubpanel ? '' : ' no-subpanel'}`}>
        <Sidebar
            locale={locale}
        />
        <MainContent
            title={title}
            locale={locale}
            type={type}
            tags={tags}
            date={date}
            updated={updated}
            id={id}
            isSubpage={isSubpage}
            isFallback={isFallback}
            fallbackLocale={fallbackLocale}
        >
            <slot />
        </MainContent>
        {hasSubpanel && (
            <>
                <aside class="subpanel" id="subpanel">
                    <Toc
                        locale={locale}
                        headings={headings}
                    />
                    {graphPageId !== undefined && (
                        <Minigraph
                            locale={locale}
                            pageId={graphPageId}
                        />
                    )}
                </aside>
                <button type="button" class="subpanel-drawer-button" id="subpanel-drawer-button"
                    aria-label={t('subpanel.open', locale)}
                    data-label-open={t('subpanel.open', locale)}
                    data-label-close={t('subpanel.close', locale)}
                    aria-controls="subpanel"
                    aria-expanded="false">
                    <i class="fas fa-list-ul" aria-hidden="true"></i>
                </button>
            </>
        )}
    </div>
    <Footer
        locale={locale}
    />
    <script>
        import '@scripts/main';
    </script>
</body>
```