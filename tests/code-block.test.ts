import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { markdownToHtml } from 'satteri';

import { codeBlockHeader, languageLabel } from '@lib/code-block';
import { sanitizeRawHtml } from '@lib/sanitize';

// 本番と同じ順序（サニタイザ → コードブロックヘッダー）で描画する
function render(markdown: string): string {
    const result = markdownToHtml(markdown, {
        hastPlugins: [...sanitizeRawHtml(), codeBlockHeader()],
        features: { rawHtml: true },
    });
    return (result as { html: string }).html;
}

describe('コードブロックの言語名表示', () => {
    it('言語IDを表示名に変換し、言語指定なし相当は表示しない', () => {
        assert.equal(languageLabel('ts'), 'TypeScript');
        assert.equal(languageLabel('sh'), 'Shell');
        assert.equal(languageLabel('astro'), 'Astro');
        assert.equal(languageLabel('unknown-lang'), 'unknown-lang');
        assert.equal(languageLabel('plaintext'), undefined);
        assert.equal(languageLabel('text'), undefined);
        assert.equal(languageLabel(''), undefined);
        assert.equal(languageLabel(undefined), undefined);
    });

    it('言語指定ありのコードブロックにヘッダーと言語名・コピーボタンが付く', () => {
        const html = render('```ts\nconst x = 1;\n```');
        assert.match(html, /<div class="code-block has-lang">/);
        assert.match(html, /<span class="code-block-lang">TypeScript<\/span>/);
        assert.match(html, /<button type="button" class="code-block-copy"><\/button>/);
        assert.match(html, /const x = 1;/);
    });

    it('言語指定なしでは言語名を表示せず、コピーボタンだけ付く', () => {
        const html = render('```\nplain\n```');
        assert.match(html, /<div class="code-block">/);
        assert.ok(!html.includes('code-block-lang'));
        assert.match(html, /class="code-block-copy"/);
    });

    it('本文中の生HTMLの button はサニタイザで落ち、コード側のボタンだけ残る', () => {
        const html = render('<button onclick="alert(1)">x</button>\n\n```js\n1;\n```');
        assert.ok(!html.includes('onclick'));
        assert.equal(html.match(/<button/g)?.length, 1);
        assert.match(html, /class="code-block-copy"/);
    });

    it('生HTMLの pre の data-language が表示名に使われ、値はエスケープされる', () => {
        const html = render('<pre data-language="ts">code</pre>');
        assert.match(html, /<span class="code-block-lang">TypeScript<\/span>/);

        // 言語IDらしくない値は言語名として表示しない
        const evil = render('<pre data-language="x&lt;script&gt;">code</pre>');
        assert.ok(!evil.includes('code-block-lang'));
    });
});
