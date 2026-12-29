import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { markdownToHtml } from 'satteri';
import { remarkWikiLinks } from '@lib/wikilink';

function render(md: string): string {
    const result = markdownToHtml(md, {
        mdastPlugins: [remarkWikiLinks({ base: '', locale: 'ja' })],
        features: { rawHtml: true },
    });
    return (result as { html: string }).html;
}

describe('remarkWikiLinks', () => {
    it('ウィキリンクを変換する', () => {
        assert.match(render('[[利用ガイド]]'), /class="wikilink"/);
    });

    it('リンクの中にネストしたウィキリンクは変換しない', () => {
        const html = render('[*[[利用ガイド]]*](https://example.com)');
        assert.doesNotMatch(html, /class="wikilink"/);
        assert.match(html, /href="https:\/\/example\.com"/);
    });
});

describe('remarkWikiLinks（エスケープ）', () => {
    it('\\[[...]] はリンク化しない', () => {
        const html = render('\\[[利用ガイド]]');
        assert.doesNotMatch(html, /class="wikilink"/);
        assert.match(html, /\[\[利用ガイド\]\]/);
    });

    it('エスケープと通常のウィキリンクが混在しても通常分だけ変換する', () => {
        const html = render('\\[[利用ガイド]] と [[利用ガイド]]');
        assert.equal(html.match(/class="wikilink"/g)?.length, 1);
        assert.match(html, /\[\[利用ガイド\]\] と <a /);
    });

    it('表示ラベル・アンカー付きを変換する', () => {
        const html = render('[[利用ガイド#見出し|表示]]');
        assert.match(html, />表示<\/a>/);
        assert.match(html, /#%E8%A6%8B%E5%87%BA%E3%81%97|#見出し/);
    });

    it('存在しないページは wikilink-missing になる', () => {
        const html = render('[[存在しない記事XYZ]]');
        assert.match(html, /wikilink-missing/);
    });
});

describe('extractWikiLinks', () => {
    it('存在するページだけを集め、エスケープは数えない', async () => {
        const { extractWikiLinks } = await import('@lib/wikilink');
        const { buildCache } = await import('@lib/slug');
        const { map, slugs } = buildCache();
        const found = extractWikiLinks('[[利用ガイド]] と \\[[独自記法]] と [[存在しない記事XYZ]]', slugs, map);
        assert.ok(found.includes('guide'), JSON.stringify(found));
        assert.ok(!found.includes('guide/syntax'), JSON.stringify(found));
    });
});

describe('remarkWikiLinks（表セル内の区切り）', () => {
    it('表セル内の [[a\\|b]] はリンク化する', () => {
        const html = render('| [[利用ガイド\\|表示]] |\n| --- |');
        assert.match(html, /class="wikilink"/);
        assert.match(html, />表示<\/a>/);
    });
});
