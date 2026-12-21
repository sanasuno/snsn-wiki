/**
 * @lib/path.ts
 * パス関連のユーティリティ関数
 */
import { isLocale, type Locale } from '@lib/i18n';
import { normalizeSlugLike } from '@lib/slug-core';
export { normalizeSlugLike }

/**
 * 末尾のスラッシュを削除する関数
 * @param path 削除するパス
 * @returns 末尾のスラッシュを削除したパス
 */
export function removeTrailingSlash(path: string): string {
    return path.replace(/\/$/, '');
}

/**
 * 末尾にスラッシュを付与する関数
 * @param path 付与するパス
 * @returns 末尾にスラッシュを付与したパス
 */
export function ensureTrailingSlash(path: string): string {
    return path.endsWith('/') ? path : `${path}/`;
}

/**
 * ページIDからロケールを取得する関数
 * @param pageId ページID
 * @returns ロケール
 * @throws Invalid id formatエラー
 */
export function getLocale(pageId: string): Locale {
    const parts = pageId.split('/');
    if (isLocale(parts[0])) {
        return parts[0] as Locale;
    }
    throw new Error(`[Invalid id format] ${pageId}`);
}

/**
 * ページIDから生のスラッグを取得する関数
 * @param pageId ページID
 * @returns 生のスラッグ
 */
export function getRawSlug(pageId: string): string {
    const parts = pageId.split('/');
    if (isLocale(parts[0])) {
        return parts.slice(1).join('/');
    }
    throw new Error(`[Invalid id format] ${pageId}`);
}

/**
 * ページIDから正規化されたスラッグを取得する関数
 * @param pageId ページID
 * @returns 正規化されたスラッグ
 */
export function getNormalizedSlug(pageId: string): string {
    const rawSlug = getRawSlug(pageId);
    return normalizeSlugLike(rawSlug);
}

/**
 * ページIDから親ページの正規化スラッグを取得する関数（トップは ''）
 * 生のIDではなく正規化後に1階層上がることで、folder/index 形式にも対応する
 * @param pageId ページID
 * @returns 親ページのスラッグ
 */
export function getParentSlug(pageId: string): string {
    return getNormalizedSlug(pageId).split('/').slice(0, -1).join('/');
}

/**
 * ベースURLを取得する関数
 * @returns ベースURL
 */
export function getBaseUrl(): string {
    return ensureTrailingSlash(import.meta.env?.BASE_URL ?? '/');
}

/**
 * ロケールベースURLを取得する関数
 * @param locale ロケール
 * @returns ロケールベースURL
 */
export function getLocaleBaseUrl(locale: Locale): string {
    return ensureTrailingSlash(`${getBaseUrl()}${locale}`);
}

/**
 * ロケールとパスからURLを取得する関数
 * @param locale ロケール
 * @param path パス
 * @returns URL
 */
export function getLocalePathUrl(locale: Locale, path: string): string {
    return ensureTrailingSlash(`${getLocaleBaseUrl(locale)}${path.replace(/^\/+/, '')}`);
}

/**
 * ウィキベースURLを取得する関数
 * @param locale ロケール
 * @returns WikiベースURL
 */
export function getWikiBaseUrl(locale: Locale): string {
    return ensureTrailingSlash(`${getLocaleBaseUrl(locale)}wiki`);
}

/**
 * ページIDからウィキページのURLを取得する関数
 * @param pageId ページID
 * @returns WikiページのURL
 */
export function getWikiUrl(pageId: string, locale: Locale = getLocale(pageId)): string {
    const slug = getNormalizedSlug(pageId);
    if (/[?#%\\]/.test(slug)) {
        throw new Error(`[wiki routing] Unsafe characters in slug: ${pageId}`);
    }
    // 日本語や空白を含むスラッグも絶対URLとして正しくなるよう、セグメントごとにエンコードする
    const encoded = slug.split('/').filter(Boolean).map(encodeURIComponent).join('/');
    return ensureTrailingSlash(`${getWikiBaseUrl(locale)}${encoded}`);
}

/**
 * タグページのURLを取得する関数
 * @param locale ロケール
 * @param tag タグ
 * @returns タグページのURL
 */
/**
 * 記事スラッグからトークページ（編集議論）のURLを取得する関数。
 * トークURLは記事の現在のスラッグに追随する（対応付け自体は stableId）。
 * @param locale ロケール
 * @param slug 記事の正規化スラッグ（トップは ''）
 * @returns トークページのURL
 */
export function getTalkUrl(locale: Locale, slug: string): string {
    if (/[?#%\\]/.test(slug)) {
        throw new Error(`[talk routing] Unsafe characters in slug: ${slug}`);
    }
    const encoded = slug.split('/').filter(Boolean).map(encodeURIComponent).join('/');
    return getLocalePathUrl(locale, `talk/${encoded}`);
}

export function getTagUrl(locale: Locale, tag: string): string {
    return getLocalePathUrl(locale, `tag/${encodeURIComponent(tag)}`);
}

/**
 * カテゴリページのURLを取得する関数
 * @param locale ロケール
 * @param category カテゴリパス（空文字でカテゴリ一覧）
 * @returns カテゴリページのURL
 */
export function getCategoryUrl(locale: Locale, category: string): string {
    const encoded = category.split('/').filter(Boolean).map(encodeURIComponent).join('/');
    return getLocalePathUrl(locale, `category/${encoded}`);
}

/**
 * Astro.url から現在のパスを取得する関数
 * @param url Astro.url
 * @returns 現在のパス
 */
export function getCurrentPath(url: URL): string {
    return ensureTrailingSlash(url.pathname);
}

/**
 * URLのパスをデコードする関数
 * @param url URL
 * @returns デコードされたパス
 */
export function decodePath(path: string): string {
    try {
        return ensureTrailingSlash(decodeURIComponent(path));
    } catch {
        throw new Error(`[path] Failed to decode path: ${path}`);
    }
}

/**
 * 対象のスラッグが現在のパスでアクティブかどうかを判定する関数
 * @param targetSlug - 比較するスラッグ
 * @param currentPath - 現在のパス
 * @param exact - 絶対一致かどうか
 * @returns パスが一致する場合はtrue、そうでない場合はfalse
 */
export function isPathActive(targetSlug: string, currentPath: string, exact = false): boolean {
    if (!targetSlug.startsWith('/')) {
        throw new Error(`[path] targetSlug must start with '/': ${targetSlug}`);
    }
    const base = getBaseUrl();
    const decodedCurrentPath = decodePath(currentPath);
    const relativePath = decodedCurrentPath.startsWith(base)
        ? decodedCurrentPath.slice(base.length)
        : decodedCurrentPath;
    const [maybeLocale, ...rest] = relativePath.split('/');
    const currentSlug = isLocale(maybeLocale)
        ? `/${normalizeSlugLike(removeTrailingSlash(rest.join('/')))}`
        : `/${normalizeSlugLike(removeTrailingSlash(relativePath))}`;
    if (exact || targetSlug === '/') {
        return currentSlug === targetSlug;
    }
    return currentSlug === targetSlug || currentSlug.startsWith(`${targetSlug}/`);
}