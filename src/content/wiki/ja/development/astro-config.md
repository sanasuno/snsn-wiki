---
title: astro.config.ts
description: astro.config.tsの開発メモです。
order: 3
aliases: [astro.config.ts]
tags: [開発, 設定]
date: 2026-10-20
updated: 2026-12-25
stableId: 6c0b040f-063d-497b-9b1d-f888acffa7c0
---
`astro.config.ts` はサイト設定を管理するファイルです。非常に重要なファイルのため、ユーザーの編集対象は別ファイルに分離します。
- [[site.config.ts]] : サイトの基本設定を管理するファイル
- [[i18n.config.ts]] : 国際化設定を管理するファイル

## インポート
使用する機能をインポートします。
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
- `astro.config.ts` およびここでインポートされるファイルではエイリアスを使用できません。相対パスを使用する必要があります。
- コメント設定は読み込み直後に `validateCommentsConfig(siteConfig.comments)`（[[コメントライブラリ]]）で検証し、giscus の必須値欠落などはページ生成を待たずビルドエラーにします。

## site
サイトのオリジンを決定する変数です。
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
1. 正規化前の生の URL を `rawUrl` として取得します。環境変数 `SITE_URL` が設定されていればそちらを、設定されていなければ <code>[[site.config.ts#url|siteConfig.url]]</code> を使用します。
2. `rawUrl` が URL として正しい形式になっているかどうかを `new URL()` で URL に変換して検証します。
3. 変換された URL を文字列形式に戻し、末尾の `/` をすべて削除します。
4. エラーが発生した場合はビルドを停止し、エラーをスローします。

```ts
if (new URL(site).hostname === 'example.com' && process.argv.includes('build')) {
    console.warn('[site.config] url is still "example.com". canonical / OGP / sitemap will be wrong.');
}
```
ビルド時にホスト名が `example.com` のままになっていた場合、警告を表示します（ビルド自体は停止しません）。

## base
サイトのベースパスを決定する変数です。サイトがドメイン直下ではなく、特定のディレクトリ以下に配置される場合のパスです。
```ts
const rawBase = process.env.BASE_PATH || siteConfig.basePath
if (!rawBase.startsWith('/')) {
    throw new Error(
        '[site.config] basePath must start with "/"'
    );
}
const base = rawBase.replace(/\/+$/, '') || '/';
```
1. 正規化前の生のベースパスを `rawBase` として取得します。環境変数 `BASE_PATH` が設定されていればそちらを、設定されていなければ <code>[[site.config.ts#basePath|siteConfig.basePath]]</code> を使用します。
2. `rawBase` が `/` で始まるかチェックします。`/` で始まっていない場合はエラーをスローします。
3. `rawBase` の末尾の `/` をすべて削除してから `base` に代入します。削除した結果、空文字列になった場合は `/` を代入します。

## locales
利用可能なロケール一覧の配列です。
```ts
const locales = Object.keys(translations);
```
<code>[[i18n.config.ts#translations|translations]]</code> オブジェクトのキーを取り出します。

## relativePath
ページのパスを、ベースパスを基準にした相対パスに変換する関数です。サイトマップの対象ページ判定に使用します。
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
1. `new URL().pathname` で URL からパスネームを取得します。
2. ベースパスの範囲内かどうかを判定する `prefix` を作成します。
3. 対象ページがベースパスの範囲内にあるか確認します。範囲外の場合はエラーをスローします。
4. パスネームからベースパス部分を削除し、先頭と末尾の `/` を取り除いたものを相対パスとして取得します。

## wikiLinkReload
開発環境でのウィキページの変更時に、WikiLink の解決結果を含むモジュールを無効化するための設定です。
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
1. `astro:server:setup` フックを使用してサーバーのセットアップ時にイベントリスナーを登録します。
2. ウィキファイルの追加・変更・削除時に `onChange` 関数が実行されます。
3. ファイルパスが `src/content/wiki/` ディレクトリ以下の `.md` ファイルである場合のみに処理を実行します。
4. <code>[[slug.ts#resetCache|resetCache()]]</code> を呼び出してキャッシュをリセットし、`refreshContent` でコンテンツコレクションを再読み込みします（リンク索引の digest 変化で本文が再描画されます。[[コレクションローダー]]）。
5. `server.environments` の各環境のモジュールグラフを無効化します。
6. `server.ws.send({ type: 'full-reload' })` を呼び出してブラウザをリロードします。
7. `server.watcher.on()` を使用して、ファイルの追加・変更・削除イベントをリッスンします。

## defineConfig
Astro に渡す設定を定義します。

### site
サイトの絶対 URL を指定します。
```ts
site,
```

### base
サイトの公開ディレクトリを指定します。
```ts
base,
```

### trailingSlash
URL の末尾に `/` をつけるかどうかの設定です。
```ts
trailingSlash: 'always',
```
- `always` を指定すると、すべてのページの URL の末尾に `/` を付与します。

### markdown
Markdown の解析・変換方法の設定です。

#### processor
Markdown を処理するプロセッサの設定です。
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
プロセッサに `satteri` を指定し、mdast プラグインとして [[wikilink.ts#remarkwikilinks|remarkWikiLinks]] と記事内 `:::infobox` 記法の [[Infobox]] `remarkDirectives`、hast プラグインとして [[サニタイザ]] の `sanitizeRawHtml()` と、コードブロックに言語名とコピーボタンを付ける [[コードブロック]] の `codeBlockHeader()` を設定しています。`codeBlockHeader()` は `button` を落とすサニタイザの後段に置きます。生HTMLを要素化するため `features.rawHtml: true`、Infobox記法のため `features.directive: true` が必要です。

#### shikiConfig
コードブロックのシンタックスハイライトの設定です。
```ts
shikiConfig: {
    themes: { light: 'github-light', dark: 'github-dark' },
},
```
- ライトモードに `github-light` 、ダークモードに `github-dark` を指定しています。

### i18n
国際化機能の設定です。

#### locales
対応するロケールの配列です。
```ts
locales,
```

#### defaultLocale
デフォルトのロケールです。[[i18n.config.ts#defaultLocale|i18n.config.ts]] で定義されています。

```ts
defaultLocale,
```

#### prefixDefaultLocale
URL でのデフォルトロケールの言語コードの取り扱いの設定です。
```ts
routing: {
    prefixDefaultLocale: true
}
```
- `true` を指定すると、デフォルトロケールの URL でも `/ja/` のような言語コードが付与されます。

### integrations
インテグレーションの設定を行います。

コンテンツは通常Markdown（`.md`）のみで、MDX インテグレーションは入れていません。本文中の生HTMLは `markdown.processor` の hast プラグイン（`src/lib/sanitize.ts`）が許可リストで濾し、保存型XSSを防ぎます。

#### wikiLinkReload
開発環境でのウィキページの変更時に、WikiLink の解決結果を含むモジュールを無効化するためのインテグレーションです。

#### sitemap
サイトマップを利用するためのインテグレーションです。

##### filter
サイトマップに登録するページを選別する関数です。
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
1. ページの相対パスを取得します。
2. 404ページ、検索ページ、サイトのルート（`/`）と、トークページ（`noindex` の編集議論）を除外します。各ロケールのトップページは除外しません。
3. スラッグ一覧のキャッシュを作成します。
4. ページがウィキページの場合、スラッグが存在するか確認してからサイトマップに追加します。
5. ウィキページ以外のページは、2. で除外したものを除いてサイトマップに含めます。

##### i18n
サイトマップの多言語情報設定です。
```ts
i18n: {
    defaultLocale,
    locales: Object.fromEntries(locales.map(locale => [locale, locale]))
}
```
- `defaultLocale` : デフォルトロケールを指定します。
- `locales` : 各ロケールの対応関係を指定します。