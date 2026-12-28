import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { markdownToHtml } from 'satteri';
import { isSafeUrl, sanitizeProperties, sanitizeRawHtml, sanitizeStyle } from '@lib/sanitize';
import { findViolations } from '../scripts/check-content.mjs';

const render = async (md: string) =>
    (await markdownToHtml(md, {
        features: { rawHtml: true, gfm: true },
        hastPlugins: [sanitizeRawHtml()],
    })).html;

describe('sanitizeRawHtml（描画時サニタイズ）', () => {
    it('script とイベント属性を落とす', async () => {
        const html = await render('a <script>alert(1)</script> b <img src="x" onerror="alert(1)">');
        assert.ok(!html.includes('<script'));
        assert.ok(!html.includes('alert(1)</script>'));
        assert.ok(!html.includes('onerror'));
        assert.ok(html.includes('<img src="x">'));
    });

    it('javascript: URL を落とす（生HTML・Markdownリンク両方）', async () => {
        const html = await render('<a href="javascript:alert(1)">x</a> [y](javascript:alert(1))');
        assert.ok(!html.includes('javascript:'));
    });

    it('iframe / svg / form は中身ごと落とす', async () => {
        const html = await render(
            '<iframe src="https://example.com"></iframe><svg><animate onbegin="alert(1)"></animate></svg><form><input type="text"></form>本文',
        );
        assert.ok(!html.includes('iframe'));
        assert.ok(!html.includes('svg'));
        assert.ok(!html.includes('form'));
        assert.ok(html.includes('本文'));
    });

    it('許可タグと安全な属性は残す（code・リンク・画像）', async () => {
        const html = await render(
            '<code>[[x]]</code> [link](https://example.com) ![alt](/img.png) <details open><summary>s</summary>中身</details>',
        );
        assert.ok(html.includes('<code>[[x]]</code>'));
        assert.ok(html.includes('href="https://example.com"'));
        assert.ok(html.includes('src="/img.png"'));
        assert.ok(html.includes('<details open>'));
    });

    it('未知タグはタグだけ外して中身を残す', async () => {
        const html = await render('<custom-el onclick="x">中身</custom-el>');
        assert.ok(!html.includes('custom-el'));
        assert.ok(html.includes('中身'));
    });

    it('未知タグの中の script も落とす（祖先の展開で子孫が残らない）', async () => {
        const html = await render('<custom-el>a <script>alert(1)</script> <img src="x" onerror="y"></custom-el>');
        assert.ok(!html.includes('<script'));
        assert.ok(!html.includes('custom-el'));
        assert.ok(!html.includes('onerror'));
    });

    it('style属性は色指定だけ残し、レイアウト系を落とす', async () => {
        const html = await render('<span style="color:red;position:fixed;inset:0">x</span>');
        assert.ok(html.includes('color:red'));
        assert.ok(!html.includes('position'));
    });

    it('target=_blank には rel=noopener noreferrer を付ける', async () => {
        const html = await render('<a href="https://example.com" target="_blank">x</a>');
        assert.ok(html.includes('rel="noopener noreferrer"'));
    });

    it('タスクリストのチェックボックスは残し、それ以外の input は落とす', async () => {
        const html = await render('- [x] done\n\n<input type="text" value="v">');
        assert.ok(html.includes('type="checkbox"'));
        assert.ok(!html.includes('type="text"'));
    });
});

describe('isSafeUrl / sanitizeStyle / sanitizeProperties', () => {
    it('危険スキームと偽装を弾く', () => {
        assert.equal(isSafeUrl('javascript:alert(1)'), false);
        assert.equal(isSafeUrl('java\tscript:alert(1)'), false);
        assert.equal(isSafeUrl('data:text/html,<script>'), false);
        assert.equal(isSafeUrl('https://example.com'), true);
        assert.equal(isSafeUrl('/wiki/page/'), true);
        assert.equal(isSafeUrl('#anchor'), true);
        assert.equal(isSafeUrl('data:image/png;base64,xxx', 'img', 'src'), true);
        assert.equal(isSafeUrl('data:image/svg+xml;base64,xxx', 'img', 'src'), false);
    });

    it('Shiki の色指定と --shiki-* 変数を通す', () => {
        assert.equal(
            sanitizeStyle('color:#24292e;--shiki-dark:#e1e4e8;background-color:#fff'),
            'color:#24292e;--shiki-dark:#e1e4e8;background-color:#fff',
        );
        assert.equal(sanitizeStyle('background:url(javascript:alert(1))'), undefined);
        assert.equal(sanitizeStyle('position:fixed'), undefined);
    });

    it('イベント属性と未知属性を落とす', () => {
        assert.deepEqual(
            sanitizeProperties('a', { href: 'https://example.com', onClick: 'x', formAction: 'y' }),
            { href: 'https://example.com' },
        );
    });
});

describe('findViolations（CI検査）', () => {
    it('危険構文を検出する', () => {
        const v = findViolations('本文 <script>alert(1)</script>\n<img src=x onerror=alert(1)>\n[a](javascript:alert(1))');
        assert.equal(v.length, 3);
    });

    it('コードフェンス・インラインコード内は対象外', () => {
        const v = findViolations('```html\n<script>alert(1)</script>\n```\n`<img onerror=x>` の説明');
        assert.deepEqual(v, []);
    });

    it('通常のMarkdownと許可HTMLは通す', () => {
        const v = findViolations('# 見出し\n\n<code>[[x]]</code> [link](https://example.com)');
        assert.deepEqual(v, []);
    });
});

describe('sanitizeProperties（aria-* 許可範囲）', () => {
    it('説明・状態系の aria-* を通す', () => {
        const out = sanitizeProperties('span', {
            ariaLabel: '説明',
            ariaLabelledBy: ['a', 'b'],
            ariaHidden: 'true',
            ariaCurrent: 'page',
            ariaLive: 'polite',
            ariaPosInSet: 1,
        });
        assert.equal(out.ariaLabel, '説明');
        assert.deepEqual(out.ariaLabelledBy, ['a', 'b']);
        assert.equal(out.ariaHidden, 'true');
        assert.equal(out.ariaCurrent, 'page');
        assert.equal(out.ariaLive, 'polite');
        assert.equal(out.ariaPosInSet, 1);
    });

    it('構造を乗っ取る aria-* と不正な列挙値は落とす', () => {
        const out = sanitizeProperties('span', {
            ariaOwns: ['x'],
            ariaFlowTo: ['y'],
            ariaActiveDescendant: 'z',
            ariaHidden: 'yes',
            ariaLive: 'rude',
        });
        assert.deepEqual(out, {});
    });
});
