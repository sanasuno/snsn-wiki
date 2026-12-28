/**
 * @lib/kbd.ts
 * キー表記（Ctrl+Shift+P など）のパースライブラリ
 *
 * 仕様:
 * - キーは '+' 区切り。前後の空白は無視する。
 * - '++' はキー名中のリテラルな '+'（例: 'Ctrl++' は「Ctrl+」という1キー）。
 * - '+' キー自体を組み合わせに入れる場合は 'Ctrl+ ++' と書く。
 * - 文字列全体が '+' の場合は '+' キー1つとして扱う。
 */

/**
 * キー表記をキー名の配列に分解する関数
 * @param keys キー表記（例: 'Ctrl+Shift+P'）
 * @returns キー名の配列（空文字列なら空配列）
 */
export function parseKeys(keys: string): string[] {
    if (keys.trim() === '+') return ['+'];
    return keys
        .replace(/\+\+/g, '\x00')
        .split('+')
        .map((key) => key.replace(/\x00/g, '+').trim())
        .filter(Boolean);
}
