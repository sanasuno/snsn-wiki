import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
    getCategory,
    getCategoryArray,
    getChildCategory,
    matchCategory,
    translateCategory,
    translateCategoryPath,
} from '@lib/category';

describe('getCategoryArray / getCategory', () => {
    it('ページIDからカテゴリ階層を作る', () => {
        assert.deepEqual(getCategoryArray('ja/development/lib/slug'), [
            'development',
            'development/lib',
        ]);
        assert.equal(getCategory('ja/development/lib/slug'), 'development/lib');
    });

    it('サブページは親ページIDに解決してから渡す', () => {
        // getCategoryId（@lib/pages）が親ページIDに解決する前提のAPI
        assert.deepEqual(getCategoryArray('ja/development/lib/slug'), [
            'development',
            'development/lib',
        ]);
    });

    it('トップページのカテゴリは空文字になる', () => {
        assert.deepEqual(getCategoryArray('ja/index'), []);
        assert.equal(getCategory('ja/index'), '');
    });
});

describe('matchCategory', () => {
    it('自身と配下に一致する', () => {
        assert.equal(matchCategory('development/lib', 'development'), true);
        assert.equal(matchCategory('development', 'development'), true);
        assert.equal(matchCategory('development', ''), true);
    });

    it('名前の前方一致だけでは一致しない', () => {
        assert.equal(matchCategory('development2', 'development'), false);
        assert.equal(matchCategory('development', 'development/lib'), false);
    });
});

describe('getChildCategory', () => {
    it('親の直下の子カテゴリを返す', () => {
        assert.equal(getChildCategory('development/lib/slug', 'development'), 'development/lib');
        assert.equal(getChildCategory('development/lib', ''), 'development');
    });

    it('同一カテゴリや配下でない場合は null', () => {
        assert.equal(getChildCategory('development', 'development'), null);
        assert.equal(getChildCategory('other/lib', 'development'), null);
    });
});

describe('translateCategory / translateCategoryPath', () => {
    it('翻訳キーがない場合は末尾の要素をそのまま返す', () => {
        assert.equal(translateCategory('zzz', 'ja'), 'zzz');
        assert.equal(translateCategoryPath('zzz/yyy', 'ja'), 'zzz / yyy');
    });
});
