/**
 * @lib/datatable.ts
 * データテーブル（datatable）の解決・検証・描画ライブラリ
 * ※ astro.config.ts から読み込まれる directives 経由でも使うため、エイリアス import 禁止
 *
 * データは src/data/<src>.json（行の配列）と
 * src/data/<src>-table.json（列・フィルタ・変換の設定）から読み込む。
 * 見た目は @styles/datatable.css、ソート・フィルタ操作は @scripts/datatable が担当する。
 * JS無効時は既定ソート済みの表がそのまま読める。
 */
import { loadDataJson } from './data';
import { buildCache } from './slug';
import { resolveWikiTarget } from './wikilink';
import { buildWikiUrl, normalizeBase } from './url';

export interface ColumnDef {
    key: string;
    label: string;
    align?: 'left' | 'center' | 'right';
    sortable?: boolean;
}

export interface FilterDef {
    key: string;
    label: string;
    split?: string;
}

export type TransformDef =
    | { type: 'stars'; max?: number }
    | { type: 'badge'; colors?: Record<string, { bg: string; color: string }> }
    | { type: 'tags'; split?: string }
    | { type: 'link'; hrefField?: string; basePath?: string };

export interface TableConfig {
    columns: ColumnDef[];
    filters?: FilterDef[];
    defaultSort?: string;
    defaultAsc?: boolean;
    transform?: Record<string, TransformDef>;
}

export interface DatatableFilter extends FilterDef {
    options: string[];
}

export interface Datatable {
    columns: ColumnDef[];
    filters: DatatableFilter[];
    rows: Record<string, unknown>[];
    defaultSort: string;
    defaultAsc: boolean;
    transform: Record<string, TransformDef>;
}

