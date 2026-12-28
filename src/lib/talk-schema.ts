/**
 * @lib/talk-schema.ts
 * トークコレクションのスキーマ（型の単一ソース）
 * content.config.ts のコレクション定義と @lib/talk の型はここから導出する。
 */
import { z } from 'astro/zod';

export const talkPostSchema = z.strictObject({
    author: z.string().min(1),
    // 空欄（null）を 1970-01-01 にしない。空欄は必須項目欠落として落とす
    date: z.preprocess((v) => v ?? undefined, z.coerce.date()),
    // 投稿本文（Markdown）。描画時に記事本文と同じサニタイザを通す
    body: z.string().min(1),
});

export const talkTopicSchema = z.strictObject({
    title: z.string().min(1),
    // 解決済み話題は折りたたんで表示する（アーカイブ表示）
    resolved: z.boolean().default(false),
    posts: z.array(talkPostSchema).default([]),
});

export const talkDataSchema = z.strictObject({
    // 対象記事の stableId。存在しないID・同一ロケール内の重複は
    // check:content とビルド時検証が落とす
    articleStableId: z.uuid(),
    draft: z.boolean().default(false),
    topics: z.array(talkTopicSchema).default([]),
});

export type TalkPost = z.infer<typeof talkPostSchema>;
export type TalkTopic = z.infer<typeof talkTopicSchema>;
export type TalkData = z.infer<typeof talkDataSchema>;

/** トークエントリの最小形（コレクションエントリの部分型） */
export type TalkEntryLike = {
    /** コレクションID。先頭セグメントがロケール（例: ja/development/about） */
    id: string;
    data: TalkData;
};
