/**
 * scripts/stable-id-lib.mjs
 * frontmatter の stableId（不変ページID）に関する共通ロジック。
 *
 * - 正は frontmatter の stableId のみ。索引は検査時にその場で生成し、コミットしない。
 * - 台帳（docs/stable-id-changes.md）は廃止IDと意図的変更の例外記録だけを持つ。
 * - 形式は src/lib/comments.ts の STABLE_ID_PATTERN と揃えること。
 */

/** stableId の形式（UUID） */
export const STABLE_ID_PATTERN =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * frontmatter から stableId を読む。
 * @param {string} text ファイル全文
 * @returns {{ present: boolean, value: string | undefined, count: number }}
 */
export function parseStableId(text) {
    const lines = text.split('\n');
    if (lines[0]?.trim() !== '---') return { present: false, value: undefined, count: 0 };
    let count = 0;
    let value;
    for (let i = 1; i < lines.length; i++) {
        if (lines[i].trim() === '---') break;
        const m = lines[i].match(/^stableId:\s*(.*?)\s*$/);
        if (m) {
            count++;
            value = m[1].replace(/^['"]|['"]$/g, '');
        }
    }
    return { present: count > 0, value, count };
}

/**
 * frontmatter の末尾（閉じ --- の直前）に stableId を挿入する。
 * 既に stableId がある場合・frontmatter が無い場合は null を返し、書き換えない。
 * @param {string} text ファイル全文
 * @param {string} uuid 付与するUUID
 * @returns {string | null} 挿入後の全文、または null
 */
export function insertStableId(text, uuid) {
    if (parseStableId(text).present) return null;
    const lines = text.split('\n');
    if (lines[0]?.trim() !== '---') return null;
    for (let i = 1; i < lines.length; i++) {
        if (lines[i].trim() === '---') {
            lines.splice(i, 0, `stableId: ${uuid}`);
            return lines.join('\n');
        }
    }
    return null;
}

/**
 * 台帳（docs/stable-id-changes.md）を解析する。
 * 機械可読な行の形式:
 *   - retired: <uuid> （理由・日付は自由記述）
 *   - changed: <old-uuid> -> <new-uuid> （理由・日付は自由記述）
 * @param {string} text 台帳の全文（無ければ空文字列）
 * @returns {{ retired: Set<string>, changed: Map<string, string> }}
 *   retired には changed の旧IDも含む（再利用禁止のため）
 */
export function parseStableIdLedger(text) {
    const retired = new Set();
    const changed = new Map();
    for (const line of text.split('\n')) {
        const retiredMatch = line.match(/^\s*-\s*retired:\s*([0-9a-f-]{36})\b/i);
        if (retiredMatch) retired.add(retiredMatch[1].toLowerCase());
        const changedMatch = line.match(
            /^\s*-\s*changed:\s*([0-9a-f-]{36})\s*->\s*([0-9a-f-]{36})\b/i,
        );
        if (changedMatch) {
            changed.set(changedMatch[1].toLowerCase(), changedMatch[2].toLowerCase());
            retired.add(changedMatch[1].toLowerCase());
        }
    }
    return { retired, changed };
}

/**
 * 現在のツリーに対する静的検査（形式・同一ロケール内重複・廃止ID再利用）。
 * ロケール間の同一 stableId は翻訳版の正しい共有として許容する。
 * @param {{ path: string, locale: string, present: boolean, value: string | undefined, count: number }[]} entries
 * @param {Set<string>} retiredIds 廃止ID集合
 * @returns {string[]} 問題の説明（空なら合格）
 */
export function findStableIdProblems(entries, retiredIds) {
    const problems = [];
    const seen = new Map(); // `${locale}\0${id}` -> path
    for (const entry of entries) {
        if (!entry.present) continue;
        if (entry.count > 1) {
            problems.push(`${entry.path}: stableId が複数行あります`);
            continue;
        }
        if (!entry.value || !STABLE_ID_PATTERN.test(entry.value)) {
            problems.push(`${entry.path}: stableId がUUID形式ではありません: ${entry.value ?? '(空)'}`);
            continue;
        }
        const id = entry.value.toLowerCase();
        if (retiredIds.has(id)) {
            problems.push(`${entry.path}: 廃止済み stableId の再利用です: ${id}`);
        }
        const key = `${entry.locale}\0${id}`;
        const previous = seen.get(key);
        if (previous) {
            problems.push(
                `${entry.path}: stableId が同一ロケール内で重複しています (${id})。重複先: ${previous}`,
            );
        } else {
            seen.set(key, entry.path);
        }
    }
    return problems;
}

/**
 * 差分による不変性検査（中核）。
 * - 存続するパスで stableId が変わった／消えた → 問題（台帳の changed で許可された場合を除く）
 * - リネーム（パス変更＋stableId不変）→ 正常
 * - ページ削除 → 警告（その stableId は廃止扱い。台帳への retired 追記を促す）
 * - 新規付与（無かったパスに付いた）→ 正常
 * @param {Map<string, string | undefined>} base パス -> stableId（マージベース）
 * @param {Map<string, string | undefined>} head パス -> stableId（現在）
 * @param {{ retired: Set<string>, changed: Map<string, string> }} ledger
 * @returns {{ problems: string[], warnings: string[] }}
 */
export function checkStableIdImmutability(base, head, ledger) {
    const problems = [];
    const warnings = [];
    const headIds = new Set(
        [...head.values()].filter(Boolean).map((id) => id.toLowerCase()),
    );
    for (const [path, baseId] of base) {
        if (!baseId) continue;
        const normalizedBaseId = baseId.toLowerCase();
        if (head.has(path)) {
            const headId = head.get(path)?.toLowerCase();
            if (headId === normalizedBaseId) continue;
            if (headId && ledger.changed.get(normalizedBaseId) === headId) continue;
            problems.push(
                headId
                    ? `${path}: stableId が変更されています (${normalizedBaseId} -> ${headId})。`
                        + '意図的な変更なら docs/stable-id-changes.md に changed 行を追記してください'
                    : `${path}: stableId が削除されています (${normalizedBaseId})。`
                        + '一度付いた stableId は削除できません',
            );
        } else if (!headIds.has(normalizedBaseId)) {
            // 削除され、移動先にも現れていない。旧スレッドが孤立するため警告する。
            warnings.push(
                `${path}: ページが削除され stableId ${normalizedBaseId} が消えています。`
                    + 'docs/stable-id-changes.md に retired 行を追記して再利用を防いでください',
            );
        }
        // パスが消えても同じ stableId が別パスにあればリネームとして正常
    }
    return { problems, warnings };
}
