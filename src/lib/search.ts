/**
 * @lib/search
 * 検索関連のユーティリティ関数（純関数のみ。ビルド時・クライアント共通）
 */
import { isLocale, type Locale } from '@lib/i18n';

/**
 * 検索インデックスの1件（DTO）。
 * CollectionEntry をそのまま出さず、検索と結果表示に必要な項目だけを持つ。
 * body は Markdown を除去した本文プレーンテキスト全文（上限は search-index.ts の BODY_LENGTH）。
 * コードブロックの中身は取り除かず、code に分けて保持して検索対象にする
 * （フェンスや言語名などの Markdown 記号自体ではヒットしない）。
 */
export interface SearchEntry {
    /** ページID */
    id: string;
    /** 記事本文のロケール（表示ロケールと異なる場合はフォールバック） */
    locale: Locale;
    /** サブページかどうか */
    isSubpage: boolean;
    /** 末端カテゴリのパス（サブページは親ページ基準） */
    category?: string;
    /** ページタイトル */
    title: string;
    /** 別名（スラッグや他の表記） */
    aliases?: string[];
    /** 記事本文のプレーンテキスト（Markdown を除去した全文） */
    body: string;
    /** コードブロックの中身（空白を畳んだテキスト）。コードが無ければ省略 */
    code?: string;
    /** タグ */
    tags: string[];
    /** 作成日（YYYY-MM-DD） */
    date?: string;
    /** 更新日（YYYY-MM-DD） */
    updated?: string;
}

/**
 * 値が SearchEntry の形をしているか判定する関数
 * @param value 判定する値
 * @returns SearchEntry であれば true
 */
export function isSearchEntry(value: unknown): value is SearchEntry {
    if (typeof value !== 'object' || value === null) return false;
    const e = value as Record<string, unknown>;
    return (
        typeof e.id === 'string' &&
        typeof e.locale === 'string' && isLocale(e.locale) &&
        typeof e.isSubpage === 'boolean' &&
        typeof e.title === 'string' &&
        (e.category === undefined || typeof e.category === 'string') &&
        (e.aliases === undefined || Array.isArray(e.aliases) && e.aliases.every((alias) => typeof alias === 'string')) &&
        typeof e.body === 'string' &&
        (e.code === undefined || typeof e.code === 'string') &&
        Array.isArray(e.tags) &&
        e.tags.every((tag) => typeof tag === 'string') &&
        (e.date === undefined || typeof e.date === 'string') &&
        (e.updated === undefined || typeof e.updated === 'string')
    );
}

/**
 * 取得した検索インデックス JSON を検証して SearchEntry 配列にする関数
 * @param value JSON.parse 済みの値
 * @returns 妥当なエントリだけの配列（配列でなければ空配列）
 */
export function parseSearchIndex(value: unknown): SearchEntry[] {
    if (!Array.isArray(value)) return [];
    return value.filter(isSearchEntry);
}

/**
 * 検索用に文字列を正規化する関数（NFKC + 小文字化）
 * @param text 正規化する文字列
 * @returns 正規化された文字列
 */
export function normalizeForSearch(text: string): string {
    return text.normalize('NFKC').toLowerCase();
}

/**
 * クエリを検索語に分割する関数（空白区切り、全角空白も可）
 * @param query 検索クエリ
 * @returns 正規化済みの検索語の配列
 */
export function tokenizeQuery(query: string): string[] {
    return normalizeForSearch(query).split(/\s+/).filter(Boolean);
}

interface NormalizedEntry {
    title: string;
    aliases: string[];
    tags: string[];
    body: string;
    code: string;
}

const normalizedCache = new WeakMap<SearchEntry, NormalizedEntry>();

function getNormalizedEntry(entry: SearchEntry): NormalizedEntry {
    let n = normalizedCache.get(entry);
    if (!n) {
        n = {
            title: normalizeForSearch(entry.title),
            aliases: (entry.aliases ?? []).map(normalizeForSearch),
            tags: (entry.tags ?? []).map(normalizeForSearch),
            body: normalizeForSearch(entry.body),
            code: entry.code ? normalizeForSearch(entry.code) : ''
        };
        normalizedCache.set(entry, n);
    }
    return n;
}

