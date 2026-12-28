import assert from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { markdownToHtml } from 'satteri';
import { remarkDirectives } from '@lib/directives';
import { sanitizeRawHtml } from '@lib/sanitize';
import { resetDataCache } from '@lib/data';

const dataDir = path.resolve(process.cwd(), 'src/data');
const fixture = path.join(dataDir, '__test-infobox.json');

function render(md: string, base = '/snsn-wiki'): string {
    const result = markdownToHtml(md, {
        mdastPlugins: [remarkDirectives({ base })],
        hastPlugins: [...sanitizeRawHtml()],
        features: { rawHtml: true, directive: true },
    });
    return (result as { html: string }).html;
}

before(() => {
    mkdirSync(dataDir, { recursive: true });
    writeFileSync(
        fixture,
        JSON.stringify([
            { id: 1, name: 'JSON題', image: '/a.png', hp: 10 },
        ])
    );
});

after(() => {
    rmSync(fixture, { force: true });
    resetDataCache();
});

describe('remarkDirectives（記事内記法）', () => {
    it('JSONから描画し、画像にベースパスを補う', () => {
        const html = render('::infobox{src="__test-infobox" id="1"}');
        assert.match(html, /<aside class="infobox">/);
        assert.match(html, /src="\/snsn-wiki\/a\.png"/);
        assert.match(html, /<div class="infobox-title">JSON題<\/div>/);
        assert.match(html, /<dt class="infobox-field-label">hp<\/dt>/);
        assert.match(html, /<dd class="infobox-field-value">10<\/dd>/);
    });

    it('ラベルがタイトルになり、本文と箇条書きフィールドを描画する', () => {
        const html = render(
            [
                ':::infobox[直接題]{src="__test-infobox" id="1"}',
                '本文**強調**',
                '',
                '- HP: **10**',
                '- MP：5',
                ':::',
            ].join('\n')
        );
        assert.match(html, /<div class="infobox-title">直接題<\/div>/);
        assert.match(html, /<div class="infobox-body">\s*<p>本文<strong>強調<\/strong><\/p>/);
        assert.match(html, /<dt class="infobox-field-label">HP<\/dt>/);
        assert.match(html, /<dd class="infobox-field-value"><strong>10<\/strong><\/dd>/);
        assert.match(html, /<dt class="infobox-field-label">MP<\/dt>/);
        // 箇条書きフィールドがJSONのfieldsより優先される
        assert.doesNotMatch(html, />hp</);
    });

    it('srcなしでも属性と本文だけで描画できる', () => {
        const html = render(':::infobox{title="題"}\n説明\n:::');
        assert.match(html, /<div class="infobox-title">題<\/div>/);
        assert.match(html, /説明/);
    });

    it('形式に合わない箇条書きは本文として残る', () => {
        const html = render(':::infobox{title="題"}\n- ただの項目\n:::');
        assert.match(html, /<li>ただの項目<\/li>/);
        assert.doesNotMatch(html, /infobox-fields/);
    });

    it('未知の属性はエラーになる', () => {
        assert.throws(() => render('::infobox{scr="x"}'), /unknown attribute "scr"/);
    });

    it('JSONが無ければエラーになる', () => {
        assert.throws(
            () => render('::infobox{src="__test-missing"}'),
            /JSON file not found/
        );
    });

    it('インライン形式はエラーになる', () => {
        assert.throws(() => render('文中の :infobox[題] です'), /inline form/);
    });

    it('未知のディレクティブは無言で消えずエラーになる', () => {
        assert.throws(() => render(':::note\nメモ\n:::'), /unknown directive/);
    });
});

describe('remarkDirectives（:kbd 記法）', () => {
    it('キーの組み合わせを描画する', () => {
        const html = render('保存は :kbd[Ctrl+Shift+P] です');
        assert.match(
            html,
            /<kbd class="kbd-combo"><kbd>Ctrl<\/kbd><span class="kbd-sep">\+<\/span><kbd>Shift<\/kbd><span class="kbd-sep">\+<\/span><kbd>P<\/kbd><\/kbd>/
        );
    });

    it('単独の + キーを描画する', () => {
        assert.match(render(':kbd[+]'), /<kbd class="kbd-combo"><kbd>\+<\/kbd><\/kbd>/);
        assert.match(render(':kbd[Ctrl+ ++]'), /<kbd>Ctrl<\/kbd><span class="kbd-sep">\+<\/span><kbd>\+<\/kbd>/);
    });

    it('空の :kbd[] はエラーになる', () => {
        assert.throws(() => render(':kbd[]'), /must not be empty/);
    });

    it('未知のインラインディレクティブは元の文字列として残る', () => {
        // node:test の直後に [[...]] が続くような通常の文章を壊さない
        assert.match(render('文中の :note[メモ] です'), /:note\[メモ\]/);
    });
});

describe('remarkDirectives（コントローラーボタン記法）', () => {
    it(':ps[×] :xb[A] :ns[A] を描画する', () => {
        const html = render('決定は :ps[×] / :xb[A] / :ns[A] です');
        assert.match(html, /class="ctrl-btn ctrl-btn-circle ctrl-btn--blue" role="img" aria-label="PlayStation バツボタン"/);
        assert.match(html, /ctrl-btn--green" role="img" aria-label="Xbox Aボタン"/);
        assert.match(html, /ctrl-btn--red" role="img" aria-label="Nintendo Switch Aボタン"/);
    });

    it('別名・小文字でも描画できる', () => {
        assert.match(render(':ps[X]'), /aria-label="PlayStation バツボタン"/);
        assert.match(render(':ps[l1]'), /ctrl-btn-pill/);
    });

    it('未知のボタンはエラーになる', () => {
        assert.throws(() => render(':ps[FOO]'), /unknown PS button/);
    });
});
