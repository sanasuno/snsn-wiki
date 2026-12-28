import assert from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { markdownToHtml } from 'satteri';
import { remarkDirectives } from '@lib/directives/index';
import { sanitizeRawHtml } from '@lib/sanitize';
import { resetDataCache } from '@lib/data';
import { resetCache } from '@lib/slug';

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

describe('remarkDirectives（::include 記法）', () => {
    const wikiDir = path.resolve(process.cwd(), 'src/content/wiki/ja');
    const fixtures: Record<string, string> = {
        '__test-include-a.md': [
            '---',
            'title: 取り込み元A',
            'date: 2026-12-28',
            'stableId: 44444444-5555-4666-8777-888888888888',
            '---',
            'Aの本文。:kbd[Ctrl] と [[__test-include-b]] へのリンク。',
            '',
            '## Aの見出し',
            '',
            '<span id="anchor">目印</span> [目印へ](#anchor)',
        ].join('\n'),
        '__test-include-b.md': [
            '---',
            'title: 取り込み元B',
            'date: 2026-12-28',
            'stableId: 55555555-6666-4777-8888-999999999999',
            '---',
            'Bの本文。',
            '',
            '::include{slug="__test-include-a"}',
        ].join('\n'),
        '__test-include-self.md': [
            '---',
            'title: 自己参照',
            'date: 2026-12-28',
            'stableId: 66666666-7777-4888-8999-aaaaaaaaaaaa',
            '---',
            '::include{slug="__test-include-self"}',
        ].join('\n'),
    };

    before(() => {
        for (const [name, content] of Object.entries(fixtures)) {
            writeFileSync(path.join(wikiDir, name), content);
        }
        resetCache();
    });

    after(() => {
        for (const name of Object.keys(fixtures)) {
            rmSync(path.join(wikiDir, name), { force: true });
        }
        resetCache();
    });

    it('記事を取り込み、タイトルリンクと本文を描画する', () => {
        const html = render('::include{slug="__test-include-a"}');
        assert.match(html, /<div class="transclusion">/);
        assert.match(
            html,
            /<a href="\/snsn-wiki\/ja\/wiki\/__test-include-a\/">取り込み元A<\/a>/
        );
        assert.match(html, /Aの本文/);
        // 取り込み先の中の独自記法・ウィキリンクも描画される
        assert.match(html, /kbd-combo/);
        assert.match(html, /class="wikilink"/);
        // 生HTMLのIDには接頭辞が付き、ホスト記事と衝突しない（内部アンカーも追随）
        assert.match(html, /id="include-\d+-anchor"/);
        assert.match(html, /href="#include-\d+-anchor"/);
    });

    it('入れ子のincludeも描画できる', () => {
        const html = render('::include{slug="__test-include-b"}');
        assert.match(html, /Bの本文/);
        assert.match(html, /Aの本文/);
    });

    it('循環参照はエラーになる', () => {
        assert.throws(
            () => render('::include{slug="__test-include-self"}'),
            /circular reference/
        );
    });

    it('存在しない記事はエラーになる', () => {
        assert.throws(
            () => render('::include{slug="__test-no-such-article"}'),
            /article not found/
        );
    });

    it('slug必須・未知の属性・コンテナ形式はエラーになる', () => {
        assert.throws(() => render('::include'), /slug is required/);
        assert.throws(() => render('::include{slug="x" foo="y"}'), /unknown attribute/);
        assert.throws(
            () => render(':::include{slug="x"}\n本文\n:::'),
            /container form/
        );
    });
});

