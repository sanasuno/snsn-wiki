import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { prefixBase } from '@lib/prefix-base';
import { resolveIncludeTarget } from '@lib/include';
import { resetCache } from '@lib/slug';

function apply(base: string | undefined, tagName: string, url: string): string {
    const plugin = prefixBase(base) as {
        element: { visit: (node: never, ctx: never) => void };
    };
    const key = tagName === 'a' ? 'href' : 'src';
    const node = { tagName, properties: { [key]: url } };
    const ctx = {
        setField: (n: typeof node, _field: string, value: Record<string, string>) => {
            n.properties = value as typeof node.properties;
        },
    };
    plugin.element.visit(node as never, ctx as never);
    return node.properties[key];
}

describe('prefixBase', () => {
    it('ルート相対URLにbaseを付ける', () => {
        assert.equal(apply('/snsn-wiki', 'a', '/ja/wiki/guide/'), '/snsn-wiki/ja/wiki/guide/');
        assert.equal(apply('/snsn-wiki', 'img', '/img/x.png'), '/snsn-wiki/img/x.png');
    });

    it('付与済み・外部・プロトコル相対・相対はそのまま', () => {
        assert.equal(apply('/snsn-wiki', 'a', '/snsn-wiki/ja/'), '/snsn-wiki/ja/');
        assert.equal(apply('/snsn-wiki', 'a', '/snsn-wiki'), '/snsn-wiki');
        assert.equal(apply('/snsn-wiki', 'a', 'https://example.com/'), 'https://example.com/');
        assert.equal(apply('/snsn-wiki', 'a', '//example.com/x'), '//example.com/x');
        assert.equal(apply('/snsn-wiki', 'a', 'relative/path'), 'relative/path');
        assert.equal(apply('/snsn-wiki', 'a', '#anchor'), '#anchor');
    });

    it('baseが空なら何もしない', () => {
        assert.equal(apply('', 'a', '/ja/'), '/ja/');
        assert.equal(apply(undefined, 'a', '/ja/'), '/ja/');
    });
});

describe('resolveIncludeTarget（ロケールフォールバック）', () => {
    it('希望ロケールに無い記事を他ロケールから取り込める', () => {
        const fixture = path.resolve(
            process.cwd(),
            'src/content/wiki/eo/include-fallback-fixture.md'
        );
        fs.writeFileSync(
            fixture,
            '---\ntitle: Fixture\n---\nfixture body\n',
            'utf-8'
        );
        try {
            resetCache();
            const target = resolveIncludeTarget('include-fallback-fixture', 'ja');
            assert.equal(target?.locale, 'eo');
            assert.match(target?.body ?? '', /fixture body/);
        } finally {
            fs.unlinkSync(fixture);
            resetCache();
        }
    });

    it('存在しない記事は null', () => {
        assert.equal(resolveIncludeTarget('no-such-article-xyz', 'ja'), null);
    });
});