/**
 * 検索インデックスからクエリにマッチするエントリを検索する関数
 * 複数語は AND 条件。タイトル一致を最優先し、次にタグ、本文・コードの順で重み付けする。
 * @param index 検索インデックス
 * @param query 検索クエリ
 * @param maxResults 最大件数
 * @param locale 同点時のタイトル比較に使う表示ロケール
 * @returns 検索結果の配列（スコア順、同点はタイトル順）
 */
export function searchIndex(index: SearchEntry[], query: string, maxResults: number = Infinity, locale?: Locale): SearchEntry[] {
    const terms = tokenizeQuery(query);
    if (!index || index.length === 0 || terms.length === 0) return [];
    const scored: { entry: SearchEntry; score: number }[] = [];
    for (const entry of index) {
        const { title, aliases, tags, body, code } = getNormalizedEntry(entry);
        let score = 0;
        let matched = true;
        for (const term of terms) {
            if (title.includes(term) || aliases.some((alias) => alias.includes(term))) score += 3;
            else if (tags.some((tag) => tag.includes(term))) score += 2;
            else if (body.includes(term) || code.includes(term)) score += 1;
            else {
                matched = false;
                break;
            }
        }
        if (matched) scored.push({ entry, score });
    }
    return scored
        .sort((a, b) => b.score - a.score || a.entry.title.localeCompare(b.entry.title, locale))
        .slice(0, maxResults)
        .map(({ entry }) => entry);
}

interface FenceBlock {
    /** 開始フェンス行の先頭位置 */
    start: number;
    /** 終了フェンス行の末尾位置（改行は含めない。閉じていない場合は末尾まで） */
    end: number;
    /** フェンスの中身（開始・終了フェンス行は含めない） */
    content: string;
}

/**
 * マークダウン中のコードフェンスブロックを行単位で探す関数
 * CommonMark に合わせ、終了フェンスは開始フェンスと同じ文字で
 * 開始以上に長ければ閉じ、短いフェンスや別文字のフェンスでは閉じない。
 * バッククォートフェンスの情報文字列にバッククォートを含む行は
 * フェンス開始とみなさない。閉じていないフェンスは末尾までを中身とする。
 * @param md マークダウンテキスト
 * @returns フェンスブロックの配列
 */
function findFenceBlocks(md: string): FenceBlock[] {
    const blocks: FenceBlock[] = [];
    const lines = md.split('\n');
    let offset = 0;
    let open: { char: string; length: number; start: number; contentStart: number } | null = null;
    for (const line of lines) {
        const lineStart = offset;
        offset += line.length + 1;
        const trimmed = line.replace(/\r$/, '');
        if (!open) {
            const m = trimmed.match(/^[ \t]{0,3}(`{3,}|~{3,})(.*)$/);
            if (m && !(m[1][0] === '`' && m[2].includes('`'))) {
                open = { char: m[1][0], length: m[1].length, start: lineStart, contentStart: offset };
            }
        } else {
            const m = trimmed.match(/^[ \t]{0,3}(`{3,}|~{3,})[ \t]*$/);
            if (m && m[1][0] === open.char && m[1].length >= open.length) {
                blocks.push({
                    start: open.start,
                    end: lineStart + line.length,
                    content: md.slice(open.contentStart, lineStart),
                });
                open = null;
            }
        }
    }
    if (open) {
        blocks.push({ start: open.start, end: md.length, content: md.slice(open.contentStart) });
    }
    return blocks;
}

/**
 * マークダウン中のコードブロックの中身を取り出す関数
 * フェンス（``` / ~~~）と言語名は含めず、中身の文字はそのまま残す。
 * 検索インデックス用に空白（改行・字下げ）は1つに畳む。
 * @param md マークダウンテキスト
 * @returns コードブロックの中身を連結したテキスト（無ければ空文字列）
 */
export function extractCodeText(md: string | undefined): string {
    if (!md) {
        return '';
    }
    return findFenceBlocks(md)
        .map((block) => block.content)
        .join('\n')
        .replace(/\s+/g, ' ')
        .trim();
}

