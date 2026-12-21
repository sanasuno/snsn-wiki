/**
 * @lib/talk.ts
 * トークページ（編集議論）の対応付け・集計ロジック。
 *
 * 方針:
 * - トークページは読者コメントとは別物の、編集者同士の恒常的な議論の置き場。
 *   リポジトリ内 Markdown（talk コレクション）で持ち、フォージや配信ホストに
 *   依存しない。投稿経路は記事編集と同じ（CMS / PR レビュー）。
 * - 記事との対応付けは frontmatter の stableId（不変UUID）で行い、slug や
 *   ファイルパスには依存しない。記事をリネームしても議論は付いて回る。
 * - 議論はロケールごとに分ける（コメントの term と同じ考え方）。トーク
 *   ファイルのロケールは配置ディレクトリ（src/content/talk/<locale>/…）で決まる。
 *
 * テストから直接読めるよう、astro:content には依存しない純粋関数だけを置く。
 * コレクション読み込みは @lib/talk-collection が担う。
 */

/** 投稿1件（talk コレクションの topics[].posts[] の部分型） */
export type TalkPost = {
    author: string;
    date: Date;
    body: string;
};

/** 話題1件 */
export type TalkTopic = {
    title: string;
    resolved: boolean;
    posts: TalkPost[];
};

/** トークエントリの最小形（コレクションエントリの部分型） */
export type TalkEntryLike = {
    /** コレクションID。先頭セグメントがロケール（例: ja/development/about） */
    id: string;
    data: {
        articleStableId: string;
        draft: boolean;
        topics: TalkTopic[];
    };
};

/** 話題・投稿の集計 */
export type TalkSummary = {
    topics: number;
    unresolved: number;
    posts: number;
};

/**
 * トークエントリIDからロケールを取り出す。
 * @param talkId トークエントリID
 * @returns ロケール文字列（先頭セグメント）
 */
export function getTalkLocale(talkId: string): string {
    return talkId.split('/')[0] ?? '';
}

/**
 * 話題リストを集計する。
 * @param topics 話題リスト
 * @returns 話題数・未解決数・投稿数
 */
export function summarizeTopics(topics: readonly TalkTopic[]): TalkSummary {
    return {
        topics: topics.length,
        unresolved: topics.filter((topic) => !topic.resolved).length,
        posts: topics.reduce((sum, topic) => sum + topic.posts.length, 0),
    };
}

/**
 * 記事（stableId）とロケールに対応する公開トークエントリを探す。
 * draft は「まだ無い」扱いにし、空状態（作成案内）を表示させる。
 * @param talks トークエントリ全体
 * @param stableId 記事の stableId
 * @param locale 表示ロケール
 * @returns 対応するトークエントリ、無ければ undefined
 * @throws 同一ロケール・同一記事に複数の公開トークがある場合
 */
export function findTalkForArticle<T extends TalkEntryLike>(
    talks: readonly T[],
    stableId: string,
    locale: string,
): T | undefined {
    const matches = talks.filter((talk) =>
        !talk.data.draft
        && talk.data.articleStableId === stableId
        && getTalkLocale(talk.id) === locale);
    if (matches.length > 1) {
        throw new Error(
            `[talk] Multiple talk pages for article ${stableId} (${locale}): `
            + matches.map((talk) => talk.id).join(', '),
        );
    }
    return matches[0];
}

/**
 * トーク全体の対応付けを検証し、問題を列挙する。
 * - 対象記事が存在しない articleStableId（孤立トーク）
 * - 同一ロケール・同一記事への重複（draft 含む。公開時に衝突するため）
 * @param talks トークエントリ全体
 * @param articleStableIds 記事側に存在する stableId の集合（全ロケール）
 * @returns 問題メッセージの配列（無ければ空）
 */
export function findTalkProblems(
    talks: readonly TalkEntryLike[],
    articleStableIds: ReadonlySet<string>,
): string[] {
    const problems: string[] = [];
    const owners = new Map<string, string[]>();
    for (const talk of talks) {
        const { articleStableId } = talk.data;
        if (!articleStableIds.has(articleStableId)) {
            problems.push(
                `[talk] ${talk.id}: articleStableId ${articleStableId} に対応する記事がありません`,
            );
        }
        const key = `${getTalkLocale(talk.id)}:${articleStableId}`;
        owners.set(key, [...(owners.get(key) ?? []), talk.id]);
    }
    for (const [key, ids] of owners) {
        if (ids.length > 1) {
            problems.push(`[talk] 同一ロケール・同一記事のトークが重複しています (${key}): ${ids.join(', ')}`);
        }
    }
    return problems;
}

/**
 * 投稿を日付昇順に並べ替える（同日は記述順を保つ）。
 * @param posts 投稿リスト
 * @returns 並べ替えた新しい配列
 */
export function sortPosts(posts: readonly TalkPost[]): TalkPost[] {
    return posts
        .map((post, index) => ({ post, index }))
        .sort((a, b) =>
            a.post.date.getTime() - b.post.date.getTime() || a.index - b.index)
        .map(({ post }) => post);
}
