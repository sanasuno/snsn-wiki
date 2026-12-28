import assert from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';
import { mkdirSync, rmSync, utimesSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { loadDataJson, resetDataCache } from '@lib/data';

const dataDir = path.resolve(process.cwd(), 'src/data');
const prefix = '__test-data-';
const file = (name: string) => path.join(dataDir, `${prefix}${name}.json`);

before(() => {
    mkdirSync(dataDir, { recursive: true });
});

after(() => {
    for (const name of ['basic', 'later', 'broken', 'dir']) {
        rmSync(file(name), { recursive: true, force: true });
    }
    resetDataCache();
});

describe('loadDataJson', () => {
    it('JSONを読み込んで返す', () => {
        writeFileSync(file('basic'), '{"a":1,"nested":{"b":[1,2]}}');
        assert.deepEqual(loadDataJson(`${prefix}basic`), { a: 1, nested: { b: [1, 2] } });
    });

    it('存在しないファイルは null を返し、後から作れば読める', () => {
        assert.equal(loadDataJson(`${prefix}later`), null);
        writeFileSync(file('later'), '{"b":2}');
        assert.deepEqual(loadDataJson(`${prefix}later`), { b: 2 });
    });

    it('ファイルが更新されれば読み直す', () => {
        writeFileSync(file('basic'), '{"a":2}');
        const future = new Date(Date.now() + 60_000);
        utimesSync(file('basic'), future, future);
        assert.deepEqual(loadDataJson(`${prefix}basic`), { a: 2 });
    });

    it('戻り値は凍結されていて変更できない', () => {
        const data = loadDataJson<{ a: number }>(`${prefix}basic`);
        assert.ok(data);
        assert.throws(() => {
            data.a = 99;
        }, TypeError);
        assert.deepEqual(loadDataJson(`${prefix}basic`), { a: 2 });
    });

    it('src/data の外を指す名前はエラーになる', () => {
        assert.throws(() => loadDataJson('../site.config'), /must stay inside src\/data/);
        assert.throws(() => loadDataJson('/etc/passwd'), /must stay inside src\/data/);
    });

    it('壊れたJSONはパースエラーになる', () => {
        writeFileSync(file('broken'), '{oops');
        assert.throws(() => loadDataJson(`${prefix}broken`), /Failed to parse JSON/);
    });

    it('ディレクトリは読み込みエラーになる（パースエラーと区別する）', () => {
        mkdirSync(file('dir'), { recursive: true });
        assert.throws(() => loadDataJson(`${prefix}dir`), /Failed to read JSON/);
    });
});
