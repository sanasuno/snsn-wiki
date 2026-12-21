import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { getRecentPages } from '@lib/recent';

const page = (title: string, date?: string, updated?: string) => ({
    data: {
        title,
        date: date ? new Date(date) : undefined,
        updated: updated ? new Date(updated) : undefined,
    },
});

describe('getRecentPages', () => {
    it('updated を優先し、新しい順に並べる', () => {
        const result = getRecentPages([
            page('古い', '2026-01-01', '2026-02-01'),
            page('新しい', '2026-03-01'),
            page('中間', '2026-01-15', '2026-02-15'),
        ], 10);
        assert.deepEqual(result.map((r) => r.page.data.title), ['新しい', '中間', '古い']);
        assert.equal(result[2].date.toISOString().slice(0, 10), '2026-02-01');
    });

    it('日付の無いページは除外する', () => {
        const result = getRecentPages([page('日付なし'), page('日付あり', '2026-01-01')], 10);
        assert.deepEqual(result.map((r) => r.page.data.title), ['日付あり']);
    });

    it('同日はタイトル順で安定し、limit で切る', () => {
        const result = getRecentPages([
            page('b', '2026-01-01'),
            page('a', '2026-01-01'),
            page('c', '2026-01-01'),
        ], 2);
        assert.deepEqual(result.map((r) => r.page.data.title), ['a', 'b']);
    });

    it('limit が 0 以下なら空になる', () => {
        assert.deepEqual(getRecentPages([page('a', '2026-01-01')], 0), []);
    });
});
