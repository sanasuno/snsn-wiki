/**
 * @lib/navbox.ts
 * ナビゲーションボックス（navbox）の解決・検証ライブラリ
 * ※ astro.config.ts から読み込まれる directives 経由でも使うため、エイリアス import 禁止
 *
 * データは src/data/navboxes.json から読み込む:
 *   {
 *     "sample": {
 *       "title": "タイトル",
 *       "titleLink": "記事名または https URL",   // 省略可
 *       "icon": "fas fa-book-open",                  // 省略可（FAサブセットに含まれるもの）
 *       "rows": [
 *         { "label": "行ラベル", "links": ["記事名", { "text": "表示", "link": "記事名" }] }
 *       ]
 *     }
 *   }
 * リンクは記事名・スラッグ（ウィキリンクと同じ解決）か https URL。
 */
import { loadDataJson } from './data';
import { buildCache } from './slug';
import { resolveWikiTarget } from './wikilink';
import { buildWikiUrl } from './url';

export interface NavboxLink {
    text: string;
    href: string;
    external: boolean;
    missing: boolean;
}

export interface NavboxRow {
    label: string;
    links: NavboxLink[];
}

export interface Navbox {
    title: string;
    titleHref?: string;
    titleExternal: boolean;
    icon?: string;
    rows: NavboxRow[];
}

const DATA_NAME = 'navboxes';

function fail(message: string): never {
    throw new Error(`[navbox] ${message}`);
}

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function resolveLink(
    target: string,
    text: string,
    base: string,
    locale: string,
    where: string
): NavboxLink {
    if (/^https?:\/\//.test(target)) {
        return { text, href: target, external: true, missing: false };
    }
    if (/^[a-z][a-z0-9+.-]*:/i.test(target)) {
        fail(`${where}: unsupported link scheme: "${target}"`);
    }
    const { map, slugs } = buildCache();
    const resolved = resolveWikiTarget(target, map, slugs);
    return {
        text,
        href: buildWikiUrl(base, locale, resolved.slug),
        external: false,
        missing: !resolved.exists,
    };
}

/**
 * navboxを解決して検証する関数
 * @param id navboxes.json のキー
 * @param base ベースパス
 * @param locale 表示ロケール
 * @returns 解決済みnavbox
 * @throws ファイル・idが無い、形が違う、リンクのスキームが不正な場合
 */
export function resolveNavbox(id: string, base: string, locale: string): Navbox {
    const raw = loadDataJson<unknown>(DATA_NAME);
    if (raw === null) {
        fail(`src/data/${DATA_NAME}.json not found`);
    }
    if (!isRecord(raw)) {
        fail(`src/data/${DATA_NAME}.json must be an object keyed by navbox id`);
    }
    const entry = raw[id];
    if (entry === undefined) {
        fail(`unknown navbox id: "${id}" (see src/data/${DATA_NAME}.json)`);
    }
    if (!isRecord(entry)) {
        fail(`navbox "${id}" must be an object`);
    }
    for (const key of Object.keys(entry)) {
        if (!['title', 'titleLink', 'icon', 'rows'].includes(key)) {
            fail(`navbox "${id}": unknown key "${key}" (allowed: title, titleLink, icon, rows)`);
        }
    }
    if (typeof entry.title !== 'string' || !entry.title.trim()) {
        fail(`navbox "${id}": title is required`);
    }
    if (!Array.isArray(entry.rows) || entry.rows.length === 0) {
        fail(`navbox "${id}": rows must be a non-empty array`);
    }

    const rows: NavboxRow[] = entry.rows.map((row, rowIndex) => {
        const where = `navbox "${id}" row ${rowIndex + 1}`;
        if (!isRecord(row)) fail(`${where} must be an object`);
        for (const key of Object.keys(row)) {
            if (key !== 'label' && key !== 'links') {
                fail(`${where}: unknown key "${key}" (allowed: label, links)`);
            }
        }
        if (typeof row.label !== 'string' || !row.label.trim()) {
            fail(`${where}: label is required`);
        }
        if (!Array.isArray(row.links) || row.links.length === 0) {
            fail(`${where}: links must be a non-empty array`);
        }
        const links = row.links.map((link, linkIndex) => {
            const linkWhere = `${where} link ${linkIndex + 1}`;
            if (typeof link === 'string') {
                if (!link.trim()) fail(`${linkWhere} must not be empty`);
                return resolveLink(link.trim(), link.trim(), base, locale, linkWhere);
            }
            if (isRecord(link)) {
                for (const key of Object.keys(link)) {
                    if (key !== 'text' && key !== 'link') {
                        fail(`${linkWhere}: unknown key "${key}" (allowed: text, link)`);
                    }
                }
                if (typeof link.text !== 'string' || !link.text.trim()) {
                    fail(`${linkWhere}: text is required`);
                }
                if (typeof link.link !== 'string' || !link.link.trim()) {
                    fail(`${linkWhere}: link is required`);
                }
                return resolveLink(link.link.trim(), link.text.trim(), base, locale, linkWhere);
            }
            return fail(`${linkWhere} must be a string or { text, link }`);
        });
        return { label: row.label, links };
    });

    let titleHref: string | undefined;
    let titleExternal = false;
    if (entry.titleLink !== undefined) {
        if (typeof entry.titleLink !== 'string' || !entry.titleLink.trim()) {
            fail(`navbox "${id}": titleLink must be a non-empty string`);
        }
        const resolved = resolveLink(
            entry.titleLink.trim(),
            entry.title,
            base,
            locale,
            `navbox "${id}" titleLink`
        );
        titleHref = resolved.href;
        titleExternal = resolved.external;
    }
    if (entry.icon !== undefined && typeof entry.icon !== 'string') {
        fail(`navbox "${id}": icon must be a string`);
    }

    return {
        title: entry.title,
        titleHref,
        titleExternal,
        icon: entry.icon as string | undefined,
        rows,
    };
}
