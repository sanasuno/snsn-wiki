/**
 * astro.config.ts
 * Astroの設定ファイル
 */
import { defineConfig } from 'astro/config';
import type { HookParameters } from 'astro';

import { siteConfig } from './src/site.config';
import { validateCommentsConfig } from './src/lib/comments';
import { translations, defaultLocale } from './src/i18n/i18n.config';

import { remarkWikiLinks } from './src/lib/wikilink';
import { sanitizeRawHtml } from './src/lib/sanitize';
import { codeBlockHeader } from './src/lib/code-block';
import { remarkInfobox } from './src/lib/infobox-directive';
import { buildCache, resetCache } from './src/lib/slug';

import { satteri } from '@astrojs/markdown-satteri';
import sitemap from '@astrojs/sitemap';

// ---- siteConfig.url の検証と正規化 ----
// 環境変数または設定ファイルから生のURLを取得
const rawUrl = process.env.SITE_URL || siteConfig.url;
let site: string;
try {
    // URLとして検証し、末尾のスラッシュを除去
    site = new URL(rawUrl).toString().replace(/\/+$/, '');
} catch (error) {
    throw new Error(
        '[site.config] url is invalid',
        { cause: error }
    );
}
// ビルド時にホスト名が 'example.com' の場合に警告を表示
if (new URL(site).hostname === 'example.com' && process.argv.includes('build')) {
    console.warn('[site.config] url is still "example.com". canonical / OGP / sitemap will be wrong.');
}

// ---- siteConfig.basePath の検証と正規化 ----
const rawBase = process.env.BASE_PATH || siteConfig.basePath
if (!rawBase.startsWith('/')) {
    throw new Error(
        '[site.config] basePath must start with "/"'
    );
}
const base = rawBase.replace(/\/+$/, '') || '/';

// ---- コメント設定の検証 ----
// giscus の必須値欠落などは、ページ生成を待たずここでビルドエラーにする
validateCommentsConfig(siteConfig.comments);

// ---- ロケール一覧の取得 ----
const locales = Object.keys(translations);

// ---- 相対パスの取得 ----
// ベースパスを基準にした相対パスとしてのページのパス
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

// WikiLink の解決結果は他ファイルに依存するため、dev では wiki の変更時にモジュールを無効化する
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

// https://astro.build/config
export default defineConfig({
    site,
    base,
    trailingSlash: 'always',
    markdown: {
        processor: satteri({
            mdastPlugins: [
                remarkWikiLinks({ base }),
                remarkInfobox({ base }),
            ],
            // 生HTMLを要素化して許可リストで濾す（保存型XSS対策）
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
        shikiConfig: {
            themes: { light: 'github-light', dark: 'github-dark' },
        },
    },
    i18n: {
        locales,
        defaultLocale,
        routing: {
            prefixDefaultLocale: true
        }
    },
    integrations: [
        wikiLinkReload,
        sitemap({
            filter: (page) => {
                const path = relativePath(page);
                if (/^[^/]+\/(404|search)$/.test(path) || path === '') return false;
                // トークページ（編集議論）は noindex とし sitemap にも載せない
                if (/^[^/]+\/talk(\/|$)/.test(path)) return false;
                let slugs: Set<string> | undefined;
                const getSlugs = () => (slugs ??= buildCache().slugs);
                const m = path.match(/^([^/]+)\/wiki(?:\/(.*))?$/);
                if (m) {
                    return getSlugs().has(`${m[1]}/${decodeURIComponent(m[2] ?? '')}`);
                }
                return true;
            },
            i18n: {
                defaultLocale,
                locales: Object.fromEntries(locales.map(locale => [locale, locale]))
            }
        })
    ]
});