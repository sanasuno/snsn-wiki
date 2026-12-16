import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
    extractSnippet,
    highlightMatches,
    isSearchEntry,
    mdToText,
    parseSearchIndex,
    searchIndex,
    splitMatches,
    tokenizeQuery,
    type SearchEntry,
} from '@lib/search';

const entry = (partial: Partial<SearchEntry>): SearchEntry => ({
    slug: 'a',
    locale: 'ja',
    title: '題名',
    excerpt: '本文です',
    tags: [],
    ...partial,
});

describe('tokenizeQuery', () => {
    it('空白（全角含む）で分割し小文字化する', () => {
        assert.deepEqual(tokenizeQuery(' Foo　Bar  baz '), ['foo', 'bar', 'baz']);
        assert.deepEqual(tokenizeQuery('   '), []);
    });
});

describe('searchIndex', () => {
    const index = [
        entry({ slug: 'title-hit', title: '検索の仕組み', excerpt: '関係ない本文' }),
        entry({ slug: 'tag-hit', title: '別の頁', excerpt: '関係ない本文', tags: ['検索'] }),
        entry({ slug: 'body-hit', title: '別の頁2', excerpt: 'ここに検索が出てくる' }),
        entry({ slug: 'no-hit', title: '無関係', excerpt: '何もない' }),
    ];

    it('タイトル > タグ > 本文の順に並ぶ', () => {
        assert.deepEqual(
            searchIndex(index, '検索').map((e) => e.slug),
            ['title-hit', 'tag-hit', 'body-hit'],
        );
    });

    it('複数語は AND 条件になる', () => {
        const idx = [
            entry({ slug: 'both', title: '検索と索引' }),
            entry({ slug: 'one', title: '検索だけ' }),
        ];
        assert.deepEqual(searchIndex(idx, '検索 索引').map((e) => e.slug), ['both']);
    });

    it('大文字小文字と全角半角を区別しない', () => {
        const idx = [entry({ slug: 'x', title: 'Astro 入門' })];
        assert.equal(searchIndex(idx, 'ＡＳＴＲＯ').length, 1);
    });

    it('空クエリと空インデックスは空配列', () => {
        assert.deepEqual(searchIndex(index, ''), []);
        assert.deepEqual(searchIndex([], '検索'), []);
    });

    it('maxResults で件数を制限する', () => {
        assert.equal(searchIndex(index, '検索', 2).length, 2);
    });
});

describe('mdToText', () => {
    it('コードブロックとインラインコードを除去する（誤ヒット防止）', () => {
        const text = mdToText('本文\n```ts\nconst secret = 1;\n```\n`inline` の後');
        assert.ok(!text.includes('secret'));
        assert.ok(!text.includes('inline'));
        assert.ok(text.includes('本文'));
    });

    it('リンクと wikilink は表示ラベルだけ残す', () => {
        assert.equal(mdToText('[[ページ名|表示]] と [ラベル](https://example.com)'), '表示 と ラベル');
    });

    it('見出し・強調記号を除去する', () => {
        assert.equal(mdToText('# 見出し\n**太字**'), '見出し\n太字');
    });
});

describe('splitMatches / highlightMatches / extractSnippet', () => {
    it('複数語の一致部分を分割する', () => {
        assert.deepEqual(splitMatches('検索と索引', '検索 索引'), [
            { text: '検索', match: true },
            { text: 'と', match: false },
            { text: '索引', match: true },
        ]);
    });

    it('HTML をエスケープしてから mark で囲む', () => {
        assert.equal(highlightMatches('<検索>', '検索'), '&lt;<mark>検索</mark>&gt;');
    });

    it('最初に見つかった語の周辺を切り取る', () => {
        const text = `${'あ'.repeat(50)}検索${'い'.repeat(50)}`;
        const snippet = extractSnippet(text, '検索', 10);
        assert.ok(snippet.startsWith('…'));
        assert.ok(snippet.includes('検索'));
        assert.ok(snippet.endsWith('…'));
    });
});

describe('isSearchEntry / parseSearchIndex', () => {
    it('DTO の形を検証する', () => {
        assert.equal(isSearchEntry(entry({ date: '2026-12-16' })), true);
        assert.equal(isSearchEntry({ page: {}, excerpt: 'x' }), false);
        assert.equal(isSearchEntry(null), false);
    });

    it('不正な要素を取り除く', () => {
        assert.equal(parseSearchIndex([entry({}), { bad: true }, 'x']).length, 1);
        assert.deepEqual(parseSearchIndex({ not: 'array' }), []);
    });
});
