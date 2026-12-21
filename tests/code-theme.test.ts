import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { describe, it } from 'node:test';

// Sätteri プロセッサの Shiki 出力は pre に .astro-code クラスが付かず
// data-language 属性だけが付く。テーマCSSのセレクタが実出力とずれる
// （ダークテーマでもコードブロックがライト配色のままになる）回帰を防ぐ。
const themeCss = readFileSync(new URL('../src/styles/theme.css', import.meta.url), 'utf8');

describe('コードブロックのテーマ切替', () => {
    it('ダークテーマの上書きが pre[data-language] に一致する', () => {
        assert.match(themeCss, /:root\[data-theme="dark"\] pre\[data-language\] \{[^}]*--shiki-dark-bg/);
        assert.match(themeCss, /:root\[data-theme="dark"\] pre\[data-language\] span \{[^}]*color: var\(--shiki-dark\)/);
        assert.ok(!/^[^/]*\.astro-code/m.test(themeCss.replace(/\/\*[\s\S]*?\*\//g, '')), '.astro-code セレクタは実出力に一致しない');
    });

    it('フォント装飾の二重テーマ変数を両テーマで適用する', () => {
        assert.match(themeCss, /--shiki-light-font-weight/);
        assert.match(themeCss, /--shiki-dark-font-weight/);
    });
});
