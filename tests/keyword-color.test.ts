import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
    getKeywordColor,
    searchTextForKeyword,
    isHexColor,
    type KeywordColorTable,
} from '@lib/keyword-color';

const table: KeywordColorTable = {
    colors: { fire: 'kw-fire', ice: 'kw-ice', '炎上': 'kw-flamewar' },
    aliases: { '炎': 'fire', '氷': 'ice' },
};

describe('getKeywordColor', () => {
    it('キーワード・別名を引ける（大小文字・全角を吸収）', () => {
        assert.equal(getKeywordColor('fire', table), 'kw-fire');
        assert.equal(getKeywordColor('FIRE', table), 'kw-fire');
        assert.equal(getKeywordColor('ｆｉｒｅ', table), 'kw-fire');
        assert.equal(getKeywordColor('炎', table), 'kw-fire');
    });

    it('該当がなければ null になる', () => {
        assert.equal(getKeywordColor('water', table), null);
    });
});

describe('searchTextForKeyword', () => {
    it('テキストからキーワード・別名を探す', () => {
        assert.equal(searchTextForKeyword('炎属性の攻撃', table), 'kw-fire');
        assert.equal(searchTextForKeyword('ice damage', table), 'kw-ice');
        assert.equal(searchTextForKeyword('無属性', table), null);
    });

    it('最長一致を優先する', () => {
        assert.equal(searchTextForKeyword('炎上した', table), 'kw-flamewar');
    });

    it('同じ長さなら出現位置が早いものを選ぶ', () => {
        assert.equal(searchTextForKeyword('氷と炎', table), 'kw-ice');
        assert.equal(searchTextForKeyword('炎と氷', table), 'kw-fire');
    });
});

describe('isHexColor', () => {
    it('#rgb / #rrggbb / #rrggbbaa のみ許可する', () => {
        assert.equal(isHexColor('#f00'), true);
        assert.equal(isHexColor('#ff0000'), true);
        assert.equal(isHexColor('#ff000080'), true);
        assert.equal(isHexColor('#ff00'), false);
        assert.equal(isHexColor('red'), false);
        assert.equal(isHexColor('#gg0000'), false);
    });
});
