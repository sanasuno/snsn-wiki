/**
 * @lib/url.ts
 * URL生成の共通部品（記事URLはここが唯一の実装）
 * ※ astro.config.ts から読み込まれる経路でも使うため、エイリアス import 禁止
 *
 * base の規約: 末尾スラッシュの有無どちらでも受け付け、内部では
 * 「末尾スラッシュなし・空文字はルート」に正規化する。
 */

/** base を「末尾スラッシュなし」形に正規化する関数（'/' は ''） */
export function normalizeBase(base: string | undefined | null): string {
    return (base ?? '').replace(/\/+$/, '');
}

/** スラッグをセグメントごとにエンコードする関数 */
export function encodeSlugPath(slug: string): string {
    return slug.split('/').filter(Boolean).map(encodeURIComponent).join('/');
}

/**
 * 記事URLを作る関数
 * @param base ベースパス（末尾スラッシュ有無どちらでも可）
 * @param locale ロケール
 * @param slug 記事スラッグ（末尾の /index は落とす。空文字はWikiトップ）
 * @param anchor アンカー（エンコード済みの文字列。省略可）
 * @returns 末尾スラッシュ付きURL
 */
export function buildWikiUrl(
    base: string | undefined | null,
    locale: string,
    slug: string,
    anchor = ''
): string {
    const normalizedSlug = slug.replace(/\/index$/, '');
    const encoded = encodeSlugPath(normalizedSlug);
    return `${normalizeBase(base)}/${locale}/wiki/${encoded ? `${encoded}/` : ''}${anchor ? `#${anchor}` : ''}`;
}
