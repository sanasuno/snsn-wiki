/**
 * @lib/link-check.ts
 * リンク切れ検査の純関数（許可リスト検証・照合・報告整形）
 * 実行入口は scripts/check-links.mjs（CI の check:links）。
 *
 * 許可リストは src/data/link-allowlist.json:
 *   { "allow": [ { "from": "ja/guide/syntax", "to": "ページ名", "note": "例示" } ] }
 * from は記事ID（ロケール込みスラッグ）、to は書かれたリンク先そのもの。
 * 記事を作ってリンクが通るようになったら、許可リストから外すこと
 * （残っていると stale として報告され、検査が失敗する）。
 */

export interface AllowlistEntry {
    from: string;
    to: string;
    note?: string;
}

export interface BrokenLink {
    from: string;
    to: string;
}

export interface LinkCheckResult {
    /** 許可リストにないリンク切れ（検査失敗） */
    broken: BrokenLink[];
    /** 許可リストで許容されたリンク切れ */
    allowed: BrokenLink[];
    /** 対応するリンク切れが無くなった許可リスト項目（検査失敗） */
    stale: AllowlistEntry[];
}

function fail(message: string): never {
    throw new Error(`[link-check] ${message}`);
}

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/**
 * 許可リストJSONを検証して返す関数
 * @param raw JSON.parse 済みの値
 * @returns 許可リスト項目
 * @throws 形が違う・未知キー・重複がある場合
 */
export function parseAllowlist(raw: unknown): AllowlistEntry[] {
    if (!isRecord(raw)) fail('link-allowlist.json must be an object');
    for (const key of Object.keys(raw)) {
        if (key !== 'allow') fail(`unknown key "${key}" (allowed: allow)`);
    }
    if (!Array.isArray(raw.allow)) fail('"allow" must be an array');
    const seen = new Set<string>();
    return raw.allow.map((entry, i) => {
        const where = `allow[${i}]`;
        if (!isRecord(entry)) fail(`${where} must be an object`);
        for (const key of Object.keys(entry)) {
            if (!['from', 'to', 'note'].includes(key)) {
                fail(`${where}: unknown key "${key}" (allowed: from, to, note)`);
            }
        }
        if (typeof entry.from !== 'string' || !entry.from.trim()) {
            fail(`${where}: "from" is required`);
        }
        if (typeof entry.to !== 'string' || !entry.to.trim()) {
            fail(`${where}: "to" is required`);
        }
        if (entry.note !== undefined && typeof entry.note !== 'string') {
            fail(`${where}: "note" must be a string`);
        }
        const key = `${entry.from}\0${entry.to}`;
        if (seen.has(key)) fail(`${where}: duplicate entry (${entry.from} -> ${entry.to})`);
        seen.add(key);
        return {
            from: entry.from,
            to: entry.to,
            ...(entry.note ? { note: entry.note } : {}),
        };
    });
}

/**
 * リンク切れ一覧を許可リストと照合する関数
 * @param missing 存在しない記事へのリンク（重複なし）
 * @param allowlist 許可リスト
 * @returns 照合結果（各一覧は from・to 順に整列）
 */
export function checkLinks(missing: BrokenLink[], allowlist: AllowlistEntry[]): LinkCheckResult {
    const allowedKeys = new Set(allowlist.map((e) => `${e.from}\0${e.to}`));
    const missingKeys = new Set(missing.map((e) => `${e.from}\0${e.to}`));
    const byFromTo = (a: BrokenLink, b: BrokenLink) =>
        a.from === b.from ? (a.to < b.to ? -1 : 1) : a.from < b.from ? -1 : 1;
    return {
        broken: missing.filter((e) => !allowedKeys.has(`${e.from}\0${e.to}`)).sort(byFromTo),
        allowed: missing.filter((e) => allowedKeys.has(`${e.from}\0${e.to}`)).sort(byFromTo),
        stale: allowlist.filter((e) => !missingKeys.has(`${e.from}\0${e.to}`)).sort(byFromTo),
    };
}

/**
 * 検査結果を人が読める報告文にする関数
 * @param result 照合結果
 * @returns 報告文（末尾改行なし）
 */
export function formatLinkCheckReport(result: LinkCheckResult): string {
    const lines: string[] = [];
    if (result.broken.length > 0) {
        lines.push(`リンク切れ ${result.broken.length} 件（許可リスト外）:`);
        for (const link of result.broken) lines.push(`  ${link.from} -> [[${link.to}]]`);
        lines.push('記事を作るか、意図的なら src/data/link-allowlist.json に登録してください。');
    }
    if (result.stale.length > 0) {
        lines.push(`不要になった許可リスト項目 ${result.stale.length} 件:`);
        for (const entry of result.stale) lines.push(`  ${entry.from} -> [[${entry.to}]]`);
        lines.push('リンクが通るようになった項目は src/data/link-allowlist.json から外してください。');
    }
    if (lines.length === 0) {
        lines.push(
            result.allowed.length > 0
                ? `リンク切れはありません（許可リスト登録済み ${result.allowed.length} 件を除く）。`
                : 'リンク切れはありません。'
        );
    }
    return lines.join('\n');
}
