/**
 * @lib/keyword-color.ts
 * キーワード色付けライブラリ
 * ※ astro.config.ts から読み込まれる directives 経由でも使うため、エイリアス import 禁止
 *
 * テーブルは src/data/keyword-colors.json から読み込む:
 *   {
 *     "colors":  { "fire": "kw-fire", ... },   // キーワード → 色クラス名
 *     "aliases": { "炎": "fire", ... }          // 別名 → キーワード
 *   }
 * 色クラス自体は @styles/keyword-color.css に定義する（ダークモード調整のため）。
 */
import { loadDataJson } from './data';

export interface KeywordColorTable {
    colors: Record<string, string>;
    aliases: Record<string, string>;
}

const DATA_NAME = 'keyword-colors';

function normalize(value: string): string {
    return value.normalize('NFKC').toLowerCase().trim();
}

function isStringRecord(value: unknown): value is Record<string, string> {
    return (
        typeof value === 'object' &&
        value !== null &&
        !Array.isArray(value) &&
        Object.values(value).every((v) => typeof v === 'string')
    );
}

/**
 * テーブルを読み込んで検証する関数
 * @returns 検証済みテーブル（キーは正規化済み）
 * @throws ファイルが無い・形が違う・aliasの指す先が無い場合
 */
export function loadKeywordColors(): KeywordColorTable {
    const raw = loadDataJson<unknown>(DATA_NAME);
    if (raw === null) {
        throw new Error(
            `[keyword-color] src/data/${DATA_NAME}.json not found; create it with { "colors": {...}, "aliases": {...} }`
        );
    }
    const table = raw as Partial<KeywordColorTable>;
    if (!isStringRecord(table.colors) || !isStringRecord(table.aliases ?? {})) {
        throw new Error(
            `[keyword-color] src/data/${DATA_NAME}.json must be { "colors": {keyword: className}, "aliases": {alias: keyword} }`
        );
    }
    const colors: Record<string, string> = {};
    for (const [key, value] of Object.entries(table.colors)) {
        colors[normalize(key)] = value;
    }
    const aliases: Record<string, string> = {};
    for (const [key, value] of Object.entries(table.aliases ?? {})) {
        const target = normalize(value);
        if (!(target in colors)) {
            throw new Error(
                `[keyword-color] alias "${key}" points to unknown keyword "${value}" in src/data/${DATA_NAME}.json`
            );
        }
        aliases[normalize(key)] = target;
    }
    return { colors, aliases };
}

/**
 * キーワードに対応する色クラス名を返す関数
 * @param input キーワードまたは別名（大小文字・全角半角は吸収する）
 * @param table テーブル（省略時はファイルから読む）
 * @returns 色クラス名。該当がなければ null
 */
export function getKeywordColor(
    input: string,
    table: KeywordColorTable = loadKeywordColors()
): string | null {
    const key = normalize(input);
    const element = table.aliases[key] ?? key;
    return table.colors[element] ?? null;
}

/**
 * テキスト全体からキーワードを検索し、対応する色クラス名を返す関数
 * 最長一致を優先し、同じ長さなら出現位置が早いものを選ぶ。
 * @param text 検索対象テキスト
 * @param table テーブル（省略時はファイルから読む）
 * @returns 色クラス名。該当がなければ null
 */
export function searchTextForKeyword(
    text: string,
    table: KeywordColorTable = loadKeywordColors()
): string | null {
    const normalized = normalize(text);
    const state: { best: { index: number; length: number; className: string } | null } = {
        best: null,
    };
    const consider = (key: string, className: string) => {
        if (!key) return;
        const index = normalized.indexOf(key);
        if (index === -1) return;
        if (
            !state.best ||
            key.length > state.best.length ||
            (key.length === state.best.length && index < state.best.index)
        ) {
            state.best = { index, length: key.length, className };
        }
    };
    for (const [key, className] of Object.entries(table.colors)) {
        consider(key, className);
    }
    for (const [alias, element] of Object.entries(table.aliases)) {
        consider(alias, table.colors[element]);
    }
    return state.best?.className ?? null;
}

/** 直接カラー指定（#rgb / #rrggbb / #rrggbbaa）かどうかを判定する関数 */
export function isHexColor(value: string): boolean {
    return /^#(?:[0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(value.trim());
}
