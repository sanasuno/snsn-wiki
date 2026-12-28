/**
 * @lib/code-block.ts
 * コードブロックに言語名とコピーボタンのヘッダーを付ける Sätteri hast プラグイン
 * ※ astro.config.ts から読み込まれるため、エイリアス import 禁止
 *
 * Shiki ハイライト済みの pre（data-language 属性あり）と、ハイライトなしの
 * pre（トーク投稿など。code の language-* クラスから言語を取る）の両方を
 * div.code-block で包み、ヘッダー（言語名＋コピーボタン）を付ける。
 * サニタイザは button を落とすため、必ず sanitizeRawHtml() の後段に置く。
 * コピーボタンは JS（@scripts/code-block）が有効化するまで CSS で隠すので、
 * JS 無効時でも言語名とコード自体は読める。
 */
import type { HastPluginDefinition } from 'satteri';

/** ヘッダー構築用の最小限の hast 要素型 */
type HastElement = {
    type: 'element';
    tagName: string;
    properties: Record<string, string | string[]>;
    children: (HastElement | { type: 'text'; value: string })[];
};

/** 言語ID → 表示名。無いものは言語IDをそのまま表示する */
const LANGUAGE_LABELS: Record<string, string> = {
    astro: 'Astro',
    bash: 'Bash',
    c: 'C',
    cjs: 'JavaScript',
    cpp: 'C++',
    csharp: 'C#',
    css: 'CSS',
    diff: 'Diff',
    go: 'Go',
    html: 'HTML',
    java: 'Java',
    js: 'JavaScript',
    json: 'JSON',
    jsx: 'JSX',
    md: 'Markdown',
    mjs: 'JavaScript',
    php: 'PHP',
    py: 'Python',
    python: 'Python',
    rb: 'Ruby',
    rs: 'Rust',
    rust: 'Rust',
    sh: 'Shell',
    shell: 'Shell',
    sql: 'SQL',
    ts: 'TypeScript',
    tsx: 'TSX',
    xml: 'XML',
    yaml: 'YAML',
    yml: 'YAML',
};

/** 言語名として表示しないもの（言語指定なし相当） */
const NO_LABEL_LANGUAGES = new Set(['', 'plaintext', 'text', 'txt']);

/**
 * 言語IDから表示名を返す。言語指定なし相当なら undefined（表示しない）。
 */
export function languageLabel(language: unknown): string | undefined {
    if (typeof language !== 'string') return undefined;
    const lang = language.trim().toLowerCase();
    if (NO_LABEL_LANGUAGES.has(lang)) return undefined;
    // 生HTMLの data-language 等、言語IDらしくない値は表示しない
    if (!/^[a-z0-9#+._-]+$/.test(lang)) return undefined;
    return LANGUAGE_LABELS[lang] ?? language.trim();
}

/** pre ノードから言語IDを取り出す（data-language 優先、次に code の language-* クラス） */
function preLanguage(node: { properties?: Record<string, unknown>; children?: unknown[] }): string | undefined {
    const dataLanguage = node.properties?.dataLanguage;
    if (typeof dataLanguage === 'string' && dataLanguage !== '') return dataLanguage;
    for (const child of node.children ?? []) {
        const el = child as { type?: string; tagName?: string; properties?: Record<string, unknown> };
        if (el.type !== 'element' || el.tagName !== 'code') continue;
        const className = el.properties?.className;
        const classes = Array.isArray(className) ? className : [className];
        for (const cls of classes) {
            if (typeof cls === 'string' && cls.startsWith('language-')) {
                return cls.slice('language-'.length);
            }
        }
    }
    return undefined;
}

/**
 * コードブロックのヘッダー付与用 hast プラグイン。
 * sanitizeRawHtml() の後段に置くこと（前段だと button がサニタイザに落とされる）。
 */
export function codeBlockHeader(): HastPluginDefinition {
    return {
        name: 'code-block-header',
        element: {
            filter: ['pre'],
            visit(node, ctx) {
                const label = languageLabel(preLanguage(node));
                const headerChildren: HastElement[] = [];
                if (label !== undefined) {
                    headerChildren.push({
                        type: 'element',
                        tagName: 'span',
                        properties: { className: ['code-block-lang'] },
                        children: [{ type: 'text', value: label }],
                    });
                }
                headerChildren.push({
                    type: 'element',
                    tagName: 'button',
                    properties: { type: 'button', className: ['code-block-copy'] },
                    children: [],
                });
                // wrapNode は包んだ要素が先頭、宣言した子要素が後ろになる。
                // ヘッダーの表示位置は CSS（flex の order）で上へ回す。
                ctx.wrapNode(node, {
                    type: 'element',
                    tagName: 'div',
                    properties: {
                        className: label !== undefined ? ['code-block', 'has-lang'] : ['code-block'],
                    },
                    children: [
                        {
                            type: 'element',
                            tagName: 'div',
                            properties: { className: ['code-block-header'] },
                            children: headerChildren,
                        },
                    ],
                });
            },
        },
    };
}
