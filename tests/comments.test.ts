import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
    commentTerm,
    giscusLang,
    resolveComments,
    validateCommentsConfig,
    type CommentsConfig,
} from '@lib/comments';

const STABLE_ID = 'fb3a7d11-9c5a-4e49-83ae-a4c0c31f0bc8';
const GISCUS: CommentsConfig = {
    provider: 'giscus',
    repo: 'owner/name',
    repoId: 'R_kgDOexample',
    category: 'Comments',
    categoryId: 'DIC_kwDOexample',
};

describe('validateCommentsConfig', () => {
    it('none / custom はそのまま通る', () => {
        validateCommentsConfig({ provider: 'none' });
        validateCommentsConfig({ provider: 'custom' });
    });

    it('giscus の必須値欠落は例外になる', () => {
        assert.throws(
            () => validateCommentsConfig({ ...GISCUS, repoId: '' } as CommentsConfig),
            /repoId/,
        );
        assert.throws(
            () => validateCommentsConfig({ provider: 'giscus' } as CommentsConfig),
            /repo, repoId, category, categoryId/,
        );
    });

    it('repo が owner/name 形式でなければ例外になる', () => {
        assert.throws(
            () => validateCommentsConfig({ ...GISCUS, repo: 'name-only' }),
            /owner\/name/,
        );
    });

    it('未知の provider は例外になる', () => {
        assert.throws(
            () => validateCommentsConfig({ provider: 'disqus' } as unknown as CommentsConfig),
            /unknown comments\.provider/,
        );
    });
});

describe('resolveComments', () => {
    it('none では stableId が無くても何も描画しない', () => {
        assert.deepEqual(
            resolveComments({ provider: 'none' }, undefined, 'ja'),
            { kind: 'none' },
        );
    });

    it('giscus は term が stableId:locale になり slug に依存しない', () => {
        const resolved = resolveComments(GISCUS, STABLE_ID, 'ja', 'ja/about');
        assert.equal(resolved.kind, 'giscus');
        if (resolved.kind === 'giscus') {
            assert.equal(resolved.term, `${STABLE_ID}:ja`);
            assert.equal(resolved.lang, 'ja');
            assert.equal(resolved.reactionsEnabled, true);
        }
    });

    it('ロケールごとに term が分かれ、eo のUI言語は en に落ちる', () => {
        assert.equal(commentTerm(STABLE_ID, 'en'), `${STABLE_ID}:en`);
        assert.equal(giscusLang('eo'), 'en');
        assert.equal(giscusLang('en'), 'en');
    });

    it('custom も stableId と term を受け取る', () => {
        assert.deepEqual(
            resolveComments({ provider: 'custom' }, STABLE_ID, 'en'),
            { kind: 'custom', stableId: STABLE_ID, term: `${STABLE_ID}:en` },
        );
    });

    it('コメント有効で stableId が無い／形式不正なら例外になる', () => {
        assert.throws(
            () => resolveComments(GISCUS, undefined, 'ja', 'ja/about'),
            /stableId is missing/,
        );
        assert.throws(
            () => resolveComments({ provider: 'custom' }, 'not-a-uuid', 'ja'),
            /stableId is missing/,
        );
    });

    it('reactionsEnabled: false を尊重する', () => {
        const resolved = resolveComments(
            { ...GISCUS, reactionsEnabled: false }, STABLE_ID, 'ja',
        );
        assert.equal(resolved.kind === 'giscus' && resolved.reactionsEnabled, false);
    });
});

describe('validateCommentsConfig（未知キー）', () => {
    it('provider ごとの未知キーはエラーになる', () => {
        assert.throws(
            () => validateCommentsConfig({ provider: 'none', repo: 'owner/name' } as CommentsConfig),
            /unknown key "repo" for provider "none"/,
        );
        assert.throws(
            () => validateCommentsConfig({ ...GISCUS, theme: 'dark' } as CommentsConfig),
            /unknown key "theme" for provider "giscus"/,
        );
    });

    it('reactionsEnabled が真偽値でなければエラーになる', () => {
        assert.throws(
            () => validateCommentsConfig({ ...GISCUS, reactionsEnabled: 'yes' } as unknown as CommentsConfig),
            /reactionsEnabled must be a boolean/,
        );
    });
});
