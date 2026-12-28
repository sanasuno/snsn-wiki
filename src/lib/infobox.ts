/**
 * @lib/infobox.ts
 * Infoboxコンポーネント用データの解決・検証ライブラリ
 *
 * JSONの形が想定と違う場合は、公開ページにエラー文言を出すのではなく
 * 例外を投げてビルドを落とす（コメント設定の検証と同じ方針）。
 */

export interface InfoboxField {
    label: string;
    value: string;
}

export interface InfoboxData {
    title?: string;
    image?: string;
    body?: string;
    fields?: InfoboxField[];
}

function isRecord(value: unknown): value is Record<string, unknown> {
    return value !== null && typeof value === 'object' && !Array.isArray(value);
}

/**
 * フィールド値を表示用文字列に変換する関数
 * 文字列・数値・真偽値はそのまま、スカラーの配列はカンマ区切りにする。
 * null / undefined は「表示しない」として null を返す。
 * ネストしたオブジェクトは想定外として例外を投げる。
 * @param value 変換する値
 * @param context エラーメッセージ用の文脈（ファイル名とキー）
 * @returns 表示用文字列、表示しない場合は null
 */
export function formatInfoboxValue(value: unknown, context: string): string | null {
    if (value === null || value === undefined) return null;
    if (typeof value === 'string') return value;
    if (typeof value === 'number' || typeof value === 'boolean') return String(value);
    if (Array.isArray(value)) {
        const parts = value.map((item) => formatInfoboxValue(item, context));
        return parts.filter((part) => part !== null).join(', ');
    }
    throw new Error(`[infobox] ${context}: nested object cannot be shown as a field value`);
}

function optionalString(
    record: Record<string, unknown>,
    key: string,
    context: string
): string | undefined {
    const value = record[key];
    if (value === undefined) return undefined;
    if (typeof value !== 'string') {
        throw new Error(`[infobox] ${context}: "${key}" must be a string`);
    }
    return value;
}

/**
 * オブジェクト形式のJSON（{ title, image, body, fields }）を検証する関数
 * @param record 検証するオブジェクト
 * @param context エラーメッセージ用の文脈（ファイル名）
 * @returns 検証済みデータ
 */
const OBJECT_KEYS = new Set(['title', 'image', 'body', 'fields']);

function fromObject(record: Record<string, unknown>, context: string): InfoboxData {
    for (const key of Object.keys(record)) {
        if (!OBJECT_KEYS.has(key)) {
            throw new Error(
                `[infobox] ${context}: unknown key "${key}" (allowed: title, image, body, fields)`
            );
        }
    }
    const data: InfoboxData = {
        title: optionalString(record, 'title', context),
        image: optionalString(record, 'image', context),
        body: optionalString(record, 'body', context),
    };

    if (record.fields !== undefined) {
        if (!Array.isArray(record.fields)) {
            throw new Error(`[infobox] ${context}: "fields" must be an array`);
        }
        data.fields = record.fields.map((field, index) => {
            if (isRecord(field)) {
                for (const key of Object.keys(field)) {
                    if (key !== 'label' && key !== 'value') {
                        throw new Error(
                            `[infobox] ${context}: fields[${index}] has unknown key "${key}" (allowed: label, value)`
                        );
                    }
                }
            }
            if (!isRecord(field) || typeof field.label !== 'string') {
                throw new Error(
                    `[infobox] ${context}: fields[${index}] must be { label: string, value: ... }`
                );
            }
            const value = formatInfoboxValue(field.value, `${context} fields[${index}]`);
            return { label: field.label, value: value ?? '' };
        });
    }

    return data;
}

/**
 * 配列形式のJSONから id の要素を取り出す関数
 * name は title、image / body はそのまま、それ以外のキーは fields になる。
 * id は文字列化して比較するため、JSON側が数値でもよい。
 * @param items 配列形式のJSON
 * @param id 取り出す要素のid
 * @param context エラーメッセージ用の文脈（ファイル名）
 * @returns 変換済みデータ
 */
function fromArray(items: unknown[], id: string, context: string): InfoboxData {
    // 配列全体を検証する（参照されない要素の重複id・形崩れもタイプミスとして落とす）
    const seenIds = new Set<string>();
    items.forEach((item, index) => {
        if (!isRecord(item) || (typeof item.id !== 'string' && typeof item.id !== 'number')) {
            throw new Error(`[infobox] ${context}: items[${index}] must be an object with a string/number "id"`);
        }
        const itemId = String(item.id);
        if (seenIds.has(itemId)) {
            throw new Error(`[infobox] ${context}: duplicate id "${itemId}"`);
        }
        seenIds.add(itemId);
    });
    const found = items.find(
        (item) => isRecord(item) && item.id !== undefined && String(item.id) === id
    );
    if (!isRecord(found)) {
        throw new Error(`[infobox] ${context}: item not found: id = ${id}`);
    }

    const fields: InfoboxField[] = [];
    for (const [key, value] of Object.entries(found)) {
        if (key === 'id' || key === 'name' || key === 'image' || key === 'body') continue;
        const formatted = formatInfoboxValue(value, `${context} "${key}"`);
        if (formatted !== null) fields.push({ label: key, value: formatted });
    }

    return {
        title: optionalString(found, 'name', context),
        image: optionalString(found, 'image', context),
        body: optionalString(found, 'body', context),
        fields,
    };
}

/**
 * loadDataJson の結果を InfoboxData に解決する関数
 * @param json loadDataJson の戻り値（null はファイル無し）
 * @param src 読み込んだファイル名（拡張子なし、エラーメッセージ用）
 * @param id 配列形式の場合に取り出す要素のid
 * @returns 解決済みデータ
 */
export function resolveInfoboxData(json: unknown, src: string, id?: string): InfoboxData {
    const context = `src/data/${src}.json`;
    if (json === null || json === undefined) {
        throw new Error(`[infobox] JSON file not found: ${context}`);
    }
    if (Array.isArray(json)) {
        if (!id) {
            throw new Error(`[infobox] ${context} is an array; "id" is required`);
        }
        return fromArray(json, id, context);
    }
    if (isRecord(json)) {
        if (id) {
            throw new Error(`[infobox] ${context} is an object; "id" must not be specified`);
        }
        return fromObject(json, context);
    }
    throw new Error(`[infobox] ${context}: top level must be an object or an array`);
}
