import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { describe, it } from 'node:test';

/**
 * キーワード色とコントローラーボタン背景色のコントラスト固定。
 * ライトのキーワード色は背景 #f0f0f0、ダークは #1a1a1a、
 * ボタンは白文字に対して 4.5 以上を保つ。
 */
const read = (rel: string) => readFileSync(new URL(`../${rel}`, import.meta.url), 'utf8');

function luminance(hex: string): number {
    const h = hex.replace('#', '');
    const full = h.length === 3 ? [...h].map((c) => c + c).join('') : h;
    const rgb = [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16) / 255)
        .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
    return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
}

function contrast(a: string, b: string): number {
    const [la, lb] = [luminance(a), luminance(b)];
    return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

function colorsIn(css: string, pattern: RegExp): [string, string][] {
    return [...css.matchAll(pattern)].map((m) => [m[1], m[2]]);
}

describe('コントラスト比', () => {
    it('キーワード色（ライト）が背景 #f0f0f0 に対して 4.5 以上', () => {
        const css = read('src/styles/keyword-color.css');
        const light = css.split(':root[data-theme="dark"]')[0];
        const entries = colorsIn(light, /\.(kw-[a-z]+) \{ color: (#[0-9a-f]+); \}/g);
        assert.ok(entries.length >= 5, JSON.stringify(entries));
        for (const [name, color] of entries) {
            assert.ok(contrast(color, '#f0f0f0') >= 4.5, `${name} ${color}: ${contrast(color, '#f0f0f0')}`);
        }
    });

    it('キーワード色（ダーク）が背景 #1a1a1a に対して 4.5 以上', () => {
        const css = read('src/styles/keyword-color.css');
        const dark = css.slice(css.indexOf(':root[data-theme="dark"]'));
        const entries = colorsIn(dark, /\.(kw-[a-z]+) \{ color: (#[0-9a-f]+); \}/g);
        assert.ok(entries.length >= 5, JSON.stringify(entries));
        for (const [name, color] of entries) {
            assert.ok(contrast(color, '#1a1a1a') >= 4.5, `${name} ${color}: ${contrast(color, '#1a1a1a')}`);
        }
    });

    it('コントローラーボタン背景色が白文字に対して 4.5 以上', () => {
        const css = read('src/styles/controller.css');
        const entries = colorsIn(css, /\.(ctrl-btn--[a-z]+) \{ background-color: (#[0-9a-f]+); \}/g);
        assert.ok(entries.length >= 7, JSON.stringify(entries));
        for (const [name, color] of entries) {
            assert.ok(contrast('#ffffff', color) >= 4.5, `${name} ${color}: ${contrast('#ffffff', color)}`);
        }
    });
});
