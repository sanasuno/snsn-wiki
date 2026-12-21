/**
 * ./src/content.config.ts
 * コレクションローダー
 */

import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const tag = z.string()
    .transform((s) => s.normalize('NFKC').toLowerCase().trim())
    .refine(
        (s) => s.length > 0 && s !== '.' && s !== '..' && !/[\/\\?#%:*"<>|\u0000-\u001f]/.test(s),
        'Tag must be non-empty and must not contain / \\ ? # % : * " < > | control chars, or be "." / ".."'
    );

// 空欄（`date:`）は YAML では null。z.coerce.date() は null を 1970-01-01 にするため先に除く
const optionalDate = z.preprocess((v) => v ?? undefined, z.coerce.date().optional());

const wiki = defineCollection({
    loader: glob({
        base: './src/content/wiki',
        pattern: '**/*.md',
        generateId: ({ entry }) => entry.replace(/\.md$/, '')
    }),
    schema: z.strictObject({
        title: z.string(),
        description: z.string().optional(),
        order: z.number().default(99999999),
        aliases: z.array(z.string()).default([]),
        tags: z.array(tag).default([]).transform((tags) => [...new Set(tags)]),
        date: optionalDate,
        updated: optionalDate,
        draft: z.boolean().default(false),
        showSubpanel: z.boolean().default(true),
        isSubpage: z.boolean().default(false),
        // 不変ページID（UUID）。コメントスレッド等の対応付けに使う。
        // 一度付いたら変更・削除しない（CI の差分検査が落とす）。生成は
        // npm run assign-stable-ids / Sveltia の UUID 欄が行い、手書きしない。
        // コメント無効の間は任意項目だが、付与済みの値は不変として扱う。
        stableId: z.uuid().optional(),
    }),
});

export const collections = { wiki };