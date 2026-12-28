/**
 * @lib/pagination.ts
 * ページネーションの純関数（検索とは独立）
 */

/**
 * 配列から指定ページの分を切り出す関数
 * @param items 全件
 * @param page ページ番号（1始まり。範囲外は補正する）
 * @param pageSize 1ページの件数
 * @returns 切り出した要素、補正後のページ番号、総ページ数、表示範囲（1始まり）
 */
export function paginate<T>(items: T[], page: number, pageSize: number) {
    const totalPages = Math.max(1, Math.ceil(items.length / pageSize));
    const current = Math.min(Math.max(1, Math.trunc(page) || 1), totalPages);
    const offset = (current - 1) * pageSize;
    const slice = items.slice(offset, offset + pageSize);
    return {
        items: slice,
        page: current,
        totalPages,
        start: slice.length > 0 ? offset + 1 : 0,
        end: offset + slice.length,
    };
}

/**
 * ページ送りに表示する番号を返す関数（先頭・末尾・現在の前後。省略部分は null）
 * @param current 現在のページ
 * @param total 総ページ数
 * @returns ページ番号と省略記号（null）の配列
 */
export function getPageNumbers(current: number, total: number): (number | null)[] {
    const pages = [...new Set([1, current - 1, current, current + 1, total])]
        .filter((p) => p >= 1 && p <= total)
        .sort((a, b) => a - b);
    const result: (number | null)[] = [];
    let prev = 0;
    for (const p of pages) {
        if (p - prev === 2) result.push(p - 1); // 1ページだけの隙間は省略しない
        else if (p - prev > 2) result.push(null);
        result.push(p);
        prev = p;
    }
    return result;
}
