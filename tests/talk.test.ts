import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
    findTalkForArticle,
    findTalkProblems,
    getTalkLocale,
    sortPosts,
    summarizeTopics,
    type TalkEntryLike,
    type TalkTopic,
} from '@lib/talk';
import { getTalkUrl } from '@lib/path';
import { renderTalkPost } from '@lib/talk-render';
import {
    findTalkFileProblems,
    findViolations,
    parseArticleStableId,
} from '../scripts/check-content.mjs';

const ID_A = 'd4ec00e0-8e0f-4fbe-b534-85e1f4b992d2';
const ID_B = '75f3ef32-b424-4a52-9429-2ecc5968a314';

const topic = (resolved: boolean, posts: number): TalkTopic => ({
    title: '話題',
    resolved,
    posts: Array.from({ length: posts }, (_, i) => ({
        author: 'a',
        date: new Date(`2026-12-${10 + i}T00:00:00Z`),
        body: '本文',
    })),
});

const entry = (
    id: string,
    articleStableId: string,
    draft = false,
): TalkEntryLike => ({
    id,
    data: { articleStableId, draft, topics: [] },
});

describe('summarizeTopics', () => {
    it('話題数・未解決数・投稿数を数える', () => {
        assert.deepEqual(
            summarizeTopics([topic(false, 2), topic(true, 3), topic(false, 0)]),
            { topics: 3, unresolved: 2, posts: 5 },
        );
        assert.deepEqual(summarizeTopics([]), { topics: 0, unresolved: 0, posts: 0 });
    });
});

describe('findTalkForArticle', () => {
    const talks = [
        entry('ja/development/about', ID_A),
        entry('en/development/about', ID_A),
        entry('ja/development/ci', ID_B, true),
    ];

    it('stableId とロケールで対応付ける（パスには依存しない）', () => {
        assert.equal(findTalkForArticle(talks, ID_A, 'ja')?.id, 'ja/development/about');
        assert.equal(findTalkForArticle(talks, ID_A, 'en')?.id, 'en/development/about');
        assert.equal(findTalkForArticle(talks, ID_A, 'eo'), undefined);
    });

    it('draft は「まだ無い」扱いになる', () => {
        assert.equal(findTalkForArticle(talks, ID_B, 'ja'), undefined);
    });

    it('同一ロケール・同一記事の重複は例外になる', () => {
        const dup = [...talks, entry('ja/other', ID_A)];
        assert.throws(() => findTalkForArticle(dup, ID_A, 'ja'), /Multiple talk pages/);
    });
});

describe('findTalkProblems', () => {
    it('孤立トークと重複（draft含む）を列挙する', () => {
        const talks = [
            entry('ja/a', ID_A),
            entry('ja/b', ID_A, true),
            entry('en/c', ID_B),
            entry('ja/d', '00000000-0000-4000-8000-000000000000'),
        ];
        const problems = findTalkProblems(talks, new Set([ID_A, ID_B]));
        assert.equal(problems.length, 2);
        assert.match(problems[0], /ja\/d/);
        assert.match(problems[1], /重複/);
    });

    it('ロケール違いの同一記事は重複ではない', () => {
        const talks = [entry('ja/a', ID_A), entry('en/a', ID_A)];
        assert.deepEqual(findTalkProblems(talks, new Set([ID_A])), []);
    });
});

describe('getTalkLocale / sortPosts', () => {
    it('ID先頭セグメントがロケール', () => {
        assert.equal(getTalkLocale('ja/development/about'), 'ja');
    });

    it('投稿は日付昇順、同日は記述順', () => {
        const posts = [
            { author: 'b', date: new Date('2026-12-21T00:00:00Z'), body: '' },
            { author: 'a', date: new Date('2026-12-20T00:00:00Z'), body: '' },
            { author: 'c', date: new Date('2026-12-21T00:00:00Z'), body: '' },
        ];
        assert.deepEqual(sortPosts(posts).map((p) => p.author), ['a', 'b', 'c']);
    });
});

describe('getTalkUrl', () => {
    it('記事スラッグに追随し、セグメントをエンコードする', () => {
        assert.equal(getTalkUrl('ja', 'development/about'), '/ja/talk/development/about/');
        assert.equal(getTalkUrl('ja', ''), '/ja/talk/');
        assert.equal(getTalkUrl('en', 'a b'), '/en/talk/a%20b/');
    });

    it('危険文字を含むスラッグは例外になる', () => {
        assert.throws(() => getTalkUrl('ja', 'a?b'), /Unsafe characters/);
    });
});

describe('renderTalkPost', () => {
    it('Markdown を描画し、生HTMLの危険要素を除去する', () => {
        const html = renderTalkPost(
            '**太字** <script>alert(1)</script> <img src=x onerror=alert(1)>',
            'ja',
        );
        assert.match(html, /<strong>太字<\/strong>/);
        assert.doesNotMatch(html, /<script/);
        assert.doesNotMatch(html, /onerror/);
    });

    it('危険URLのリンクを無効化する', () => {
        const html = renderTalkPost('[x](javascript:alert(1))', 'ja');
        assert.doesNotMatch(html, /javascript:/);
    });
});

describe('check-content のトーク検査', () => {
    it('articleStableId を取り出す', () => {
        assert.equal(
            parseArticleStableId(`---\narticleStableId: ${ID_A}\ntopics: []\n---\n`),
            ID_A,
        );
        assert.equal(parseArticleStableId('---\ntopics: []\n---\n'), undefined);
    });

    it('欠落・孤立・重複を列挙する', () => {
        const problems = findTalkFileProblems(
            [
                { path: 'talk/ja/a.md', locale: 'ja', articleStableId: ID_A },
                { path: 'talk/ja/b.md', locale: 'ja', articleStableId: ID_A },
                { path: 'talk/ja/c.md', locale: 'ja', articleStableId: undefined },
                { path: 'talk/en/d.md', locale: 'en', articleStableId: ID_B },
            ],
            new Set([ID_A]),
        );
        assert.equal(problems.length, 3);
    });

    it('frontmatter 内の投稿本文も危険構文検査にかかる', () => {
        const text = [
            '---',
            `articleStableId: ${ID_A}`,
            'topics:',
            '  - title: t',
            '    posts:',
            '      - author: a',
            '        date: 2026-12-21',
            '        body: |',
            '          <script>alert(1)</script>',
            '---',
            '',
        ].join('\n');
        // 既定（frontmatter 空白化）では見えないが、トーク検査では検出する
        assert.equal(findViolations(text).length, 0);
        assert.equal(findViolations(text, { frontmatter: false }).length, 1);
    });
});
