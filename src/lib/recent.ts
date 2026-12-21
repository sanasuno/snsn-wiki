/**
 * @lib/recent.ts
 * 最近の更新ページ関連のユーティリティ関数
 */

/** 日付を持つページの最小形（コレクションエントリの部分型） */
export type DatedPage = {
    data: {
        title: string;
        date?: Date;
        updated?: Date;
    };
};

export type RecentPage<T extends DatedPage> = {
    page: T;
    /** 表示・ソートに使う日付（updated があればそれ、無ければ date） */
    date: Date;
};

/**
 * 最近更新されたページを新しい順に返す関数。
 * 日付は `updated ?? date`（トップページの最近の更新と同じ基準）。
 * どちらも無いページは除外する。同日はタイトル順で安定させる。
 * @param pages ページ配列（ロケールで一意化済みのものを想定）
 * @param limit 件数上限
 * @param locale 同日タイトル比較に使うロケール
 * @returns 新しい順の { page, date } 配列
 */
export function getRecentPages<T extends DatedPage>(
    pages: readonly T[],
    limit: number,
    locale?: string,
): RecentPage<T>[] {
    return pages
        .flatMap((page): RecentPage<T>[] => {
            const date = page.data.updated ?? page.data.date;
            return date ? [{ page, date }] : [];
        })
        .sort((a, b) =>
            b.date.getTime() - a.date.getTime()
            || a.page.data.title.localeCompare(b.page.data.title, locale))
        .slice(0, Math.max(0, limit));
}
