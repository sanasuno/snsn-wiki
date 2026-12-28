import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { formatInfoboxValue, resolveInfoboxData } from '@lib/infobox';

describe('resolveInfoboxData（オブジェクト形式）', () => {
    it('title / image / body / fields をそのまま返す', () => {
        const json = {
            title: 'T',
            image: '/a.png',
            body: 'B',
            fields: [{ label: 'HP', value: 10 }],
        };
        assert.deepEqual(resolveInfoboxData(json, 'x'), {
            title: 'T',
            image: '/a.png',
            body: 'B',
            fields: [{ label: 'HP', value: '10' }],
        });
    });

    it('fields が配列でなければエラーになる', () => {
        assert.throws(
            () => resolveInfoboxData({ fields: 'oops' }, 'x'),
            /"fields" must be an array/
        );
    });

    it('label の無い field はエラーになる', () => {
        assert.throws(
            () => resolveInfoboxData({ fields: [{ value: 1 }] }, 'x'),
            /fields\[0\] must be/
        );
    });

    it('id を指定するとエラーになる', () => {
        assert.throws(() => resolveInfoboxData({}, 'x', '1'), /"id" must not be specified/);
    });
});

describe('resolveInfoboxData（配列形式）', () => {
    const json = [
        { id: 1, name: 'A', image: '/a.png', hp: 10, tags: ['x', 'y'], note: null },
        { id: 'b', name: 'B' },
    ];

    it('数値idも文字列で引ける。name/imageは専用扱い、nullは行にしない', () => {
        assert.deepEqual(resolveInfoboxData(json, 'arr', '1'), {
            title: 'A',
            image: '/a.png',
            body: undefined,
            fields: [
                { label: 'hp', value: '10' },
                { label: 'tags', value: 'x, y' },
            ],
        });
    });

    it('id 未指定はエラーになる', () => {
        assert.throws(() => resolveInfoboxData(json, 'arr'), /"id" is required/);
    });

    it('見つからないidはエラーになる', () => {
        assert.throws(() => resolveInfoboxData(json, 'arr', 'zzz'), /item not found/);
    });

    it('ネストしたオブジェクトの値はエラーになる', () => {
        assert.throws(
            () => resolveInfoboxData([{ id: 1, stats: { hp: 10 } }], 'arr', '1'),
            /nested object/
        );
    });
});

describe('resolveInfoboxData（その他）', () => {
    it('ファイルが無ければエラーになる', () => {
        assert.throws(() => resolveInfoboxData(null, 'missing'), /JSON file not found/);
    });

    it('トップレベルがスカラーならエラーになる', () => {
        assert.throws(() => resolveInfoboxData('text', 'x'), /top level must be/);
    });
});

describe('formatInfoboxValue', () => {
    it('スカラーと配列を文字列化し、nullは表示なしにする', () => {
        assert.equal(formatInfoboxValue('a', 'ctx'), 'a');
        assert.equal(formatInfoboxValue(1.5, 'ctx'), '1.5');
        assert.equal(formatInfoboxValue(true, 'ctx'), 'true');
        assert.equal(formatInfoboxValue([1, 'a', null], 'ctx'), '1, a');
        assert.equal(formatInfoboxValue(null, 'ctx'), null);
        assert.equal(formatInfoboxValue(undefined, 'ctx'), null);
    });
});

describe('resolveInfoboxData（未知キー・重複id）', () => {
    it('オブジェクト形式の未知キーはエラーになる', () => {
        assert.throws(
            () => resolveInfoboxData({ title: 'T', titel: 'typo' }, 'x'),
            /unknown key "titel"/,
        );
    });

    it('fields の未知キーはエラーになる', () => {
        assert.throws(
            () => resolveInfoboxData({ fields: [{ label: 'HP', value: 1, unit: 'pt' }] }, 'x'),
            /fields\[0\] has unknown key "unit"/,
        );
    });

    it('配列形式の重複idはエラーになる（数値と文字列の混在含む）', () => {
        assert.throws(
            () => resolveInfoboxData([{ id: 1, name: 'A' }, { id: '1', name: 'B' }], 'arr', '1'),
            /duplicate id "1"/,
        );
    });

    it('配列形式で id の無い要素はエラーになる', () => {
        assert.throws(
            () => resolveInfoboxData([{ name: 'A' }], 'arr', '1'),
            /items\[0\] must be/,
        );
    });
});
