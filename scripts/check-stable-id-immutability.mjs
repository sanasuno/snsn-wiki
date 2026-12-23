/**
 * scripts/check-stable-id-immutability.mjs
 * stableId の差分不変性検査。マージベースと現在の作業ツリーを比べ、
 * 存続するページの stableId 変更・削除を落とす（リネームは許容）。
 *
 * 使い方: node scripts/check-stable-id-immutability.mjs <base-ref>
 *   例: node scripts/check-stable-id-immutability.mjs origin/main
 * CI では PR 時にマージベースを渡す（checkout に fetch-depth: 0 が必要）。
 * main への直接pushでは事後検出にしかならないため、不変性を保証したい場合は
 * ブランチ保護でこの検査を必須チェックにして PR 経由マージに寄せること。
 */
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
    checkStableIdImmutability,
    parseStableId,
    parseStableIdLedger,
} from './stable-id-lib.mjs';

const repoRoot = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const contentRel = 'src/content/wiki';
const baseRef = process.argv[2];

if (!baseRef) {
    console.error('使い方: node scripts/check-stable-id-immutability.mjs <base-ref>');
    process.exit(2);
}

function git(args) {
    return execFileSync('git', args, { cwd: repoRoot, encoding: 'utf-8' });
}

/** マージベース側の パス -> stableId */
function baseEntries() {
    let listing;
    try {
        listing = git(['ls-tree', '-r', '-z', '--name-only', baseRef, '--', contentRel]);
    } catch {
        console.error(`base-ref を解決できません: ${baseRef}（履歴を取得できているか確認してください）`);
        process.exit(2);
    }
    const entries = new Map();
    for (const file of listing.split('\0').filter((f) => f.endsWith('.md'))) {
        const text = git(['show', `${baseRef}:${file}`]);
        entries.set(file, parseStableId(text).value);
    }
    return entries;
}

/** 作業ツリー側の パス -> stableId */
function headEntries() {
    const entries = new Map();
    const walk = (dir) => {
        for (const entry of readdirSync(dir, { withFileTypes: true })) {
            const full = path.join(dir, entry.name);
            if (entry.isDirectory()) walk(full);
            else if (entry.name.endsWith('.md')) {
                const rel = path.relative(repoRoot, full).split(path.sep).join('/');
                entries.set(rel, parseStableId(readFileSync(full, 'utf-8')).value);
            }
        }
    };
    walk(path.join(repoRoot, contentRel));
    return entries;
}

const ledgerPath = path.join(repoRoot, 'docs', 'stable-id-changes.md');
const ledger = parseStableIdLedger(
    existsSync(ledgerPath) ? readFileSync(ledgerPath, 'utf-8') : '',
);

const { problems, warnings } = checkStableIdImmutability(
    baseEntries(),
    headEntries(),
    ledger,
);
for (const warning of warnings) console.warn(`警告: ${warning}`);
for (const problem of problems) console.error(problem);
if (problems.length > 0) process.exit(1);
console.log('check-stable-id-immutability: OK');
