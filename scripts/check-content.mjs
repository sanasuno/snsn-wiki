/**
 * scripts/check-content.mjs
 * コンテンツ（src/content/wiki/** と src/content/talk/**）の危険構文を CI で弾く検査。
 *
 * コンテンツは .md（通常Markdown）のみ。MDX はビルド時コード実行になるため
 * 新規追加を禁止し、生HTMLの危険タグ・イベント属性・危険URLもここで落とす。
 * 描画側のサニタイザ（src/lib/sanitize.ts）が第二層として残る。
 *
 * 使い方: node scripts/check-content.mjs [対象ディレクトリ]
 */
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
    findStableIdProblems,
    parseStableId,
    parseStableIdLedger,
} from './stable-id-lib.mjs';

/** 子要素ごと禁止するタグ（sanitize.ts の DROP_TAGS と揃える） */
const DROP_TAGS = [
    'applet', 'area', 'audio', 'base', 'button', 'embed', 'form', 'frame',
    'frameset', 'iframe', 'link', 'map', 'math', 'meta', 'noscript', 'object',
    'option', 'script', 'select', 'source', 'style', 'svg', 'template',
    'textarea', 'title', 'track', 'video',
];

/**
 * フロントマター・コードフェンス・インラインコードを取り除く。
 * コード引用の中の危険構文は実行されないため検査対象外。
 * @param {string} text
 * @param {{ frontmatter?: boolean }} [options] frontmatter: false で
 *   frontmatter も対象に含める（トーク投稿本文は frontmatter 内にあるため）
 * @returns {string} 行数を保ったまま対象部分を空白化した本文
 */
export function stripNonContent(text, { frontmatter = true } = {}) {
    const lines = text.split('\n');
    const out = [];
    let inFrontmatter = frontmatter && lines[0]?.trim() === '---';
    let fence = null;
    for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        if (inFrontmatter) {
            out.push('');
            if (i > 0 && line.trim() === '---') inFrontmatter = false;
            continue;
        }
        const fenceMatch = line.match(/^\s{0,3}(`{3,}|~{3,})/);
        if (fence) {
            out.push('');
            if (fenceMatch && fenceMatch[1][0] === fence[0] && fenceMatch[1].length >= fence.length) {
                fence = null;
            }
            continue;
        }
        if (fenceMatch) {
            fence = fenceMatch[1];
            out.push('');
            continue;
        }
        // インラインコードを空白化（同じ長さのバッククォート列で閉じるもの）
        out.push(line.replace(/(`+)(?:(?!\1).)*\1/g, (m) => ' '.repeat(m.length)));
    }
    return out.join('\n');
}

/**
 * 本文中の危険構文を列挙する。
 * @param {string} text ファイル全文
 * @param {{ frontmatter?: boolean }} [options]
 * @returns {{ line: number, message: string }[]}
 */
