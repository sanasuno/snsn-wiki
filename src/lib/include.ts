/**
 * @lib/include.ts
 * 記事の取り込み（transclusion）対象の解決ライブラリ
 * ※ astro.config.ts から読み込まれる directives 経由でも使うため、エイリアス import 禁止
 *
 * 対象記事のMarkdownをファイルから直接読む。Astroの render(entry) は
 * コンポーネントを返すだけで本文描画は呼び出し側のタイミングになるため、
 * 循環検出を描画コンテキストに頼る方式（AsyncLocalStorage等）は効かない。
 * ここでは解決だけを行い、描画と循環・深さの管理は directives 側が
 * 再帰の連鎖を明示的に引き回して行う。
 */
import * as fs from 'node:fs';
import * as path from 'node:path';
import { parseFrontmatter } from 'astro/markdown';
import { buildCache, resolveSlug } from './slug';
import { defaultLocale } from '../i18n/i18n.config';
import { isLocale } from './locale';
import { buildWikiUrl } from './url';

export interface IncludeTarget {
    /** 記事ID（例: 'ja/development/lib/kbd'） */
    id: string;
    locale: string;
    /** ロケールを除いたスラッグ（例: 'development/lib/kbd'） */
    baseSlug: string;
    title: string;
    /** frontmatterを除いた本文Markdown */
    body: string;
}

/**
 * include対象の記事を解決して本文を読む関数
 * スラッグはウィキリンクと同じ解決（ファイル名・タイトル・alias）を通す。
 * 指定ロケールに無ければデフォルトロケールへフォールバックする。
 * @param slug 記事スラッグ（タイトル・alias可）
 * @param locale 希望ロケール
 * @returns 解決結果。見つからなければ null
 */
export function resolveIncludeTarget(slug: string, locale: string): IncludeTarget | null {
    const { map, slugs } = buildCache();
    const resolved = resolveSlug(slug.trim(), map);
    // folder/index.md 形式はスラッグ上 folder とも folder/index とも書ける。
    // トップ記事は空スラッグ / index のどちらでも指せる。
    const slugCandidates = [...new Set([
        resolved,
        resolved ? `${resolved}/index` : 'index',
        resolved.replace(/\/index$/, ''),
    ])].filter(Boolean);

    const candidates = [...new Set([locale, defaultLocale])].filter(isLocale);
    for (const candidate of candidates) {
      for (const baseSlug of slugCandidates) {
        const id = `${candidate}/${baseSlug}`;
        if (!slugs.has(id)) continue;
        // folder/index.md 形式はスラッグ上 folder になるため、両方の実ファイルを探す
        let raw: string | undefined;
        for (const rel of [`${id}.md`, `${id}/index.md`]) {
            try {
                raw = fs.readFileSync(
                    path.resolve(process.cwd(), 'src/content/wiki', rel),
                    'utf-8'
                );
                break;
            } catch {
                // 次の候補へ
            }
        }
        if (raw === undefined) continue;
        const parsed = parseFrontmatter(raw);
        const meta = (parsed?.frontmatter ?? {}) as Record<string, unknown>;
        return {
            id,
            locale: candidate,
            baseSlug,
            title: typeof meta.title === 'string' ? meta.title : baseSlug,
            body: parsed?.content ?? raw,
        };
      }
    }
    return null;
}

/**
 * 取り込み先記事のURLを作る関数
 * @param target 解決済み対象
 * @param base ベースパス（末尾スラッシュなし）
 * @returns 末尾スラッシュ付きURL
 */
export function includeTargetUrl(target: IncludeTarget, base: string): string {
    return buildWikiUrl(base, target.locale, target.baseSlug);
}
