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