const SRC_RE = /^[A-Za-z0-9_][A-Za-z0-9/_-]*$/;
const KEY_RE = /^[A-Za-z][A-Za-z0-9_-]*$/;
const HEX_COLOR_RE = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/;
const NUMERIC_RE = /^[+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?$/;

function fail(message: string): never {
    throw new Error(`[datatable] ${message}`);
}

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function assertKnownKeys(
    record: Record<string, unknown>,
    allowed: string[],
    where: string
): void {
    for (const key of Object.keys(record)) {
        if (!allowed.includes(key)) {
            fail(`${where}: unknown key "${key}" (allowed: ${allowed.join(', ')})`);
        }
    }
}

export function escapeHtml(s: string): string {
    return s.replace(/[&<>"']/g, (c) => {
        return {
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#39;',
        }[c]!;
    });
}

/** セル値を表示・比較用の文字列にする。オブジェクトは設定ミスとして弾く */
function cellString(value: unknown, where: string): string {
    if (value == null) return '';
    if (typeof value === 'string') return value;
    if (typeof value === 'number' || typeof value === 'boolean') return String(value);
    if (Array.isArray(value)) {
        return value.map((v) => cellString(v, where)).join(', ');
    }
    return fail(`${where}: cell value must be a string, number, boolean, null, or array`);
}

/**
 * ソート比較。両方数値なら数値比較、それ以外は数値部分を考慮した文字列比較。
 * 空値は方向によらず末尾に置く（呼び出し側で符号を反転しないこと）。
 */
export function compareCellValues(a: string, b: string, asc: boolean): number {
    const av = a.trim();
    const bv = b.trim();
    if (av === '' && bv === '') return 0;
    if (av === '') return 1;
    if (bv === '') return -1;
    const cmp =
        NUMERIC_RE.test(av) && NUMERIC_RE.test(bv)
            ? Number(av) - Number(bv)
            : av.localeCompare(bv, 'ja', { numeric: true });
    return asc ? cmp : -cmp;
}

function splitValues(value: unknown, split: string | undefined, where: string): string[] {
    if (Array.isArray(value)) {
        return value.map((v) => cellString(v, where).trim()).filter(Boolean);
    }
    const s = cellString(value, where);
    if (!s.trim()) return [];
    return split ? s.split(split).map((v) => v.trim()).filter(Boolean) : [s.trim()];
}

/**
 * セルを表示用HTMLとソート・フィルタ用raw文字列に変換する関数
 * display はクラス指定のみ（badgeの検証済み16進色だけstyleに埋める。
 * サニタイザは span の color / background-color を通す）。
 */
export function transformCell(
    key: string,
    row: Record<string, unknown>,
    transform: Record<string, TransformDef>,
    base: string,
    locale: string
): { display: string; raw: string } {
    const val = row[key];
    const t = transform[key];
    const where = `column "${key}"`;

    if (!t) {
        const s = cellString(val, where);
        return { display: escapeHtml(s), raw: s };
    }

    switch (t.type) {
        case 'stars': {
            const max = t.max ?? 5;
            const n = Number(cellString(val, where).trim());
            const value = Number.isFinite(n) ? n : 0;
            const filled = Math.max(0, Math.min(Math.round(value), max));
            return {
                display:
                    `<span class="dt-stars" role="img" aria-label="${filled} / ${max}">` +
                    `<span aria-hidden="true">${'★'.repeat(filled)}${'☆'.repeat(max - filled)}</span></span>`,
                raw: String(value),
            };
        }
        case 'badge': {
            const s = cellString(val, where);
            if (!s) return { display: '', raw: '' };
            const col = t.colors?.[s];
            const style = col
                ? ` style="background-color:${col.bg};color:${col.color}"`
                : '';
            return {
                display: `<span class="dt-badge"${style}>${escapeHtml(s)}</span>`,
                raw: s,
            };
        }
        case 'tags': {
            const tags = splitValues(val, t.split ?? ',', where);
            return {
                display: tags
                    .map((tag) => `<span class="dt-tag">${escapeHtml(tag)}</span>`)
                    .join(' '),
                raw: tags.join(t.split ?? ', '),
            };
        }
        case 'link': {
            const label = cellString(val, where).trim();
            if (!label) return { display: '', raw: '' };
            const hrefField = t.hrefField ?? key;
            const target = cellString(row[hrefField] ?? label, where).trim();
            if (/^https?:\/\//.test(target)) {
                return {
                    display: `<a class="dt-link" href="${escapeHtml(target)}" target="_blank" rel="noopener">${escapeHtml(label)}</a>`,
                    raw: label,
                };
            }
            if (/^[a-z][a-z0-9+.-]*:/i.test(target)) {
                fail(`${where}: unsupported link scheme: "${target}"`);
            }
            if (t.basePath) {
                const slug = cellString(row.slug ?? target, where).trim();
                const href = `${normalizeBase(base)}${t.basePath.replace(/\/$/, '')}/${slug
                    .split('/')
                    .filter(Boolean)
                    .map(encodeURIComponent)
                    .join('/')}/`;
                return {
                    display: `<a class="dt-link" href="${escapeHtml(href)}">${escapeHtml(label)}</a>`,
                    raw: label,
                };
            }
            const { map, slugs } = buildCache();
            const resolved = resolveWikiTarget(target, map, slugs);
            const href = buildWikiUrl(base, locale, resolved.slug);
            const cls = resolved.exists ? 'dt-link wikilink' : 'dt-link wikilink wikilink-missing';
            return {
                display: `<a class="${cls}" href="${escapeHtml(href)}">${escapeHtml(label)}</a>`,
                raw: label,
            };
        }
    }
}

function validateColumns(raw: unknown, where: string): ColumnDef[] {
    if (!Array.isArray(raw) || raw.length === 0) {
        fail(`${where}: columns must be a non-empty array`);
    }
    const seen = new Set<string>();
    return raw.map((col, i) => {
        const at = `${where} column ${i + 1}`;
        if (!isRecord(col)) fail(`${at} must be an object`);
        assertKnownKeys(col, ['key', 'label', 'align', 'sortable'], at);
        if (typeof col.key !== 'string' || !KEY_RE.test(col.key)) {
            fail(`${at}: key must match ${KEY_RE} (got ${JSON.stringify(col.key)})`);
        }
        if (seen.has(col.key)) fail(`${where}: duplicate column key "${col.key}"`);
        seen.add(col.key);
        if (typeof col.label !== 'string' || !col.label.trim()) {
            fail(`${at} ("${col.key}"): label is required`);
        }
        if (col.align !== undefined && !['left', 'center', 'right'].includes(col.align as string)) {
            fail(`${at} ("${col.key}"): align must be left, center, or right`);
        }
        if (col.sortable !== undefined && typeof col.sortable !== 'boolean') {
            fail(`${at} ("${col.key}"): sortable must be a boolean`);
        }
        return col as unknown as ColumnDef;
    });
}

function validateFilters(
    raw: unknown,
    columns: ColumnDef[],
    where: string
): FilterDef[] {
    if (raw === undefined) return [];
    if (!Array.isArray(raw)) fail(`${where}: filters must be an array`);
    const columnKeys = new Set(columns.map((c) => c.key));
    return raw.map((filter, i) => {
        const at = `${where} filter ${i + 1}`;
        if (!isRecord(filter)) fail(`${at} must be an object`);
        assertKnownKeys(filter, ['key', 'label', 'split'], at);
        if (typeof filter.key !== 'string' || !columnKeys.has(filter.key)) {
            fail(`${at}: key must be a column key (got ${JSON.stringify(filter.key)})`);
        }
        if (typeof filter.label !== 'string' || !filter.label.trim()) {
            fail(`${at} ("${filter.key}"): label is required`);
        }
        if (filter.split !== undefined && (typeof filter.split !== 'string' || !filter.split)) {
            fail(`${at} ("${filter.key}"): split must be a non-empty string`);
        }
        return filter as unknown as FilterDef;
    });
}

function validateTransform(
    raw: unknown,
    columns: ColumnDef[],
    where: string
): Record<string, TransformDef> {
    if (raw === undefined) return {};
    if (!isRecord(raw)) fail(`${where}: transform must be an object keyed by column key`);
    const columnKeys = new Set(columns.map((c) => c.key));
    for (const [key, t] of Object.entries(raw)) {
        const at = `${where} transform "${key}"`;
        if (!columnKeys.has(key)) fail(`${at}: not a column key`);
        if (!isRecord(t)) fail(`${at} must be an object`);
        switch (t.type) {
            case 'stars':
                assertKnownKeys(t, ['type', 'max'], at);
                if (
                    t.max !== undefined &&
                    (!Number.isInteger(t.max) || (t.max as number) < 1 || (t.max as number) > 10)
                ) {
                    fail(`${at}: max must be an integer between 1 and 10`);
                }
                break;
            case 'badge': {
                assertKnownKeys(t, ['type', 'colors'], at);
                if (t.colors !== undefined) {
                    if (!isRecord(t.colors)) fail(`${at}: colors must be an object`);
                    for (const [name, col] of Object.entries(t.colors)) {
                        if (!isRecord(col)) fail(`${at} colors "${name}" must be an object`);
                        assertKnownKeys(col, ['bg', 'color'], `${at} colors "${name}"`);
                        for (const prop of ['bg', 'color'] as const) {
                            if (typeof col[prop] !== 'string' || !HEX_COLOR_RE.test(col[prop])) {
                                fail(
                                    `${at} colors "${name}": ${prop} must be a hex color (#rgb, #rrggbb, #rrggbbaa)`
                                );
                            }
                        }
                    }
                }
                break;
            }
            case 'tags':
                assertKnownKeys(t, ['type', 'split'], at);
                if (t.split !== undefined && (typeof t.split !== 'string' || !t.split)) {
                    fail(`${at}: split must be a non-empty string`);
                }
                break;
            case 'link':
                assertKnownKeys(t, ['type', 'hrefField', 'basePath'], at);
                if (
                    t.hrefField !== undefined &&
                    (typeof t.hrefField !== 'string' || !t.hrefField.trim())
                ) {
                    fail(`${at}: hrefField must be a non-empty string`);
                }
                if (t.basePath !== undefined) {
                    if (
                        typeof t.basePath !== 'string' ||
                        !t.basePath.startsWith('/') ||
                        t.basePath.startsWith('//') ||
                        /[\s"'<>]/.test(t.basePath)
                    ) {
                        fail(`${at}: basePath must be a root-relative path like "/wiki"`);
                    }
                }
                break;
            default:
                fail(`${at}: unknown type ${JSON.stringify(t.type)} (allowed: stars, badge, tags, link)`);
        }
    }
    return raw as Record<string, TransformDef>;
}

/**
 * datatableを解決して検証する関数
 * @param src src/data/<src>.json と src/data/<src>-table.json の名前
 * @throws ファイルが無い、形が違う、未知キー・不正値がある場合（ビルドエラー）
 */
export function resolveDatatable(src: string): Datatable {
    if (!SRC_RE.test(src) || src.includes('..')) {
        fail(`src must be a data file name inside src/data: "${src}"`);
    }
    const rawRows = loadDataJson<unknown>(src);
    if (rawRows === null) fail(`src/data/${src}.json not found`);
    if (!Array.isArray(rawRows)) fail(`src/data/${src}.json must be an array of rows`);
    const rows = rawRows.map((row, i) => {
        if (!isRecord(row)) fail(`src/data/${src}.json row ${i + 1} must be an object`);
        return row;
    });

    const configName = `${src}-table`;
    const rawConfig = loadDataJson<unknown>(configName);
    if (rawConfig === null) fail(`src/data/${configName}.json not found`);
    if (!isRecord(rawConfig)) fail(`src/data/${configName}.json must be an object`);
    const where = `src/data/${configName}.json`;
    assertKnownKeys(rawConfig, ['columns', 'filters', 'defaultSort', 'defaultAsc', 'transform'], where);

    const columns = validateColumns(rawConfig.columns, where);
    const filters = validateFilters(rawConfig.filters, columns, where);
    const transform = validateTransform(rawConfig.transform, columns, where);

    const defaultSort =
        rawConfig.defaultSort === undefined ? columns[0].key : rawConfig.defaultSort;
    if (typeof defaultSort !== 'string' || !columns.some((c) => c.key === defaultSort)) {
        fail(`${where}: defaultSort must be a column key (got ${JSON.stringify(defaultSort)})`);
    }
    if (rawConfig.defaultAsc !== undefined && typeof rawConfig.defaultAsc !== 'boolean') {
        fail(`${where}: defaultAsc must be a boolean`);
    }
    const defaultAsc = rawConfig.defaultAsc ?? true;

    // セル値の形を先に検証する（描画時の [object Object] を防ぐ）
    rows.forEach((row, i) => {
        for (const col of columns) {
            cellString(row[col.key], `src/data/${src}.json row ${i + 1} column "${col.key}"`);
        }
    });

    const sortedRows = [...rows].sort((a, b) =>
        compareCellValues(
            cellString(a[defaultSort], defaultSort),
            cellString(b[defaultSort], defaultSort),
            defaultAsc
        )
    );

    const resolvedFilters: DatatableFilter[] = filters.map((filter) => {
        const vals = new Set<string>();
        for (const row of rows) {
            for (const v of splitValues(row[filter.key], filter.split, `filter "${filter.key}"`)) {
                vals.add(v);
            }
        }
        return {
            ...filter,
            options: [...vals].sort((a, b) => a.localeCompare(b, 'ja', { numeric: true })),
        };
    });

    return { columns, filters: resolvedFilters, rows: sortedRows, defaultSort, defaultAsc, transform };
}

/**
 * datatable全体のHTMLを生成する関数（コンポーネントと記事内記法で共通）
 * フィルタ・ソートのボタンはサニタイザが button を落とすため、
 * @scripts/datatable が data 属性から生成する。
 * @param id 省略時はidなし（複数同居しても衝突しない）
 */
export function renderDatatableHtml(
    table: Datatable,
    base: string,
    locale: string,
    id?: string
): string {
    if (id !== undefined && !KEY_RE.test(id)) {
        fail(`id must match ${KEY_RE}: "${id}"`);
    }
    const filtersJson = escapeHtml(
        JSON.stringify(
            table.filters.map((f) => ({
                key: f.key,
                label: f.label,
                split: f.split ?? null,
                options: f.options,
            }))
        )
    );
    const head = table.columns
        .map((col) => {
            const sortable = col.sortable !== false;
            const isCurrent = col.key === table.defaultSort;
            const ariaSort = isCurrent
                ? ` aria-sort="${table.defaultAsc ? 'ascending' : 'descending'}"`
                : '';
            return (
                `<th scope="col" class="dt-th dt-align-${col.align ?? 'left'}"` +
                ` data-key="${escapeHtml(col.key)}" data-sortable="${sortable ? '1' : '0'}"${ariaSort}>` +
                `<span class="dt-th-label">${escapeHtml(col.label)}</span></th>`
            );
        })
        .join('');
    const body = table.rows
        .map((row) => {
            const cells = table.columns.map((col) =>
                transformCell(col.key, row, table.transform, base, locale)
            );
            const dataAttrs = table.columns
                .map((col, i) => ` data-raw-${col.key}="${escapeHtml(cells[i].raw)}"`)
                .join('');
            const tds = cells
                .map(
                    (cell, i) =>
                        `<td class="dt-align-${table.columns[i].align ?? 'left'}">${cell.display}</td>`
                )
                .join('');
            return `<tr${dataAttrs}>${tds}</tr>`;
        })
        .join('');
    return (
        `<div class="datatable"${id ? ` id="${escapeHtml(id)}"` : ''}` +
        ` data-default-sort="${escapeHtml(table.defaultSort)}"` +
        ` data-default-asc="${table.defaultAsc ? '1' : '0'}"` +
        ` data-filters="${filtersJson}">` +
        `<p class="dt-count" aria-live="polite"><span class="dt-count-num">${table.rows.length}</span> items</p>` +
        `<div class="dt-wrap"><table class="dt-table"><thead><tr>${head}</tr></thead>` +
        `<tbody>${body}</tbody></table></div>` +
        `<p class="dt-empty">No data found</p></div>`
    );
}
