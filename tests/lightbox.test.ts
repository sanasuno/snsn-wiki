import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { lightboxCaption, lightboxIndex } from '../src/scripts/lightbox.ts';

describe('lightbox の前後移動とキャプション', () => {
    it('前後移動は端で反対側へ回る', () => {
        assert.equal(lightboxIndex(0, 1, 3), 1);
        assert.equal(lightboxIndex(2, 1, 3), 0);
        assert.equal(lightboxIndex(0, -1, 3), 2);
        assert.equal(lightboxIndex(1, 0, 3), 1);
        assert.equal(lightboxIndex(0, 1, 1), 0);
        assert.equal(lightboxIndex(0, 1, 0), -1);
    });

    it('キャプションは title 優先、次に alt、無ければ空', () => {
        assert.equal(lightboxCaption('代替テキスト', 'タイトル'), 'タイトル');
        assert.equal(lightboxCaption('代替テキスト', ''), '代替テキスト');
        assert.equal(lightboxCaption('代替テキスト', '  '), '代替テキスト');
        assert.equal(lightboxCaption('', ''), '');
    });
});
