import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
    parseAllowlist,
    checkLinks,
    formatLinkCheckReport,
} from '@lib/link-check';
import { extractAllWikiLinks } from '@lib/wikilink';

describe('parseAllowlist（リンク切れ許可リスト検証）', () => {
    it('正常な許可リストを通す', () => {
        const list = parseAllowlist({
            allow: [{ from: 'ja/guide/syntax', to: 'ページ名', note: '例示' }],
        });
        assert.deepEqual(list, [{ from: 'ja/guide/syntax', to: 'ページ名', note: '例示' }]);
        assert.deepEqual(parseAllowlist({ allow: [] }), []);
    });

    it('未知キー・形違い・重複はエラーになる', () => {
        assert.throws(() => parseAllowlist({ allow: [], extra: 1 }), /unknown key/);
        assert.throws(() => parseAllowlist({ allow: {} }), /must be an array/);
        assert.throws(
            () => parseAllowlist({ allow: [{ from: 'ja/a', to: 'b', foo: 1 }] }),
            /unknown key/
        );
        assert.throws(() => parseAllowlist({ allow: [{ from: '', to: 'b' }] }), /"from" is required/);
        assert.throws(
            () => parseAllowlist({ allow: [
                { from: 'ja/a', to: 'b' },
                { from: 'ja/a', to: 'b' },
            ] }),
            /duplicate/
        );
    });
});

describe('checkLinks（許可リスト照合）', () => {
    it('許可外・許可済み・不要項目を分ける', () => {
        const result = checkLinks(
            [
                { from: 'ja/a', to: '未作成' },
                { from: 'ja/b', to: '例示' },
            ],
            [
                { from: 'ja/b', to: '例示' },
                { from: 'ja/c', to: 'もう通る' },
            ]
        );
        assert.deepEqual(result.broken, [{ from: 'ja/a', to: '未作成' }]);
        assert.deepEqual(result.allowed, [{ from: 'ja/b', to: '例示' }]);
        assert.deepEqual(result.stale, [{ from: 'ja/c', to: 'もう通る' }]);
    });

    it('報告文にリンク元とリンク先が出る', () => {
        const report = formatLinkCheckReport(
            checkLinks([{ from: 'ja/a', to: '未作成' }], [])
        );
        assert.match(report, /ja\/a -> \[\[未作成\]\]/);
        assert.match(formatLinkCheckReport(checkLinks([], [])), /リンク切れはありません/);
    });
});

describe('extractAllWikiLinks（リンク切れ検査の抽出）', () => {
    const slugs = new Set(['ja/home']);
    const map = { home: 'home' };

    it('存在しないリンクも含めて返し、コード内・エスケープは除く', () => {
        const body = [
            '[[Home]] と [[未作成ページ]] と \\[[Home]]',
            '`[[コード内]]`',
            '```',
            '[[フェンス内]]',
            '```',
        ].join('\n');
        const links = extractAllWikiLinks(body, slugs, map);
        assert.deepEqual(
            links.map((l) => [l.target, l.exists]),
            [['Home', true], ['未作成ページ', false]]
        );
    });
});
