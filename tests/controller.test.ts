import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { resolveControllerButton } from '@lib/controller';

describe('resolveControllerButton', () => {
    it('定義済みボタンを引ける', () => {
        assert.equal(resolveControllerButton('PS', '×')?.symbol, '✕');
        assert.equal(resolveControllerButton('XB', 'A')?.color, 'green');
        assert.equal(resolveControllerButton('NS', 'ZL')?.shape, 'pill');
    });

    it('大小文字・全角を吸収する', () => {
        assert.equal(resolveControllerButton('PS', 'l1')?.name, 'L1');
        assert.equal(resolveControllerButton('XB', 'a')?.name, 'A');
        assert.equal(resolveControllerButton('NS', 'ｚｌ')?.name, 'ZL');
        assert.equal(resolveControllerButton('NS', '＋')?.name, '+');
    });

    it('PSの別名を吸収する', () => {
        for (const alias of ['X', 'x', '✕', 'cross', 'バツ']) {
            assert.equal(resolveControllerButton('PS', alias)?.name, '×', alias);
        }
        for (const alias of ['O', '〇', 'circle', 'マル']) {
            assert.equal(resolveControllerButton('PS', alias)?.name, '○', alias);
        }
    });

    it('十字キーは方向名でも引ける', () => {
        assert.equal(resolveControllerButton('PS', '上')?.name, '↑');
        assert.equal(resolveControllerButton('XB', 'down')?.name, '↓');
    });

    it('未知のボタンは null になる', () => {
        assert.equal(resolveControllerButton('PS', 'FOO'), null);
        assert.equal(resolveControllerButton('XB', '×'), null);
    });

    it('読み上げ用ラベルを持つ', () => {
        assert.equal(resolveControllerButton('PS', '×')?.label, 'バツボタン');
        assert.equal(resolveControllerButton('XB', 'A')?.label, 'Aボタン');
    });
});

describe('resolveControllerButton（ロケール別ラベル）', () => {
    it('en / eo の読み上げラベルを返す', () => {
        assert.equal(resolveControllerButton('PS', '×', 'en')?.label, 'Cross button');
        assert.equal(resolveControllerButton('PS', '×', 'eo')?.label, 'Krucbutono');
        assert.equal(resolveControllerButton('XB', 'A', 'en')?.label, 'A button');
        assert.equal(resolveControllerButton('XB', 'A', 'eo')?.label, 'A-butono');
        assert.equal(resolveControllerButton('PS', '↑', 'en')?.label, 'D-pad up');
    });

    it('未知ロケールは日本語ラベルに落とす', () => {
        assert.equal(resolveControllerButton('PS', '×', 'fr')?.label, 'バツボタン');
    });
});
