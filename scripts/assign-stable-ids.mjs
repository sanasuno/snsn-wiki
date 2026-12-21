/**
 * scripts/assign-stable-ids.mjs
 * stableId が無いコンテンツファイルにだけ UUID を付与する（冪等）。
 * 既存の stableId は絶対に上書きしない。
 *
 * 使い方:
 *   node scripts/assign-stable-ids.mjs           # 付与する
 *   node scripts/assign-stable-ids.mjs --check   # 付与せず、未付与を列挙して失敗する
 */
import { randomUUID } from 'node:crypto';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { insertStableId, parseStableId } from './stable-id-lib.mjs';

const root = path.join(
    path.dirname(fileURLToPath(import.meta.url)), '..', 'src', 'content', 'wiki',
);
const checkOnly = process.argv.includes('--check');

function listMarkdown(dir) {
    const out = [];
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) out.push(...listMarkdown(full));
        else if (entry.name.endsWith('.md')) out.push(full);
    }
    return out;
}

let assigned = 0;
let missing = 0;
for (const file of listMarkdown(root)) {
    const text = readFileSync(file, 'utf-8');
    if (parseStableId(text).present) continue;
    const rel = path.relative(process.cwd(), file);
    if (checkOnly) {
        console.error(`${rel}: stableId がありません`);
        missing++;
        continue;
    }
    const updated = insertStableId(text, randomUUID());
    if (updated === null) {
        console.error(`${rel}: frontmatter が無く stableId を付与できません`);
        missing++;
        continue;
    }
    writeFileSync(file, updated);
    console.log(`${rel}: stableId を付与しました`);
    assigned++;
}

if (checkOnly) {
    if (missing > 0) process.exit(1);
    console.log('assign-stable-ids --check: OK（全ファイルに stableId あり）');
} else {
    console.log(`assign-stable-ids: ${assigned} 件に付与しました`);
    if (missing > 0) process.exit(1);
}
