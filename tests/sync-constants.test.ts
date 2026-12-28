import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { describe, it } from 'node:test';

/**
 * 2箇所に重複している定数の同期検査。
 * - DROP_TAGS: src/lib/sanitize.ts（描画時）と scripts/check-content.mjs（CI検査）
 * - STABLE_ID_PATTERN: src/lib/comments.ts と scripts/stable-id-lib.mjs
 * 片方だけ変えると検査と描画で判定がずれるため、ここで落とす。
 */
const read = (rel: string) => readFileSync(new URL(`../${rel}`, import.meta.url), 'utf8');

function extractDropTags(source: string): string[] {
    const m = source.match(/DROP_TAGS = (?:new Set\(\[|\[)([\s\S]*?)\]/);
    assert.ok(m, 'DROP_TAGS の定義が見つかりません');
    return [...m[1].matchAll(/'([a-z]+)'/g)].map((x) => x[1]).sort();
}

function extractStableIdPattern(source: string): string {
    const m = source.match(/STABLE_ID_PATTERN =\s*(\/[^;]+\/[a-z]*);/);
    assert.ok(m, 'STABLE_ID_PATTERN の定義が見つかりません');
    return m[1];
}

describe('重複定数の同期', () => {
    it('DROP_TAGS が sanitize.ts と check-content.mjs で一致する', () => {
        assert.deepEqual(
            extractDropTags(read('src/lib/sanitize.ts')),
            extractDropTags(read('scripts/check-content.mjs')),
        );
    });

    it('STABLE_ID_PATTERN が comments.ts と stable-id-lib.mjs で一致する', () => {
        assert.equal(
            extractStableIdPattern(read('src/lib/comments.ts')),
            extractStableIdPattern(read('scripts/stable-id-lib.mjs')),
        );
    });
});
