import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { after, before, describe, it } from 'node:test';
import { resolveSlug, scanWikiFiles } from '@lib/slug';

let root: string;
let slugs: Set<string>;
let map: Record<string, string>;
let warnings: string[];

function write(rel: string, frontmatter: string) {
    const file = path.join(root, 'ja', rel);
    mkdirSync(path.dirname(file), { recursive: true });
    writeFileSync(file, `---\n${frontmatter}\n---\n本文\n`);
}

before(() => {
    root = mkdtempSync(path.join(tmpdir(), 'snsn-slug-'));
    write('guide/index.md', 'title: 利用ガイド\naliases: [ガイド]');
    write('guide/writing.md', 'title: 記事の書き方');
    write('development/lib/search.md', 'title: 検索ライブラリ');
    write('development/pages/search.md', 'title: 検索ページ');
    write('a/topic.md', 'title: 深いトピック');
    write('topic.md', 'title: 浅いトピック');
    write('draft-page.md', 'title: 下書き\ndraft: true');

    slugs = new Set();
    map = {};
    warnings = [];
    const originalWarn = console.warn;
    console.warn = (...args: unknown[]) => warnings.push(args.join(' '));
    try {
        scanWikiFiles(path.join(root, 'ja'), slugs, 'ja', map);
    } finally {
        console.warn = originalWarn;
    }
});

after(() => {
    rmSync(root, { recursive: true, force: true });
});

describe('scanWikiFiles', () => {
    it('ファイル名・タイトル・alias を登録する', () => {
        assert.equal(map['writing'], 'guide/writing');
        assert.equal(map['記事の書き方'], 'guide/writing');
        assert.equal(map['ガイド'], 'guide');
        assert.ok(slugs.has('ja/guide'));
        assert.ok(slugs.has('ja/guide/writing'));
    });

    it('index.md はファイル名キーを持たない', () => {
        assert.equal(map['index'], undefined);
    });

    it('draft は登録しない', () => {
        assert.equal(map['draft-page'], undefined);
        assert.ok(!slugs.has('ja/draft-page'));
    });

    it('同深度の曖昧キーは先に走査した方が残り、警告に解決先が出る', () => {
        assert.equal(map['search'], 'development/lib/search');
        assert.ok(
            warnings.some((w) => w.includes('ambiguous key "search"')
                && w.includes('resolved to "development/lib/search"')),
            warnings.join('\n'),
        );
    });

    it('浅いスラッグが曖昧キーで勝つ', () => {
        assert.equal(map['topic'], 'topic');
        assert.ok(
            warnings.some((w) => w.includes('ambiguous key "topic"')
                && w.includes('resolved to "topic"')),
            warnings.join('\n'),
        );
    });
});

describe('resolveSlug', () => {
    it('登録済みキーはスラッグに解決し、未登録は正規化して返す', () => {
        assert.equal(resolveSlug('ガイド', map), 'guide');
        assert.equal(resolveSlug('Guide/Writing', map), 'guide/writing');
        assert.equal(resolveSlug('存在しない 記事', map), '存在しない-記事');
    });
});
