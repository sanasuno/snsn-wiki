/**
 * scripts/check-links.mjs
 * 全記事のウィキリンクが存在する記事を指しているか CI で検査する。
 *
 * 解決は描画側と同じ @lib/wikilink（extractAllWikiLinks / resolveWikiTarget）と
 * @lib/slug（buildCache）を使う。コードブロック内・インラインコード内の
 * [[...]] やエスケープ済み \[[...]] は対象外。
 * 意図的な未作成リンク（ドキュメントの例示など）は
 * src/data/link-allowlist.json に登録する。
 *
 * 使い方: npm run check:links
 */
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { buildCache } from '../src/lib/slug.ts';
import { extractAllWikiLinks } from '../src/lib/wikilink.ts';
import {
    parseAllowlist,
    checkLinks,
    formatLinkCheckReport,
} from '../src/lib/link-check.ts';

const allowlistPath = path.resolve(process.cwd(), 'src/data/link-allowlist.json');
let allowlist;
try {
    allowlist = parseAllowlist(JSON.parse(readFileSync(allowlistPath, 'utf-8')));
} catch (error) {
    console.error(`link-allowlist.json の読み込みに失敗しました: ${error.message}`);
    process.exit(1);
}

const { map, slugs, files } = buildCache();
const missing = [];
for (const [id, file] of [...files.entries()].sort()) {
    const raw = readFileSync(file, 'utf-8');
    // frontmatter を除いた本文だけを見る（描画対象と同じ）
    const body = raw.replace(/^---\n[\s\S]*?\n---\n/, '');
    for (const link of extractAllWikiLinks(body, slugs, map)) {
        if (!link.exists) missing.push({ from: id, to: link.target });
    }
}

const result = checkLinks(missing, allowlist);
console.log(formatLinkCheckReport(result));
if (result.broken.length > 0 || result.stale.length > 0) {
    process.exit(1);
}
