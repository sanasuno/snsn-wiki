/**
 * ./src/content.config.ts
 * コレクションローダー
 */

import { defineCollection } from 'astro:content';
import { glob, type Loader } from 'astro/loaders';
import { z } from 'astro/zod';
import { resolve } from 'node:path';
import { buildCache, resetCache, getDirLatestMtime, getDirFileListKey } from './lib/slug';
import { talkDataSchema } from './lib/talk-schema';

// 他ファイルの中身を描画に取り込む記法
const EMBEDS = /::(?:include|navbox|infobox)|(?<![A-Za-z0-9]):color\[/;

// 本文の描画結果は他ファイル（リンク先の有無・タイトル・alias）にも依存するため、
// リンク索引を digest に混ぜて、索引が変わったら再描画させる
const withLinkIndex = (loader: Loader): Loader => ({
    ...loader,
    load: (context) => {
        resetCache();
        const { slugs, map } = buildCache();
        const key = JSON.stringify([[...slugs], map]);
        return loader.load({
            ...context,
            generateDigest: (data) => {
                const raw = typeof data === 'string' ? data : JSON.stringify(data);
                // 取り込み先の本文や src/data の変更でも再描画させる
                const cache = buildCache();
                const dataDir = resolve(process.cwd(), 'src/data');
                // mtime の粒度で取りこぼさないよう、ファイル一覧も混ぜる
                const deps = EMBEDS.test(raw)
                    ? `${cache.mtime}:${cache.fileListKey}:${getDirLatestMtime(dataDir)}:${getDirFileListKey(dataDir)}`
                    : '';
                return context.generateDigest(raw + key + deps);
            },
        });
    },
});

const tag = z.string()
    .transform((s) => s.normalize('NFKC').toLowerCase().trim())
    .refine(
        (s) => s.length > 0 && s !== '.' && s !== '..' && !/[\/\\?#%:*"<>|\u0000-\u001f]/.test(s),
        'Tag must be non-empty and must not contain / \\ ? # % : * " < > | control chars, or be "." / ".."'
    );

// 空欄（`date:`）は YAML では null。z.coerce.date() は null を 1970-01-01 にするため先に除く
const optionalDate = z.preprocess((v) => v ?? undefined, z.coerce.date().optional());

const wiki = defineCollection({
    loader: withLinkIndex(glob({
        base: './src/content/wiki',
        pattern: '**/*.md',
        generateId: ({ entry }) => entry.replace(/\.md$/, '')
    })),
    schema: z.strictObject({
        // 空タイトル・空白のみのタイトルは一覧・検索・OGPで壊れるため落とす
        title: z.string().trim().min(1, 'title must not be empty'),
        description: z.string().optional(),
        order: z.number().default(99999999),
        aliases: z.array(z.string().trim().min(1, 'alias must not be empty')).default([]),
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

// トークページ（編集議論）。記事とは別コレクションにし、検索・最近の更新・
// サイドバー等の記事向け導線には載せない。対応付けは記事の stableId で行う
// ため、記事ファイルのリネームで議論が切り離されない。ファイル配置は
// src/content/talk/<locale>/<記事と同名>.md を慣例とするが、対応付けの
// 正はパスではなく articleStableId である（ロケールは配置ディレクトリで決まる）。
const talk = defineCollection({
    loader: withLinkIndex(glob({
        base: './src/content/talk',
        pattern: '**/*.md',
        generateId: ({ entry }) => entry.replace(/\.md$/, '')
    })),
    schema: talkDataSchema,
});

export const collections = { wiki, talk };