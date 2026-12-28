/**
 * @scripts/toc.ts
 * 目次操作スクリプト
 */

/**
 * 目次のハイライトを設定する関数
 */
export function setupToc() {
    const targets = [...document.querySelectorAll<HTMLAnchorElement>('.toc-nav a')].flatMap((link) => {
        const heading = document.getElementById(decodeURIComponent(link.hash.slice(1)));
        return heading ? [{ link, heading }] : [];
    });
    if (targets.length === 0) return;

    const update = () => {
        const root = document.documentElement;
        // アンカー移動後の見出し位置（scroll-padding-top）を基準線にする
        const line = parseFloat(getComputedStyle(root).scrollPaddingTop) + 8;
        let current = targets.findLast(({ heading }) => heading.getBoundingClientRect().top <= line);
        // 最下部では基準線まで届かない見出しがあるので、ハッシュ指定か末尾を選ぶ
        if (window.scrollY > 0 && window.innerHeight + window.scrollY >= root.scrollHeight - 2) {
            const hash = decodeURIComponent(location.hash.slice(1));
            current = targets.find(({ heading }) => heading.id === hash && heading.getBoundingClientRect().top >= 0)
                ?? targets.at(-1);
        }
        for (const { link } of targets) link.classList.toggle('is-active', link === current?.link);
    };

    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    window.addEventListener('hashchange', update);
    update();
}
