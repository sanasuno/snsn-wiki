/**
 * @lib/search/highlight.ts
 * 検索結果のハイライトとスニペット抽出
 */
import { escapeHtml } from '@lib/html';
import { normalizeForSearch, tokenizeQuery, type SearchEntry } from './entry';
import { getNormalizedEntry } from './query';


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