/**
 * マークダウンテキストを本文プレーンテキストに変換する関数
 * コードブロックは body からは外すが、extractCodeText() で別途
 * 検索対象に保持する（文字を取り除くわけではない）。
 * インラインコードは中身を残し、画像は alt テキストを残し、HTMLタグは除去し、
 * リンクと wikilink は表示ラベル、自動リンクは URL・メールアドレス自体を残す。
 * @param md マークダウンテキスト
 * @returns テキスト
 */
export function mdToText(md: string | undefined): string {
    if (!md) {
        return '';
    }
    const inlineCode: string[] = [];
    // コードブロックを body から外す（code 側に保持）
    let withoutCode = '';
    let cursor = 0;
    for (const block of findFenceBlocks(md)) {
        withoutCode += md.slice(cursor, block.start);
        cursor = block.end;
    }
    withoutCode += md.slice(cursor);
    return withoutCode
        .replace(/`([^`]+)`/g, (_, code: string) => `\uE000${inlineCode.push(code) - 1}\uE001`) // インラインコードは中身を残す
        .replace(/\[\[([^\]|#]+)#[^\]|]*\|([^\]]+)\]\]/g, '$2') // アンカー付き表示ラベルを残す
        .replace(/\[\[([^\]|#]+)#[^\]|]*\]\]/g, '$1') // アンカー付きページ名を残す
        .replace(/\[\[([^\]|]+)\|([^\]]+)\]\]/g, '$2') // 表示ラベルを残す
        .replace(/\[\[([^\]]+)\]\]/g, '$1') // ページ名を残す
        .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1') // マークダウンの画像埋め込み (![alt](url)) は alt テキストを残す
        .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1') // マークダウンの通常のハイパーリンク ([label](url)) を label ($1) に変換してURLテキストを除去
        .replace(/<((?:https?|ftp):\/\/[^<>\s]+|[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,})>/g, '$1') // 自動リンク (<https://…> / <user@example.com>) は中身を残す
        .replace(/<\/?[A-Za-z][^<>]*>/g, '') // HTMLタグ (<script>や<div>など) を丸ごと除去
        .replace(/^#{1,6}\s+/gm, '') // 行頭の見出し記号 (#) とそれに続く空白を除去
        .replace(/(\*{1,2})([^*_]+)(\1)/g, '$2') // 太字・斜体 (* や **) を除去して中身のテキスト ($2) を残す
        .replace(/(?<![\p{L}\p{N}_])(_{1,2})([^_]+)\1(?![\p{L}\p{N}_])/gu, '$2') // 強調記号 (_ や __) を除去して中身のテキスト ($2) を残す
        .replace(/^[-*_]{3,}\s*$/gm, '') // 3つ以上のハイフン・アスタリスクによる水平線を除去
        .replace(/^[\s]*[-*+]\s+/gm, '') // リスト（箇条書き）の行頭記号 (- または * または +) を除去
        .replace(/^[\s]*\d+\.\s+/gm, '') // 連番リストの行頭番号 (1. など) を除去
        .replace(/\n{3,}/g, '\n\n') // 3つ以上の連続する改行を2つの改行に圧縮して余分な空白行を削除
        .replace(/\uE000(\d+)\uE001/g, (_, i: string) => inlineCode[Number(i)]) // インラインコードを復元
        .trim();
}

/**
 * HTMLエスケープを行う関数
 * @param html HTML文字列
 * @returns エスケープされたHTML文字列
 */
export function escapeHtml(html: string): string {
    return html
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

/**
 * 正規表現のメタ文字をエスケープする関数
 * @param string エスケープする文字列
 * @returns エスケープされた文字列
 */
export function escapeRegex(string: string): string {
    return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * 正規化済み文字列と原文位置の対応表を作る関数
 * 検索の一致判定は NFKC + 小文字化で行うため、ハイライトやスニペットでも
 * 同じ正規化で位置を探し、原文の範囲へ戻す必要がある
 * （例: 本文「ＡＢＣ」を `abc` で、合字「ﬁ」を `fi` で検索した場合）。
 * 正規化は書記素クラスタ単位で行い、結合文字（か + 濁点など）が
 * 1文字に合成される場合にも対応する。
 * @param text 原文
 * @returns 正規化済み文字列と、各位置に対応する原文の開始・終了位置
 */
function normalizeWithMap(text: string): { normalized: string; starts: number[]; ends: number[] } {
    const starts: number[] = [];
    const ends: number[] = [];
    let normalized = '';
    let segments: { segment: string; index: number }[];
    if (typeof Intl.Segmenter === 'function') {
        segments = [...new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(text)];
    } else {
        // Intl.Segmenter が無い環境向けのフォールバック（コードポイント単位）
        segments = [];
        let index = 0;
        for (const segment of text) {
            segments.push({ segment, index });
            index += segment.length;
        }
    }
    for (const { segment, index } of segments) {
        const piece = normalizeForSearch(segment);
        for (let i = 0; i < piece.length; i++) {
            starts.push(index);
            ends.push(index + segment.length);
        }
        normalized += piece;
    }
    return { normalized, starts, ends };
}

/**
 * 正規化した上で検索語の一致範囲（原文の位置）を探す関数
 * @param text 原文
 * @param terms 正規化済みの検索語
 * @returns 一致範囲の配列（開始位置順。重なる範囲は結合する）
 */
function findMatchRanges(text: string, terms: string[]): { start: number; end: number }[] {
    const { normalized, starts, ends } = normalizeWithMap(text);
    const ranges: { start: number; end: number }[] = [];
    for (const term of terms) {
        if (!term) continue;
        let from = 0;
        for (;;) {
            const at = normalized.indexOf(term, from);
            if (at === -1) break;
            ranges.push({ start: starts[at], end: ends[at + term.length - 1] });
            from = at + 1;
        }
    }
    ranges.sort((a, b) => a.start - b.start || a.end - b.end);
    const merged: { start: number; end: number }[] = [];
    for (const range of ranges) {
        const last = merged[merged.length - 1];
        if (last && range.start < last.end) {
            last.end = Math.max(last.end, range.end);
        } else {
            merged.push({ ...range });
        }
    }
    return merged;
}

/**
 * テキストを「一致部分」と「それ以外」に分割する関数
 * DOM 描画側が textContent / <mark> で安全に組み立てるための土台。
 * 一致判定は検索本体と同じ NFKC + 小文字化で行う。
 * @param text テキスト
 * @param query 検索クエリ（複数語可）
 * @returns { text, match } の配列
 */
export function splitMatches(text: string, query: string): { text: string; match: boolean }[] {
    const terms = tokenizeQuery(query);
    if (terms.length === 0 || !text) return [{ text, match: false }];
    const ranges = findMatchRanges(text, terms);
    if (ranges.length === 0) return [{ text, match: false }];
    const parts: { text: string; match: boolean }[] = [];
    let cursor = 0;
    for (const range of ranges) {
        if (range.start > cursor) {
            parts.push({ text: text.slice(cursor, range.start), match: false });
        }
        parts.push({ text: text.slice(range.start, range.end), match: true });
        cursor = range.end;
    }
    if (cursor < text.length) {
        parts.push({ text: text.slice(cursor), match: false });
    }
    return parts;
}

/**
 * 検索結果をハイライトした HTML 文字列にする関数
 * @param text テキスト
 * @param query 検索クエリ（複数語可）
 * @returns ハイライトされたテキスト
 */
export function highlightMatches(text: string, query: string): string {
    return splitMatches(text, query)
        .map((part) => (part.match ? `<mark>${escapeHtml(part.text)}</mark>` : escapeHtml(part.text)))
        .join('');
}

/**
 * 切り取り範囲の端を書記素クラスタの境界へ広げる関数
 * サロゲートペア（絵文字など）や結合文字・ZWJ 連結を途中で切って
 * 孤立サロゲートや壊れた文字を作らないため。
 * @param text 原文
 * @param start 開始位置
 * @param end 終了位置
 * @returns 境界へ広げた [開始位置, 終了位置]
 */
function snapToGraphemeBoundaries(text: string, start: number, end: number): [number, number] {
    if (typeof Intl.Segmenter === 'function') {
        for (const { segment, index } of new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(text)) {
            const segmentEnd = index + segment.length;
            if (index < start && start < segmentEnd) start = index;
            if (index < end && end < segmentEnd) end = segmentEnd;
            if (index >= end) break;
        }
        return [start, end];
    }
    // Intl.Segmenter が無い環境向けのフォールバック（サロゲートペアだけ守る）
    const isHigh = (code: number) => code >= 0xd800 && code <= 0xdbff;
    const isLow = (code: number) => code >= 0xdc00 && code <= 0xdfff;
    if (start > 0 && start < text.length && isLow(text.charCodeAt(start)) && isHigh(text.charCodeAt(start - 1))) start -= 1;
    if (end > 0 && end < text.length && isHigh(text.charCodeAt(end - 1)) && isLow(text.charCodeAt(end))) end += 1;
    return [start, end];
}

/**
 * 検索結果のスニペットを抽出する関数
 * @param text テキスト
 * @param query 検索クエリ（複数語可。最初に見つかった語の周辺を取る）
 * @param contextLength コンテキストの長さ
 * @returns スニペット
 */
export function extractSnippet(text: string, query: string, contextLength: number = 100): string {
    const terms = tokenizeQuery(query);
    const ranges = findMatchRanges(text, terms);
    if (ranges.length === 0) {
        const [, end] = snapToGraphemeBoundaries(text, 0, Math.min(text.length, contextLength * 2));
        return text.slice(0, end);
    }
    const best = ranges[0];
    const [start, end] = snapToGraphemeBoundaries(
        text,
        Math.max(0, best.start - contextLength),
        Math.min(text.length, best.end + contextLength),
    );
    return `${start > 0 ? '…' : ''}${text.slice(start, end)}${end < text.length ? '…' : ''}`;
}

/**
 * 検索結果エントリのスニペットを抽出する関数
 * 本文に一致があれば本文から、コードブロックにしか一致が無ければ
 * コードから周辺を取る（コード一致でも一致箇所が見えるように）。
 * @param entry 検索エントリ
 * @param query 検索クエリ（複数語可）
 * @param contextLength コンテキストの長さ
 * @returns スニペット
 */
export function extractEntrySnippet(entry: SearchEntry, query: string, contextLength: number = 100): string {
    const terms = tokenizeQuery(query);
    const { body, code } = getNormalizedEntry(entry);
    if (!terms.some((term) => body.includes(term)) && entry.code) {
        if (terms.some((term) => code.includes(term))) {
            return extractSnippet(entry.code, query, contextLength);
        }
    }
    return extractSnippet(entry.body, query, contextLength);
}

/**
 * 配列から指定ページの分を切り出す関数
 * @param items 全件
 * @param page ページ番号（1始まり。範囲外は補正する）
 * @param pageSize 1ページの件数
 * @returns 切り出した要素、補正後のページ番号、総ページ数、表示範囲（1始まり）
 */
export function paginate<T>(items: T[], page: number, pageSize: number) {
    const totalPages = Math.max(1, Math.ceil(items.length / pageSize));
    const current = Math.min(Math.max(1, Math.trunc(page) || 1), totalPages);
    const offset = (current - 1) * pageSize;
    const slice = items.slice(offset, offset + pageSize);
    return {
        items: slice,
        page: current,
        totalPages,
        start: slice.length > 0 ? offset + 1 : 0,
        end: offset + slice.length,
    };
}

/**
 * ページ送りに表示する番号を返す関数（先頭・末尾・現在の前後。省略部分は null）
 * @param current 現在のページ
 * @param total 総ページ数
 * @returns ページ番号と省略記号（null）の配列
 */
export function getPageNumbers(current: number, total: number): (number | null)[] {
    const pages = [...new Set([1, current - 1, current, current + 1, total])]
        .filter((p) => p >= 1 && p <= total)
        .sort((a, b) => a - b);
    const result: (number | null)[] = [];
    let prev = 0;
    for (const p of pages) {
        if (p - prev === 2) result.push(p - 1); // 1ページだけの隙間は省略しない
        else if (p - prev > 2) result.push(null);
        result.push(p);
        prev = p;
    }
    return result;
}