import assert from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';
import { rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { markdownToHtml } from 'satteri';
import { remarkDirectives } from '@lib/directives/index';
import { sanitizeRawHtml } from '@lib/sanitize';
import { resetDataCache } from '@lib/data';
import { resetCache } from '@lib/slug';
import {
    compareCellValues,
    renderDatatableHtml,
    resolveDatatable,
    transformCell,
} from '@lib/datatable';

const dataDir = path.resolve(process.cwd(), 'src/data');
const rowsFixture = path.join(dataDir, '__test-datatable.json');
const configFixture = path.join(dataDir, '__test-datatable-table.json');

function writeFixtures(rows: unknown, config: unknown) {
    writeFileSync(rowsFixture, JSON.stringify(rows));
    writeFileSync(configFixture, JSON.stringify(config));
    resetDataCache();
}

const baseConfig = {
    columns: [
        { key: 'name', label: '名前' },
        { key: 'power', label: '威力', align: 'right' },
    ],
};

function render(md: string): string {
    const result = markdownToHtml(md, {
        mdastPlugins: [remarkDirectives({ base: '/snsn-wiki' })],
        hastPlugins: [...sanitizeRawHtml()],
        features: { rawHtml: true, directive: true },
    });
    return (result as { html: string }).html;
}

before(() => {
    resetCache();
});

after(() => {
    rmSync(rowsFixture, { force: true });
    rmSync(configFixture, { force: true });
    resetDataCache();
});

describe('datatable（解決・検証）', () => {
    it('サンプルデータを解決し、既定ソートとフィルタ選択肢を作る', () => {
        const table = resolveDatatable('datatable-sample');
        assert.equal(table.rows.length, 4);
        assert.equal(table.rows[0].name, 'カラムレイアウト');
        assert.deepEqual(
            [...(table.filters.find((f) => f.key === 'element')?.options ?? [])].sort(),
            ['炎', '氷', '電気'].sort()
        );
        assert.ok(table.filters.find((f) => f.key === 'tags')?.options.includes('レイアウト'));
    });

    it('データ・設定ファイルが無ければエラー', () => {
        assert.throws(() => resolveDatatable('no-such-table'), /not found/);
    });

    it('src の traversal を弾く', () => {
        assert.throws(() => resolveDatatable('../secret'), /inside src\/data/);
        assert.throws(() => resolveDatatable('a/../../b'), /inside src\/data/);
    });

    it('未知キー・重複列・列でないフィルタ・不正な defaultSort はエラー', () => {
        writeFixtures([{ name: 'a', power: 1 }], { ...baseConfig, bogus: true });
        assert.throws(() => resolveDatatable('__test-datatable'), /unknown key "bogus"/);

        writeFixtures([{ name: 'a' }], {
            columns: [
                { key: 'name', label: '名前' },
                { key: 'name', label: '重複' },
            ],
        });
        assert.throws(() => resolveDatatable('__test-datatable'), /duplicate column key/);

        writeFixtures([{ name: 'a', power: 1 }], {
            ...baseConfig,
            filters: [{ key: 'nope', label: 'x' }],
        });
        assert.throws(() => resolveDatatable('__test-datatable'), /must be a column key/);

        writeFixtures([{ name: 'a', power: 1 }], { ...baseConfig, defaultSort: 'nope' });
        assert.throws(() => resolveDatatable('__test-datatable'), /defaultSort/);
    });

    it('html:true のような未知の列キーはエラー（生HTMLは通さない）', () => {
        writeFixtures([{ name: 'a' }], {
            columns: [{ key: 'name', label: '名前', html: true }],
        });
        assert.throws(() => resolveDatatable('__test-datatable'), /unknown key "html"/);
    });

    it('badge の色は16進のみ、link の basePath はルート相対のみ', () => {
        writeFixtures([{ name: 'a', power: 1 }], {
            ...baseConfig,
            transform: {
                name: {
                    type: 'badge',
                    colors: { a: { bg: 'red;position:fixed', color: '#000' } },
                },
            },
        });
        assert.throws(() => resolveDatatable('__test-datatable'), /hex color/);

        writeFixtures([{ name: 'a', power: 1 }], {
            ...baseConfig,
            transform: { name: { type: 'link', basePath: 'https://evil.example' } },
        });
        assert.throws(() => resolveDatatable('__test-datatable'), /root-relative/);
    });

    it('オブジェクトのセル値はエラー', () => {
        writeFixtures([{ name: { x: 1 }, power: 1 }], baseConfig);
        assert.throws(() => resolveDatatable('__test-datatable'), /cell value/);
    });
});

describe('datatable（セル変換・比較）', () => {
    it('通常セルはエスケープする', () => {
        const cell = transformCell('name', { name: '<script>x</script>' }, {}, '', 'ja');
        assert.equal(cell.display, '&lt;script&gt;x&lt;/script&gt;');
    });

    it('stars は範囲内に丸め、aria-label を付ける', () => {
        const cell = transformCell(
            'rarity',
            { rarity: 9 },
            { rarity: { type: 'stars', max: 5 } },
            '',
            'ja'
        );
        assert.match(cell.display, /aria-label="5 \/ 5"/);
        assert.match(cell.display, /★★★★★/);
        assert.equal(cell.raw, '9');
    });

    it('link はウィキリンク解決を通し、不正スキームはエラー', () => {
        const ok = transformCell(
            'name',
            { name: 'キー表示' },
            { name: { type: 'link' } },
            '/snsn-wiki',
            'ja'
        );
        assert.match(ok.display, /href="\/snsn-wiki\/ja\/wiki\/development\/lib\/kbd\/"/);
        assert.throws(
            () =>
                transformCell(
                    'name',
                    { name: 'x', href: 'javascript:alert(1)' },
                    { name: { type: 'link', hrefField: 'href' } },
                    '',
                    'ja'
                ),
            /unsupported link scheme/
        );
    });

    it('比較は数値・文字列混在と空値末尾を扱う', () => {
        assert.ok(compareCellValues('10', '2', true) > 0);
        assert.ok(compareCellValues('a10', 'a2', true) > 0);
        assert.ok(compareCellValues('', 'a', true) > 0);
        assert.ok(compareCellValues('', 'a', false) > 0);
        assert.ok(compareCellValues('a', '', false) < 0);
    });
});

describe('datatable（描画・記法）', () => {
    it('HTMLはクラス指定のみで、aria-sort と data 属性を持つ', () => {
        const html = renderDatatableHtml(resolveDatatable('datatable-sample'), '/snsn-wiki', 'ja');
        assert.match(html, /class="datatable"/);
        assert.match(html, /aria-sort="descending"/);
        assert.match(html, /data-raw-power="260"/);
        assert.doesNotMatch(html, /style="[^"]*(padding|display|text-align)/);
        assert.doesNotMatch(html, /<button/);
    });

    it('::datatable 記法がサニタイザを通って描画される', () => {
        const html = render('::datatable{src="datatable-sample"}');
        assert.match(html, /class="datatable"/);
        assert.match(html, /dt-badge/);
        assert.match(html, /data-filters=/);
        assert.match(html, /カラムレイアウト/);
    });

    it('未知属性・src欠落はエラー', () => {
        assert.throws(
            () => render('::datatable{src="datatable-sample" foo="y"}'),
            /unknown attribute "foo"/
        );
        assert.throws(() => render('::datatable'), /src is required/);
    });
});
