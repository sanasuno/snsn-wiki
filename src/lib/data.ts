/**
 * @lib/data.ts
 * src/data 配下のJSONファイルを読み込むライブラリ
 *
 * ビルド時（サーバー側）専用。クライアント側スクリプトから import しないこと。
 * ファイル名が固定の場合は `@data/x.json` の直接 import のほうが単純で、
 * このライブラリは「ファイル名が動的」「ファイルが無くてもよい」場合に使う。
 */
import { readFileSync, statSync } from 'node:fs';
import path from 'node:path';

// データファイルを配置するディレクトリの設定
const DATA_DIR = path.resolve(process.cwd(), 'src/data');

interface CacheEntry {
    mtimeMs: number;
    data: unknown;
}

const cache = new Map<string, CacheEntry>();

/**
 * 読み込んだデータを再帰的に凍結する関数
 * キャッシュした参照をそのまま返すため、呼び出し側の変更が
 * 他のページへ波及しないようにする
 * @param value 凍結する値
 * @returns 凍結した値
 */
function deepFreeze<T>(value: T): T {
    if (value !== null && typeof value === 'object') {
        for (const child of Object.values(value)) {
            deepFreeze(child);
        }
        Object.freeze(value);
    }
    return value;
}

/**
 * src/data/<name>.json を読み込む関数
 * ファイルが存在しない場合は null を返す。
 * 読み込み結果はキャッシュされるが、ファイルの更新時刻が変われば読み直すため、
 * dev中にJSONを編集・新規作成しても反映される。
 * 戻り値は凍結済みで、変更できない。型 T の妥当性は検証しないため、
 * 必要な場合は呼び出し側で検証すること。
 * @param name 拡張子を除いたファイル名（サブディレクトリ可、src/data の外は不可）
 * @returns パースしたJSON、ファイルが無ければ null
 */
export function loadDataJson<T = unknown>(name: string): T | null {
    const p = path.resolve(DATA_DIR, `${name}.json`);

    // src/data の外を指す名前（../ など）はプログラミングエラーとして弾く
    if (!p.startsWith(DATA_DIR + path.sep)) {
        throw new Error(`[data] name must stay inside src/data: ${name}`);
    }

    // 更新時刻の確認。存在しないファイルはキャッシュせず null を返す
    let mtimeMs: number;
    try {
        mtimeMs = statSync(p).mtimeMs;
    } catch (error) {
        if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
            cache.delete(p);
            return null;
        }
        throw new Error(`[data] Failed to stat JSON: ${p}`, { cause: error });
    }

    // キャッシュ確認（更新時刻が一致する場合のみ使う）
    const cached = cache.get(p);
    if (cached && cached.mtimeMs === mtimeMs) {
        return cached.data as T;
    }

    // JSON読み込み（読み込みエラーとパースエラーを区別する）
    let text: string;
    try {
        text = readFileSync(p, 'utf-8');
    } catch (error) {
        if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
            cache.delete(p);
            return null;
        }
        throw new Error(`[data] Failed to read JSON: ${p}`, { cause: error });
    }

    let data: unknown;
    try {
        data = JSON.parse(text);
    } catch (error) {
        throw new Error(`[data] Failed to parse JSON: ${p}`, { cause: error });
    }

    // キャッシュ保存
    cache.set(p, { mtimeMs, data: deepFreeze(data) });

    return data as T;
}

/**
 * キャッシュを破棄する関数
 * 通常は更新時刻の確認で足りるが、テストや明示的な再読み込みに使う
 */
export function resetDataCache(): void {
    cache.clear();
}
