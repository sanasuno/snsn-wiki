import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
    decodePath,
    ensureTrailingSlash,
    getLocale,
    getNormalizedSlug,
    getRawSlug,
    removeTrailingSlash,
} from '@lib/path';

describe('getLocale / getRawSlug', () => {
    it('ページIDの先頭からロケールを取り出す', () => {
        assert.equal(getLocale('ja/development/lib/slug'), 'ja');
        assert.equal(getRawSlug('ja/development/lib/slug'), 'development/lib/slug');
    });

    it('ロケールで始まらないIDはエラーになる', () => {
        assert.throws(() => getLocale('xx/foo'), /Invalid id format/);
        assert.throws(() => getRawSlug('xx/foo'), /Invalid id format/);
    });
});

describe('getNormalizedSlug', () => {
    it('トップページは空スラッグになる', () => {
        assert.equal(getNormalizedSlug('ja/index'), '');
    });

    it('index 末尾と大文字・空白を正規化する', () => {
        assert.equal(getNormalizedSlug('ja/development/index'), 'development');
        assert.equal(getNormalizedSlug('ja/Foo Bar'), 'foo-bar');
    });
});

describe('スラッシュとデコード', () => {
    it('末尾スラッシュの付け外し', () => {
        assert.equal(removeTrailingSlash('/ja/wiki/'), '/ja/wiki');
        assert.equal(ensureTrailingSlash('/ja/wiki'), '/ja/wiki/');
        assert.equal(ensureTrailingSlash('/ja/wiki/'), '/ja/wiki/');
    });

    it('パーセントエンコードされたパスをデコードする', () => {
        assert.equal(decodePath('/ja/wiki/%E3%82%B5/'), '/ja/wiki/サ/');
        assert.throws(() => decodePath('/ja/wiki/%'), /Failed to decode path/);
    });
});
