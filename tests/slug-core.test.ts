import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
    normalizeSlugLike,
    optionalRouteSlug,
    prefixedRouteSlug,
    routeSlug,
    slugify,
} from '@lib/slug-core';

describe('slugify', () => {
    it('NFKC正規化・小文字化・空白のハイフン化を行う', () => {
        assert.equal(slugify('  Foo  Bar '), 'foo-bar');
        assert.equal(slugify('ＡＢＣ'), 'abc');
    });

    it('日本語はそのまま残す', () => {
        assert.equal(slugify('サンブリンガー'), 'サンブリンガー');
    });
});

describe('normalizeSlugLike', () => {
    it('index は空スラッグになる', () => {
        assert.equal(normalizeSlugLike('index'), '');
        assert.equal(normalizeSlugLike('Index'), '');
    });

    it('末尾の /index を削除する', () => {
        assert.equal(normalizeSlugLike('development/index'), 'development');
        assert.equal(normalizeSlugLike('development/lib/slug'), 'development/lib/slug');
    });
});

describe('routeSlug', () => {
    it('空スラッグは代替名に置き換える（サフィックス付きルート対策）', () => {
        assert.equal(routeSlug('', 'index'), 'index');
        assert.equal(routeSlug('development', 'index'), 'development');
    });

    it('空スラッグでも undefined や空文字を返さない（CI #38 の再発防止）', () => {
        const param = routeSlug('', 'index');
        assert.notEqual(param, undefined);
        assert.notEqual(param, '');
    });
});

describe('optionalRouteSlug', () => {
    it('空スラッグは undefined（パラメータ省略）になる', () => {
        assert.equal(optionalRouteSlug(''), undefined);
        assert.equal(optionalRouteSlug('development'), 'development');
    });
});

describe('prefixedRouteSlug', () => {
    it('空スラッグはプレフィックスのみになる', () => {
        assert.equal(prefixedRouteSlug('wiki', ''), 'wiki');
        assert.equal(prefixedRouteSlug('wiki', 'development/lib'), 'wiki/development/lib');
    });
});