describe('remarkDirectives（:color 記法）', () => {
    it('keyword指定で色クラスが付く', () => {
        const html = render(':color[炎属性]{keyword="fire"}');
        assert.match(html, /<span class="kw kw-fire kw-bold">炎属性<\/span>/);
    });

    it('keyword省略時はテキストから自動検索する', () => {
        assert.match(render(':color[氷属性]'), /class="kw kw-ice kw-bold"/);
        assert.match(render(':color[無属性]'), /class="kw kw-bold"/);
    });

    it('直接カラー指定と no-bold', () => {
        const html = render(':color[赤]{keyword="#ff0000" no-bold}');
        assert.match(html, /<span class="kw" style="color:#ff0000">赤<\/span>/);
    });

    it('link で記事リンクになる（値なしはテキスト自体がリンク先）', () => {
        const html = render(':color[キー表示]{keyword="fire" link}');
        assert.match(
            html,
            /<a class="kw kw-fire kw-bold wikilink" href="\/snsn-wiki\/ja\/wiki\/development\/lib\/kbd\/">キー表示<\/a>/
        );
    });

    it('未知のキーワード・不正なカラー・危険なスキームはエラーになる', () => {
        assert.throws(() => render(':color[x]{keyword="water"}'), /unknown keyword/);
        assert.throws(() => render(':color[x]{keyword="#ff00"}'), /invalid hex color/);
        assert.throws(
            () => render(':color[x]{keyword="fire" link="javascript:alert(1)"}'),
            /unsupported link scheme/
        );
        assert.throws(() => render(':color[x]{foo="y"}'), /unknown attribute/);
    });
});

describe('remarkDirectives（::::tabs 記法）', () => {
    it('タブパネルに変換する', () => {
        const html = render(
            ['::::tabs', ':::tab[概要]', '概要の本文', ':::', ':::tab[詳細]', '詳細の本文', ':::', '::::'].join('\n')
        );
        assert.match(html, /<div class="tabs">/);
        assert.match(html, /<div class="tab-panel" data-label="概要">/);
        assert.match(html, /<div class="tab-panel" data-label="詳細">/);
        assert.match(html, /概要の本文/);
        assert.match(html, /詳細の本文/);
    });

    it('パネル内の独自記法も描画される', () => {
        const html = render(
            ['::::tabs', ':::tab[操作]', ':kbd[Ctrl+S] で保存', ':::', '::::'].join('\n')
        );
        assert.match(html, /kbd-combo/);
    });

    it('ネストしたタブも変換できる', () => {
        const html = render(
            [
                ':::::tabs',
                '::::tab[外側]',
                ':::tabs',
                ':::tab[内側]',
                '内側の本文',
                ':::',
                ':::',
                '::::',
                ':::::',
            ].join('\n')
        );
        assert.match(html, /data-label="外側"/);
        assert.match(html, /data-label="内側"/);
        assert.match(html, /内側の本文/);
    });

    it('ラベルなし・パネルなし・単独のtab・タブ以外の子はエラーになる', () => {
        assert.throws(
            () => render(['::::tabs', ':::tab', '本文', ':::', '::::'].join('\n')),
            /requires a label/
        );
        assert.throws(() => render('::::tabs\n::::'), /at least one/);
        assert.throws(
            () => render([':::tab[単独]', '本文', ':::'].join('\n')),
            /must be inside/
        );
        assert.throws(
            () => render(['::::tabs', 'ただの段落', '::::'].join('\n')),
            /may only contain/
        );
    });
});

describe('remarkDirectives（::::columns 記法）', () => {
    it('カラムに変換する（cols指定あり・なし）', () => {
        const html = render(
            ['::::columns{cols=2}', ':::col', '左', ':::', ':::col', '右', ':::', '::::'].join('\n')
        );
        assert.match(html, /<div class="columns" data-cols="2">/);
        assert.match(html, /<div class="column">/);
        assert.match(html, /左/);
        assert.match(html, /右/);

        const auto = render(['::::columns', ':::col', '本文', ':::', '::::'].join('\n'));
        assert.match(auto, /<div class="columns">/);
    });

    it('カラム内の独自記法も描画される', () => {
        const html = render(
            ['::::columns', ':::col', ':kbd[Ctrl] を押す', ':::', '::::'].join('\n')
        );
        assert.match(html, /kbd-combo/);
    });

    it('不正なcols・カラムなし・単独のcol・カラム以外の子はエラーになる', () => {
        assert.throws(
            () => render(['::::columns{cols=5}', ':::col', '本文', ':::', '::::'].join('\n')),
            /between 2 and 4/
        );
        assert.throws(
            () => render(['::::columns{cols=2.5}', ':::col', '本文', ':::', '::::'].join('\n')),
            /between 2 and 4/
        );
        assert.throws(() => render('::::columns\n::::'), /at least one/);
        assert.throws(
            () => render([':::col', '本文', ':::'].join('\n')),
            /must be inside/
        );
        assert.throws(
            () => render(['::::columns', 'ただの段落', '::::'].join('\n')),
            /may only contain/
        );
    });
});