export function findViolations(text, options) {
    const body = stripNonContent(text, options);
    const violations = [];
    const check = (pattern, message) => {
        for (const m of body.matchAll(pattern)) {
            const line = body.slice(0, m.index).split('\n').length;
            violations.push({ line, message: `${message}: ${m[0].slice(0, 60)}` });
        }
    };
    check(new RegExp(`<\\s*(${DROP_TAGS.join('|')})\\b`, 'gi'), '禁止タグ');
    check(/<\s*[a-z][^>]*\son[a-z]+\s*=/gi, 'イベント属性');
    check(/<\s*[a-z][^>]*\sstyle\s*=/gi, 'style属性');
    check(/<\s*[a-z][^>]*\s(?:href|src|cite|action|formaction|poster|background|ping)\s*=\s*["']?\s*(?:javascript|vbscript|data\s*:\s*text\/html)/gi, '危険URL');
    check(/\]\(\s*(?:javascript|vbscript|data\s*:\s*text\/html)\s*:/gi, '危険URL（Markdownリンク）');
    check(/<\s*[A-Z][A-Za-z0-9]*(?:\s|>|\/>)/g, 'コンポーネント風タグ（MDX構文）');
    return violations.sort((a, b) => a.line - b.line);
}

/**
 * トークファイルの frontmatter から articleStableId を取り出す。
 * @param {string} text ファイル全文
 * @returns {string | undefined}
 */
export function parseArticleStableId(text) {
    const lines = text.split('\n');
    if (lines[0]?.trim() !== '---') return undefined;
    for (let i = 1; i < lines.length; i++) {
        if (lines[i].trim() === '---') break;
        const m = lines[i].match(/^articleStableId:\s*(.*?)\s*$/);
        if (m) return m[1].replace(/^['"]|['"]$/g, '');
    }
    return undefined;
}

/**
 * トークの対応付け問題（欠落・孤立・同一ロケール内重複）を列挙する。
 * @param {{ path: string, locale: string, articleStableId: string | undefined }[]} entries
 * @param {Set<string>} articleStableIds 記事側に存在する stableId
 * @returns {string[]}
 */
export function findTalkFileProblems(entries, articleStableIds) {
    const problems = [];
    const owners = new Map();
    for (const entry of entries) {
        if (!entry.articleStableId) {
            problems.push(`${entry.path}: articleStableId がありません`);
            continue;
        }
        if (!articleStableIds.has(entry.articleStableId)) {
            problems.push(`${entry.path}: articleStableId ${entry.articleStableId} に対応する記事がありません`);
        }
        const key = `${entry.locale}:${entry.articleStableId}`;
        owners.set(key, [...(owners.get(key) ?? []), entry.path]);
    }
    for (const [key, paths] of owners) {
        if (paths.length > 1) {
            problems.push(`同一ロケール・同一記事のトークが重複しています (${key}): ${paths.join(', ')}`);
        }
    }
    return problems;
}

/**
 * @param {string} dir
 * @returns {string[]} 再帰的に集めたファイルパス
 */
function listFiles(dir) {
    const out = [];
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) out.push(...listFiles(full));
        else out.push(full);
    }
    return out;
}

function main() {
    const root = process.argv[2] ?? path.join(
        path.dirname(fileURLToPath(import.meta.url)), '..', 'src', 'content', 'wiki',
    );
    // コンテンツ欠落を明示的に落とす。無いままビルドすると記事0件の
    // サイトが「成功」として公開されてしまうため（コピー漏れ対策）。
    if (!existsSync(root)) {
        console.error(`check-content: コンテンツディレクトリがありません: ${root}`);
        process.exit(1);
    }
    const files = listFiles(root);
    if (!files.some((f) => f.endsWith('.md'))) {
        console.error(`check-content: 記事（.md）が1件もありません: ${root}`);
        process.exit(1);
    }
    let failed = false;
    const stableIdEntries = [];
    for (const file of files) {
        const rel = path.relative(process.cwd(), file);
        if (file.endsWith('.mdx')) {
            console.error(`${rel}: .mdx は禁止です（.md にしてください）`);
            failed = true;
            continue;
        }
        if (!file.endsWith('.md')) continue;
        if (!statSync(file).isFile()) continue;
        const text = readFileSync(file, 'utf-8');
        for (const v of findViolations(text)) {
            console.error(`${rel}:${v.line}: ${v.message}`);
            failed = true;
        }
        // stableId の静的検査用に集める。ロケールはコンテンツ直下のディレクトリ名
        const locale = path.relative(root, file).split(path.sep)[0] ?? '';
        stableIdEntries.push({ path: rel, locale, ...parseStableId(text) });
    }
    // トークページ（src/content/talk/**）。投稿本文は frontmatter 内に
    // あるため、frontmatter を空白化せず全文を危険構文検査にかける。
    // 対応付け（孤立・重複）もここで弾く。対象ディレクトリ指定時は対象外。
    if (!process.argv[2]) {
        const talkRoot = path.join(
            path.dirname(fileURLToPath(import.meta.url)), '..', 'src', 'content', 'talk',
        );
        if (existsSync(talkRoot)) {
            const talkEntries = [];
            for (const file of listFiles(talkRoot)) {
                const rel = path.relative(process.cwd(), file);
                if (file.endsWith('.mdx')) {
                    console.error(`${rel}: .mdx は禁止です（.md にしてください）`);
                    failed = true;
                    continue;
                }
                if (!file.endsWith('.md')) continue;
                if (!statSync(file).isFile()) continue;
                const text = readFileSync(file, 'utf-8');
                for (const v of findViolations(text, { frontmatter: false })) {
                    console.error(`${rel}:${v.line}: ${v.message}`);
                    failed = true;
                }
                const locale = path.relative(talkRoot, file).split(path.sep)[0] ?? '';
                talkEntries.push({ path: rel, locale, articleStableId: parseArticleStableId(text) });
            }
            const articleStableIds = new Set(
                stableIdEntries.flatMap((e) => e.value ? [e.value] : []),
            );
            for (const problem of findTalkFileProblems(talkEntries, articleStableIds)) {
                console.error(problem);
                failed = true;
            }
        }
    }
    // stableId: 形式・同一ロケール内重複・廃止ID再利用を弾く。
    // 未付与自体はここでは落とさない（コメント有効時は描画側がビルドエラーにする）。
    const ledgerPath = path.join(
        path.dirname(fileURLToPath(import.meta.url)), '..', 'docs', 'stable-id-changes.md',
    );
    const ledger = parseStableIdLedger(
        existsSync(ledgerPath) ? readFileSync(ledgerPath, 'utf-8') : '',
    );
    for (const problem of findStableIdProblems(stableIdEntries, ledger.retired)) {
        console.error(problem);
        failed = true;
    }
    if (failed) process.exit(1);
    console.log('check-content: OK');
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
    main();
}
