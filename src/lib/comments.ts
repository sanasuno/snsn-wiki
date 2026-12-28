/**
 * @lib/comments.ts
 * 任意コメント機能（既定オフ）の設定型と検証・対応付けロジック。
 *
 * 方針:
 * - 公式サポートは「無し (none)」と「giscus」の2状態。custom は各自の責任で
 *   接続する逃げ道であり、本体は中身を保証しない。
 * - 記事とコメントスレッドの対応付けには frontmatter の stableId（不変UUID）を
 *   使う。slug / パス / base path に依存しないため、リネームで分断されない。
 *   なお pageId という名前はパス由来の entry.id を指す既存用語のため使わない。
 * - スレッドはロケールごとに分ける（term = "<stableId>:<locale>"）。
 *
 * astro.config.ts からも読み込まれるため、パスエイリアスは使わない。
 */
import { defaultLocale } from '@/i18n/i18n.config';

/** コメント設定。site.config.ts の comments に書く判別ユニオン型 */
export type CommentsConfig =
    | { provider: 'none' }
    | {
          provider: 'giscus';
          repo: string; // GitHub リポジトリ "owner/name"
          repoId: string; // giscus 設定画面で発行されるリポジトリID
          category: string; // Discussions カテゴリ名
          categoryId: string; // giscus 設定画面で発行されるカテゴリID
          reactionsEnabled?: boolean; // リアクション表示（既定 true）
      }
    | { provider: 'custom' };

/** stableId の形式（UUID）。
 * 生成は assign-stable-ids / Sveltia UUID欄が行い、手書きしない
 */
export const STABLE_ID_PATTERN =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * コメント設定を検証する。
 * 不備があれば例外を投げてビルドを落とす。
 * @param config site.config.ts の comments
 */
export function validateCommentsConfig(config: CommentsConfig): void {
    // config がオブジェクトでない場合、エラーを投げる
    if (!config || typeof config !== 'object') {
        throw new Error('[site.config] comments must be an object like { provider: "none" }');
    }

    // provider ごとの許可キーを定義
    const allowedKeys: Record<string, string[]> = {
        none: ['provider'],
        custom: ['provider'],
        giscus: ['provider', 'repo', 'repoId', 'category', 'categoryId', 'reactionsEnabled'],
    };
    const allowed = allowedKeys[config.provider];
    if (allowed) {
        for (const key of Object.keys(config)) {
            if (!allowed.includes(key)) {
                throw new Error(
                    `[site.config] comments has unknown key "${key}" for provider "${config.provider}"`
                    + ` (allowed: ${allowed.join(', ')})`,
                );
            }
        }
    }
    switch (config.provider) {
        case 'none': // 何も表示しない
        case 'custom': // カスタム実装
            return;
        case 'giscus': {
            if (config.reactionsEnabled !== undefined && typeof config.reactionsEnabled !== 'boolean') {
                throw new Error('[site.config] comments.reactionsEnabled must be a boolean');
            }
            const missing = (['repo', 'repoId', 'category', 'categoryId'] as const)
                .filter((key) => typeof config[key] !== 'string' || config[key].trim() === '');
            if (missing.length > 0) {
                // 必須項目が不足している場合、エラーを投げる
                throw new Error(
                    `[site.config] comments.provider "giscus" requires: ${missing.join(', ')}`
                    + ' (see docs/comments.md)',
                );
            }
            if (!/^[^/\s]+\/[^/\s]+$/.test(config.repo.trim())) {
                // repo は "owner/name" の形式である必要がある
                throw new Error(
                    `[site.config] comments.repo must be "owner/name", got: ${config.repo}`,
                );
            }
            return;
        }
        default:
            throw new Error(
                `[site.config] unknown comments.provider: ${String((config as { provider: unknown }).provider)}`
                + ' (expected "none" | "giscus" | "custom")',
            );
    }
}

/**
 * コメントスレッドの対応付けキー。
 * ロケールごとにスレッドを分ける。
 * @param stableId frontmatter の stableId
 * @param locale ページのロケール
 */
export function commentTerm(stableId: string, locale: string): string {
    return `${stableId}:${locale}`;
}

/**
 * giscus の data-lang。
 * giscus に無い言語（eo 等）は en にフォールバックする。
 * @param locale ページのロケール
 */
export function giscusLang(locale: string): string {
    return locale === defaultLocale || locale === 'en' ? locale : 'en';
}

/**
 * 描画に必要な解決済みコメント情報
 * 
 * - kind: 'none' - コメント機能が無効化されている場合
 * - kind: 'custom' - カスタムコメント機能を使用している場合
 * - kind: 'giscus' - giscusコメント機能を使用している場合
 */
export type ResolvedComments =
    | { kind: 'none' }
    | { kind: 'custom'; stableId: string; term: string }
    | {
          kind: 'giscus';
          stableId: string;
          term: string;
          lang: string;
          repo: string;
          repoId: string;
          category: string;
          categoryId: string;
          reactionsEnabled: boolean;
      };

/**
 * ページ単位でコメント描画情報を解決する。
 * コメント有効なのに stableId が無い／形式不正なら例外を投げてビルドを落とす
 * （対応付けの無いコメント欄を黙って出さないため）。
 * @param config site.config.ts の comments
 * @param stableId frontmatter の stableId（未付与なら undefined）
 * @param locale ページのロケール
 * @param pageLabel エラーメッセージ用のページ識別子（パス等）
 */
export function resolveComments(
    config: CommentsConfig,
    stableId: string | undefined,
    locale: string,
    pageLabel = '(unknown page)',
): ResolvedComments {
    validateCommentsConfig(config);
    if (config.provider === 'none') return { kind: 'none' };
    if (!stableId || !STABLE_ID_PATTERN.test(stableId)) {
        throw new Error(
            `[comments] ${pageLabel}: comments are enabled but frontmatter stableId is missing or not a UUID.`
            + ' Run "npm run assign-stable-ids" (see docs/comments.md).',
        );
    }
    const term = commentTerm(stableId, locale);
    if (config.provider === 'custom') {
        return { kind: 'custom', stableId, term };
    }
    return {
        kind: 'giscus',
        stableId,
        term,
        lang: giscusLang(locale),
        repo: config.repo.trim(),
        repoId: config.repoId.trim(),
        category: config.category.trim(),
        categoryId: config.categoryId.trim(),
        reactionsEnabled: config.reactionsEnabled ?? true,
    };
}
