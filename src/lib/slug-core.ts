/**
 * @lib/slug-core.ts
 * スラッグコア関数
 */

/**
 * テキストをスラッグに変換する関数
 * @param text テキスト
 * @returns スラッグ
 */
export function slugify(text: string): string {
    return text
        .normalize('NFKC')
        .trim()
        .toLowerCase()
        .replace(/\s+/g, '-');
}

/**
 * スラッグを正規化する関数
 * NFKC 正規化、小文字化、空白のハイフン化を行う。
 * 末尾の "/index" を削除する。
 * @param rawSlug 正規化するスラッグ
 * @returns 正規化されたスラッグ
 */
export function normalizeSlugLike(rawSlug: string): string {
    const normalized = slugify(rawSlug);
    return normalized === 'index'
        ? ''
        : normalized.replace(/\/index$/, '');
}

/**
 * ルートパラメータ用のスラッグ変換（サフィックス付きルート用）
 * 空スラッグ（トップページ）は [...slug].json のようなサフィックス付きルートでは
 * パラメータとして使えない（undefined や空文字だとパス生成が壊れる）ため、代替名に置き換える。
 * @param slug スラッグ
 * @param emptyAs 空スラッグの場合の代替名
 * @returns ルートパラメータに使えるスラッグ
 */
export function routeSlug(slug: string, emptyAs: string): string {
    return slug === '' ? emptyAs : slug;
}

/**
 * ルートパラメータ用のスラッグ変換（省略可能ルート用）
 * サフィックスなしの [...slug] ルートでは空スラッグを undefined（パラメータ省略）にする。
 * @param slug スラッグ
 * @returns ルートパラメータに使えるスラッグ（空スラッグの場合はundefined）
 */
export function optionalRouteSlug(slug: string): string | undefined {
    return slug === '' ? undefined : slug;
}

/**
 * プレフィックス付きルートパラメータ用のスラッグ変換
 * 空スラッグの場合はプレフィックスのみ、それ以外は「プレフィックス/スラッグ」にする。
 * @param prefix プレフィックス
 * @param slug スラッグ
 * @returns ルートパラメータに使えるスラッグ
 */
export function prefixedRouteSlug(prefix: string, slug: string): string {
    return slug === '' ? prefix : `${prefix}/${slug}`;
}