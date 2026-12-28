/**
 * @lib/html.ts
 * HTMLエスケープの共通部品
 * ※ astro.config.ts から読み込まれる経路でも使うため、エイリアス import 禁止
 */

/** テキストをHTMLとして安全な形にエスケープする関数 */
export function escapeHtml(value: string): string {
    return value
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}
