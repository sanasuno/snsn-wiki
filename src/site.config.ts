/**
 * ./src/site.config.ts
 * サイト全体の配信設定ファイル
 * デプロイ先のオリジンやパスを設定する
 */
import type { CommentsConfig } from './lib/comments';

export const siteConfig = {
    url: 'https://example.com', // 本番サイトのオリジンに変更してください。
    basePath: '/', // 配信パス（サブディレクトリ配信する場合に記述します。不要なら '/' のままです）
    startYear: 2026, // サイト開始年、フッターの表示に利用します。

    talkPage: false, // トークページの表示有無

    // 任意コメント機能。既定は無効（コメント欄も外部scriptも一切出ません）。
    // GitHub を使う場合は giscus、それ以外は custom（各自用意）か無効のままにします。
    // 手順・注意点は docs/comments.md を参照。
    //
    // giscus の例（値は giscus 設定画面で発行されるものに置き換える）:
    // comments: {
    //     provider: 'giscus',
    //     repo: 'owner/name',
    //     repoId: 'R_...',
    //     category: 'Comments',
    //     categoryId: 'DIC_...',
    //     reactionsEnabled: true,
    // },
    //
    // custom の例（src/components/comments/CustomComments.astro に各自の埋め込みを書く）:
    // comments: { provider: 'custom' },
    comments: { provider: 'none' } as CommentsConfig,
} as const;
