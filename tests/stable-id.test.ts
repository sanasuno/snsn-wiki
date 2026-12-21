import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
    checkStableIdImmutability,
    findStableIdProblems,
    insertStableId,
    parseStableId,
    parseStableIdLedger,
} from '../scripts/stable-id-lib.mjs';

const ID_A = 'aaaaaaaa-1111-4111-8111-111111111111';
const ID_B = 'bbbbbbbb-2222-4222-8222-222222222222';
const ID_C = 'cccccccc-3333-4333-8333-333333333333';

const entry = (path: string, locale: string, value?: string) => ({
    path,
    locale,
    present: value !== undefined,
    value,
    count: value === undefined ? 0 : 1,
});

describe('parseStableId / insertStableId', () => {
    it('frontmatter 末尾の stableId を読む', () => {
        const text = `---\ntitle: x\nstableId: ${ID_A}\n---\nbody\n`;
        assert.deepEqual(parseStableId(text), { present: true, value: ID_A, count: 1 });
    });

    it('本文中の stableId: は読まない', () => {
        const text = `---\ntitle: x\n---\nstableId: ${ID_A}\n`;
        assert.equal(parseStableId(text).present, false);
    });

    it('無いファイルにだけ末尾へ挿入し、既存値は上書きしない', () => {
        const text = '---\ntitle: x\n---\nbody\n';
        const inserted = insertStableId(text, ID_A);
        assert.equal(inserted, `---\ntitle: x\nstableId: ${ID_A}\n---\nbody\n`);
        assert.equal(insertStableId(inserted!, ID_B), null);
    });

    it('frontmatter が無ければ挿入しない', () => {
        assert.equal(insertStableId('body\n', ID_A), null);
    });
});

describe('findStableIdProblems（静的検査）', () => {
    it('同一ロケール内の重複を落とす', () => {
        const problems = findStableIdProblems([
            entry('ja/a.md', 'ja', ID_A),
            entry('ja/b.md', 'ja', ID_A),
        ], new Set());
        assert.equal(problems.length, 1);
        assert.match(problems[0], /重複/);
    });

    it('ロケール間の同一 stableId は翻訳版の共有として許容する', () => {
        const problems = findStableIdProblems([
            entry('ja/a.md', 'ja', ID_A),
            entry('en/a.md', 'en', ID_A),
            entry('eo/a.md', 'eo', ID_A),
        ], new Set());
        assert.deepEqual(problems, []);
    });

    it('UUID形式でない値を落とす', () => {
        const problems = findStableIdProblems([
            entry('ja/a.md', 'ja', 'my-page-id'),
        ], new Set());
        assert.equal(problems.length, 1);
        assert.match(problems[0], /UUID形式/);
    });

    it('廃止IDの再利用を落とす', () => {
        const problems = findStableIdProblems([
            entry('ja/a.md', 'ja', ID_A),
        ], new Set([ID_A]));
        assert.equal(problems.length, 1);
        assert.match(problems[0], /再利用/);
    });

    it('未付与は静的検査では落とさない', () => {
        assert.deepEqual(
            findStableIdProblems([entry('ja/a.md', 'ja')], new Set()),
            [],
        );
    });
});

describe('parseStableIdLedger', () => {
    it('retired / changed 行を読み、changed の旧IDも廃止扱いにする', () => {
        const ledger = parseStableIdLedger([
            '# 台帳',
            `- retired: ${ID_A} （ページ削除、2026-12-21）`,
            `- changed: ${ID_B} -> ${ID_C} （重複解消、2026-12-21）`,
            '通常の文章中の ' + ID_C + ' は対象外',
        ].join('\n'));
        assert.equal(ledger.retired.has(ID_A), true);
        assert.equal(ledger.retired.has(ID_B), true);
        assert.equal(ledger.changed.get(ID_B), ID_C);
    });
});

describe('checkStableIdImmutability（差分検査）', () => {
    const ledger = parseStableIdLedger('');

    it('存続ページの stableId 変更を落とす', () => {
        const { problems } = checkStableIdImmutability(
            new Map([['ja/a.md', ID_A]]),
            new Map([['ja/a.md', ID_B]]),
            ledger,
        );
        assert.equal(problems.length, 1);
        assert.match(problems[0], /変更/);
    });

    it('存続ページの stableId 削除を落とす', () => {
        const { problems } = checkStableIdImmutability(
            new Map([['ja/a.md', ID_A]]),
            new Map([['ja/a.md', undefined]]),
            ledger,
        );
        assert.equal(problems.length, 1);
        assert.match(problems[0], /削除/);
    });

    it('リネーム（パス変更＋stableId不変）は許容する', () => {
        const { problems, warnings } = checkStableIdImmutability(
            new Map([['ja/old.md', ID_A]]),
            new Map([['ja/new.md', ID_A]]),
            ledger,
        );
        assert.deepEqual(problems, []);
        assert.deepEqual(warnings, []);
    });

    it('2ページの stableId 入れ替えを落とす', () => {
        const { problems } = checkStableIdImmutability(
            new Map([['ja/a.md', ID_A], ['ja/b.md', ID_B]]),
            new Map([['ja/a.md', ID_B], ['ja/b.md', ID_A]]),
            ledger,
        );
        assert.equal(problems.length, 2);
    });

    it('台帳の changed 行がある変更だけ通す', () => {
        const withLedger = parseStableIdLedger(`- changed: ${ID_A} -> ${ID_B} （理由）`);
        const { problems } = checkStableIdImmutability(
            new Map([['ja/a.md', ID_A]]),
            new Map([['ja/a.md', ID_B]]),
            withLedger,
        );
        assert.deepEqual(problems, []);
    });

    it('新規付与と新規ページは許容する', () => {
        const { problems, warnings } = checkStableIdImmutability(
            new Map([['ja/a.md', undefined]]),
            new Map([['ja/a.md', ID_A], ['ja/b.md', ID_B]]),
            ledger,
        );
        assert.deepEqual(problems, []);
        assert.deepEqual(warnings, []);
    });

    it('ページ削除は警告に留め、retired 追記を促す', () => {
        const { problems, warnings } = checkStableIdImmutability(
            new Map([['ja/a.md', ID_A]]),
            new Map(),
            ledger,
        );
        assert.deepEqual(problems, []);
        assert.equal(warnings.length, 1);
        assert.match(warnings[0], /retired/);
    });
});
