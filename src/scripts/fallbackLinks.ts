/**
 * @scripts/fallbackLinks.ts
 * フォールバックリンク操作スクリプト
 */

/**
 * フォールバックリンクをローカライズする関数
 * @returns {void}
 */
export function localizeFallbackLinks() {
    const article = document.querySelector<HTMLElement>('.article-content');
    const uiLocale = document.documentElement.dataset.lang;
    const srcLocale = article?.lang;
    if (!article || !uiLocale || !srcLocale || uiLocale === srcLocale) return;
    const from = `/${srcLocale}/wiki/`;
    const to = `/${uiLocale}/wiki/`;
    article.querySelectorAll<HTMLAnchorElement>('a.wikilink').forEach((a) => {
        const href = a.getAttribute('href') ?? '';
        const i = href.indexOf(from);
        if (i >= 0) a.setAttribute('href', href.slice(0, i) + to + href.slice(i + from.length));
    });
}