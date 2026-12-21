import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';

// src/ で使われている Font Awesome アイコン・ユーティリティが、生成物の
// src/styles/fontawesome-subset.css にすべて含まれていることを固定する。
// アイコンを追加して scripts/subset-fontawesome.py の再実行を忘れると、
// ここで落ちる（生成スクリプトの走査規則と対になる）。

const SRC_DIR = fileURLToPath(new URL('../src/', import.meta.url));
const SUBSET_CSS_PATH = fileURLToPath(
    new URL('../src/styles/fontawesome-subset.css', import.meta.url),
);
const SCAN_EXTS = new Set(['.astro', '.ts', '.tsx', '.js', '.mdx', '.md', '.html']);
const BASE_CLASSES = new Set([
    'fa',
    'fas',
    'far',
    'fab',
    'fa-solid',
    'fa-regular',
    'fa-brands',
    'fa-classic',
]);
// scripts/subset-fontawesome.py の UTILITY_CLASSES と同じ一覧
const UTILITY_CLASSES = [
    'fa-1x', 'fa-2x', 'fa-3x', 'fa-4x', 'fa-5x', 'fa-6x', 'fa-7x', 'fa-8x',
    'fa-9x', 'fa-10x', 'fa-2xs', 'fa-xs', 'fa-sm', 'fa-lg', 'fa-xl', 'fa-2xl',
    'fa-fw', 'fa-width-auto', 'fa-width-fixed', 'fa-ul', 'fa-li', 'fa-border',
    'fa-pull-left', 'fa-pull-right', 'fa-inverse', 'fa-stack', 'fa-stack-1x',
    'fa-stack-2x', 'fa-spin', 'fa-spin-reverse', 'fa-spin-pulse', 'fa-pulse',
    'fa-beat', 'fa-fade', 'fa-beat-fade', 'fa-bounce', 'fa-flip', 'fa-shake',
    'fa-rotate-90', 'fa-rotate-180', 'fa-rotate-270', 'fa-flip-horizontal',
    'fa-flip-vertical', 'fa-flip-both', 'fa-sr-only', 'fa-sr-only-focusable',
    'fa-wag', 'fa-swing', 'fa-buzz', 'fa-jello', 'fa-float',
];

function scanSources(): { icons: Set<string>; utilities: Set<string> } {
    const icons = new Set<string>();
    const utilities = new Set<string>();
    const iconUseRe = /\b(?:fas|far|fa-solid|fa-regular)\s+(fa-[a-z0-9-]+)/g;
    // classList.toggle('fa-xmark') のような単独クラス文字列も対象
    const standaloneIconRe = /['"](fa-[a-z0-9-]+)['"]/g;
    const utilityRe = new RegExp(`\\b(${UTILITY_CLASSES.join('|')})\\b`, 'g');
    for (const entry of readdirSync(SRC_DIR, { recursive: true })) {
        const name = String(entry);
        const dot = name.lastIndexOf('.');
        if (dot === -1 || !SCAN_EXTS.has(name.slice(dot))) continue;
        const text = readFileSync(`${SRC_DIR}${name}`, 'utf-8');
        for (const match of text.matchAll(iconUseRe)) icons.add(match[1]);
        for (const match of text.matchAll(standaloneIconRe)) {
            if (!UTILITY_CLASSES.includes(match[1]) && !BASE_CLASSES.has(match[1])) {
                icons.add(match[1]);
            }
        }
        for (const match of text.matchAll(utilityRe)) utilities.add(match[1]);
    }
    return { icons, utilities };
}

const subsetCss = readFileSync(SUBSET_CSS_PATH, 'utf-8');
const { icons, utilities } = scanSources();
const regenerateHint =
    'python3 scripts/subset-fontawesome.py . . を実行して生成物を差し替えてください';

describe('Font Awesome サブセット', () => {
    it('src/ で使うアイコンがすべてサブセットCSSにある', () => {
        assert.ok(icons.size > 0, 'アイコン使用が1件も見つからない（走査の不具合）');
        const missing = [...icons]
            .filter((name) => !new RegExp(`\\.${name}\\s*\\{\\s*--fa:`).test(subsetCss))
            .sort();
        assert.deepEqual(missing, [], `サブセットにないアイコン: ${missing.join(', ')}。${regenerateHint}`);
    });

    it('src/ で使うユーティリティがすべてサブセットCSSにある', () => {
        const missing = [...utilities]
            .filter((name) => !new RegExp(`\\.${name}(?![a-z0-9-])`).test(subsetCss))
            .sort();
        assert.deepEqual(missing, [], `サブセットにないユーティリティ: ${missing.join(', ')}。${regenerateHint}`);
    });
});
