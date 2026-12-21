/**
 * @lib/talk-collection.ts
 * talk コレクションの読み込みと、記事との対応付け検証（ビルド時）。
 * 純粋ロジックは @lib/talk に分離してある。
 */
import { getCollection, type CollectionEntry } from 'astro:content';
import { findTalkForArticle, findTalkProblems, summarizeTopics, type TalkSummary } from '@lib/talk';
import type { Locale } from '@lib/i18n';

let talks: Promise<CollectionEntry<'talk'>[]> | undefined;
const load = () => getCollection('talk');
export const getTalkPages = () =>
    import.meta.env.PROD ? (talks ??= load()) : load();

/**
 * 対応付けを検証する。孤立トーク・重複があればビルドを落とす。
 * check:content でも同じ検査をするが、こちらは Zod 通過後の実データで見る。
 */
export async function validateTalkPages(): Promise<void> {
    // 下書き記事へのトークも孤立扱いにしないため、記事は draft 含め全件見る
    const [allTalks, articles] = await Promise.all([
        getTalkPages(),
        getCollection('wiki'),
    ]);
    const stableIds = new Set(
        articles.flatMap((page) => page.data.stableId ? [page.data.stableId] : []),
    );
    const problems = findTalkProblems(allTalks, stableIds);
    if (problems.length > 0) {
        throw new Error(problems.join('\n'));
    }
}

/**
 * 記事・ロケールに対応する公開トークエントリを返す。
 * @param stableId 記事の stableId
 * @param locale 表示ロケール
 */
export async function getTalkForArticle(
    stableId: string,
    locale: Locale,
): Promise<CollectionEntry<'talk'> | undefined> {
    return findTalkForArticle(await getTalkPages(), stableId, locale);
}

/**
 * 記事ページの議論リンクに出す集計を返す。トークが無ければ全て0。
 * @param stableId 記事の stableId
 * @param locale 表示ロケール
 */
export async function getTalkSummary(
    stableId: string,
    locale: Locale,
): Promise<TalkSummary> {
    const talk = await getTalkForArticle(stableId, locale);
    return talk
        ? summarizeTopics(talk.data.topics)
        : { topics: 0, unresolved: 0, posts: 0 };
}