describe('remarkDirectives（属性検証の整合）', () => {
    it('tabs/tab/col の未知属性とラベルはエラーになる', () => {
        assert.throws(
            () => render(['::::tabs{foo=1}', ':::tab[a]', 'x', ':::', '::::'].join('\n')),
            /does not take attributes/
        );
        assert.throws(
            () => render(['::::tabs', ':::tab[a]{foo=1}', 'x', ':::', '::::'].join('\n')),
            /does not take attributes/
        );
        assert.throws(
            () => render(['::::columns', ':::col[ラベル]', 'x', ':::', '::::'].join('\n')),
            /does not take a label/
        );
    });

    it('infobox の値なし属性はエラーになる', () => {
        assert.throws(() => render('::infobox{src}'), /requires a value/);
    });

    it('color の no-bold=false は太字のまま、それ以外の値はエラーになる', () => {
        assert.match(render(':color[炎]{keyword="fire" no-bold=false}'), /kw-bold/);
        assert.throws(
            () => render(':color[炎]{keyword="fire" no-bold=yes}'),
            /flag attribute/
        );
    });

    it('include の不正ロケールはエラーになる', () => {
        assert.throws(
            () => render('::include{slug="guide/writing" locale="xx"}'),
            /unknown locale/
        );
    });

    it('folder/index.md 形式の記事をフォルダ名で include できる', () => {
        const html = render('::include{slug="guide"}');
        assert.match(html, /利用ガイド/);
    });
});

describe('remarkDirectives（未知インラインディレクティブの復元）', () => {
    it('属性の書式を保って元の文字列に戻す', () => {
        assert.match(render(':foo{bar=1}'), /:foo\{bar=1\}/);
        assert.match(render(':foo[lab]{bar=1 baz}'), /:foo\[lab\]\{bar=1 baz\}/);
        assert.match(render(':foo{bar="a b" #id .cls}'), /:foo\{bar="a b" #id \.cls\}/);
    });

    it('ラベルなし・属性なしでも [] を付けない', () => {
        const html = render('a :foo b');
        assert.match(html, /a :foo b/);
        assert.doesNotMatch(html, /:foo\[\]/);
    });

    it('通常の文章中のコロンはそのまま残る', () => {
        assert.match(render('node:test（[[テスト]]）'), /node:test（\[\[テスト\]\]）/);
    });
});

describe('remarkDirectives（:ruby 記法）', () => {
    it('ルビに変換する（rp括弧付き）', () => {
        const html = render('これは:ruby[漢字]{rt="かんじ"}です');
        assert.match(
            html,
            /<ruby>漢字<rp>\(<\/rp><rt>かんじ<\/rt><rp>\)<\/rp><\/ruby>/
        );
    });

    it('rt必須・空の親文字・未知の属性はエラーになる', () => {
        assert.throws(() => render(':ruby[漢字]'), /rt is required/);
        assert.throws(() => render(':ruby[]{rt="かんじ"}'), /must not be empty/);
        assert.throws(
            () => render(':ruby[漢字]{rt="かんじ" foo="y"}'),
            /unknown attribute/
        );
    });
});

describe('remarkDirectives（::navbox 記法）', () => {
    it('navboxに変換する（リンクはウィキリンク解決を通る）', () => {
        const html = render('::navbox{id="sample"}');
        assert.match(html, /<nav class="navbox">/);
        assert.match(html, /<div class="navbox-title"><a href="\/snsn-wiki\/ja\/wiki\/development\/lib\/directives\/">独自記法<\/a><\/div>/);
        assert.match(html, /class="wikilink" href="\/snsn-wiki\/ja\/wiki\/development\/lib\/kbd\/"/);
        assert.match(html, /navbox-sep/);
    });

    it('未知のid・id必須・未知の属性はエラーになる', () => {
        assert.throws(() => render('::navbox{id="no-such"}'), /unknown navbox id/);
        assert.throws(() => render('::navbox'), /id is required/);
        assert.throws(
            () => render('::navbox{id="sample" foo="y"}'),
            /unknown attribute/
        );
    });
});
