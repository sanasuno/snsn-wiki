#!/usr/bin/env node
/**
 * Font Awesome サブセット生成スクリプト（snsn-wiki 向け）
 *
 * やること:
 *   1. src/ 以下を走査して実際に使われている fa-* アイコン（fas/far）と
 *      ユーティリティクラス（fa-fw / fa-spin 等）を収集する
 *   2. fontawesome.css + solid.css + regular.css から、使用アイコン・使用
 *      ユーティリティ・ベースルール・必要な @keyframes だけを残した CSS を生成する
 *   3. subset-font（harfbuzz wasm）で woff2 フォントを使用グリフだけに絞る
 *   4. 生成物の cmap を fontkit で検証し、サイズを報告する
 *
 * 使い方:
 *   node scripts/subset-fontawesome.mjs <repo-root> <output-dir>
 *   リポジトリ内で生成物を直接更新する場合は、ルートで
 *   npm run subset:fontawesome
 *
 * 出力:
 *   <output-dir>/src/styles/fontawesome-subset.css
 *   <output-dir>/src/assets/fonts/fa-solid-900.subset.woff2
 *   <output-dir>/src/assets/fonts/fa-regular-400.subset.woff2
 *
 * 依存: subset-font, fontkit（devDependencies。npm install で入る）
 * アイコンやユーティリティを追加したらこのスクリプトを再実行して生成物を差し替える。
 */
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import subsetFont from 'subset-font';
import * as fontkit from 'fontkit';

const ICON_USE_RE = /\b(fas|far|fa-solid|fa-regular)\s+(fa-[a-z0-9-]+)/g;
// classList.toggle('fa-xmark') や icon: 'fa-plus' のように、スタイル接頭辞なしで
// 単独で現れるアイコンクラス文字列（fas 要素への付け替え・テンプレート合成用）
const STANDALONE_ICON_RE = /['"](fa-[a-z0-9-]+)['"]/g;
const ICON_RULE_RE = /\.(fa-[a-z0-9-]+)\s*\{\s*--fa:\s*"([^"]*)";?\s*\}/g;
const CLASS_RE = /\.(fa-[a-z0-9-]+)/g;
const SCAN_EXTS = new Set(['.astro', '.ts', '.tsx', '.js', '.mdx', '.md', '.html']);

const BASE_CLASSES = new Set([
    'fa', 'fas', 'far', 'fab', 'fa-solid', 'fa-regular', 'fa-brands', 'fa-classic',
]);

// Font Awesome のユーティリティクラス（アイコン以外）。走査で見つかったものだけ残す。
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

function* walkFiles(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) yield* walkFiles(full);
        else if (entry.isFile()) yield full;
    }
}

function scanSources(srcDir) {
    const used = { solid: new Set(), regular: new Set() };
    const utilities = new Set();
    const utilRe = new RegExp(
        '\\b(' + UTILITY_CLASSES.map((u) => u.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')\\b',
        'g'
    );
    for (const file of walkFiles(srcDir)) {
        if (!SCAN_EXTS.has(path.extname(file))) continue;
        const text = fs.readFileSync(file, 'utf-8');
        for (const [, style, name] of text.matchAll(ICON_USE_RE)) {
            const key = style === 'fas' || style === 'fa-solid' ? 'solid' : 'regular';
            used[key].add(name);
        }
        for (const [, name] of text.matchAll(STANDALONE_ICON_RE)) {
            if (!UTILITY_CLASSES.includes(name) && !BASE_CLASSES.has(name)) {
                used.solid.add(name);
            }
        }
        for (const [, name] of text.matchAll(utilRe)) utilities.add(name);
    }
    return { used, utilities };
}

function codepointOf(value) {
    // --fa の値（"\f015" / "\30 " / "\$" / "Z"）からコードポイントを得る
    if (value.startsWith('\\')) {
        const rest = value.slice(1).trim();
        if (/^[0-9a-fA-F]+$/.test(rest)) return parseInt(rest, 16);
        return rest ? rest.codePointAt(0) : null;
    }
    return value ? value.codePointAt(0) : null;
}

function parseIconCodepoints(cssText) {
    const result = new Map();
    for (const [, name, value] of cssText.matchAll(ICON_RULE_RE)) {
        const cp = codepointOf(value);
        if (cp !== null) result.set(name, cp);
    }
    return result;
}

// ---------- 最小 CSS パーサ（トップレベル項目への分割） ----------

function splitCssItems(css) {
    // CSS を [prelude, body|null, raw] のトップレベル項目列に分割する
    const items = [];
    let i = 0;
    const n = css.length;
    while (i < n) {
        while (i < n && /\s/.test(css[i])) i++;
        if (i >= n) break;
        if (css.startsWith('/*', i)) {
            const end0 = css.indexOf('*/', i);
            const end = end0 === -1 ? n : end0 + 2;
            items.push(['comment', '', css.slice(i, end)]);
            i = end;
            continue;
        }
        const start = i;
        let depthParen = 0;
        let inStr = null;
        while (i < n) {
            const c = css[i];
            if (inStr) {
                if (c === '\\') i++;
                else if (c === inStr) inStr = null;
            } else if (c === '"' || c === "'") inStr = c;
            else if (c === '(') depthParen++;
            else if (c === ')') depthParen--;
            else if (depthParen === 0 && (c === '{' || c === ';')) break;
            i++;
        }
        const prelude = css.slice(start, i).trim();
        if (i < n && css[i] === ';') {
            items.push([prelude, null, css.slice(start, i + 1)]);
            i++;
            continue;
        }
        let depth = 0;
        inStr = null;
        const bodyStart = i;
        while (i < n) {
            const c = css[i];
            if (inStr) {
                if (c === '\\') i++;
                else if (c === inStr) inStr = null;
            } else if (c === '"' || c === "'") inStr = c;
            else if (c === '{') depth++;
            else if (c === '}') {
                depth--;
                if (depth === 0) {
                    i++;
                    break;
                }
            }
            i++;
        }
        items.push([prelude, css.slice(bodyStart + 1, i - 1), css.slice(start, i)]);
    }
    return items;
}

function selectorNeeded(selector, keepClasses) {
    const sel = selector.trim();
    if (sel === ':root' || sel === ':host' || sel.startsWith(':root') || sel.startsWith(':host')) {
        return true;
    }
    if (sel.includes('::before') && sel.includes(':is(')) return true; // ベースの content ルール
    const classes = new Set([...sel.matchAll(CLASS_RE)].map((m) => m[1]));
    if (classes.size === 0) return true; // .fa- を含まないセレクタは保持
    return [...classes].some((c) => keepClasses.has(c));
}

function splitSelectors(prelude) {
    const parts = [];
    let depth = 0;
    let cur = '';
    for (const c of prelude) {
        if (c === '(') depth++;
        else if (c === ')') depth--;
        if (c === ',' && depth === 0) {
            parts.push(cur);
            cur = '';
        } else cur += c;
    }
    if (cur.trim()) parts.push(cur);
    return parts;
}

function filterItems(items, keepClasses, keptTextParts, keyframes) {
    const out = [];
    for (const [prelude, body, raw] of items) {
        if (prelude === 'comment') {
            if (raw.includes('Font Awesome') && raw.includes('License')) out.push(raw);
            continue;
        }
        if (body === null) {
            out.push(raw); // @charset 等
            continue;
        }
        const low = prelude.toLowerCase();
        if (low.startsWith('@font-face')) {
            out.push(raw);
            keptTextParts.push(raw);
        } else if (low.startsWith('@keyframes')) {
            keyframes.push([prelude.split(/\s+/, 2)[1].trim(), raw]);
        } else if (low.startsWith('@media') || low.startsWith('@supports') || low.startsWith('@layer')) {
            const inner = filterItems(splitCssItems(body), keepClasses, keptTextParts, keyframes);
            if (inner.length) out.push(`${prelude} {\n` + inner.join('\n') + '\n}');
        } else if (low.startsWith('@')) {
            out.push(raw);
            keptTextParts.push(raw);
        } else {
            const needed = splitSelectors(prelude)
                .map((s) => s.trim())
                .filter((s) => selectorNeeded(s, keepClasses));
            if (needed.length) {
                const rebuilt = needed.join(', ') + ' {' + body + '}';
                out.push(rebuilt);
                keptTextParts.push(rebuilt);
            }
        }
    }
    return out;
}

function filterCss(css, keepClasses) {
    const keptTextParts = [];
    const keyframes = [];
    const out = filterItems(splitCssItems(css), keepClasses, keptTextParts, keyframes);
    const keptText = keptTextParts.join('\n');
    for (const [name, raw] of keyframes) {
        const re = new RegExp(
            '(?<![a-z0-9-])' + name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?![a-z0-9-])'
        );
        if (re.test(keptText)) out.push(raw);
    }
    return out.join('\n\n') + '\n';
}

// ---------- フォント ----------

async function subsetFontFile(src, codepoints, dst) {
    const text = String.fromCodePoint(...codepoints);
    const out = await subsetFont(fs.readFileSync(src), text, { targetFormat: 'woff2' });
    fs.writeFileSync(dst, out);
}

function verifyFont(file, expectedCodepoints) {
    const font = fontkit.create(fs.readFileSync(file));
    const missing = expectedCodepoints.filter((cp) => !font.hasGlyphForCodePoint(cp));
    return { glyphCount: font.characterSet.length, missing };
}

const fmt = (n) => n.toLocaleString('en-US');

async function main() {
    const repo = path.resolve(process.argv[2] ?? '.');
    const out = path.resolve(process.argv[3] ?? '.');
    const faPkg = path.join(repo, 'node_modules/@fortawesome/fontawesome-free');
    const faVersion = JSON.parse(
        fs.readFileSync(path.join(faPkg, 'package.json'), 'utf-8')
    ).version;
    const cssDir = path.join(faPkg, 'css');
    const fontsDir = path.join(faPkg, 'webfonts');

    const { used, utilities } = scanSources(path.join(repo, 'src'));
    const allNames = new Set([...used.solid, ...used.regular]);
    console.log(
        `使用アイコン: solid ${used.solid.size} / regular ${used.regular.size}（${allNames.size} 種）`
    );
    console.log(`使用ユーティリティ: ${JSON.stringify([...utilities].sort())}`);

    const faCss = fs.readFileSync(path.join(cssDir, 'fontawesome.css'), 'utf-8');
    const codepoints = parseIconCodepoints(faCss);
    const missing = [...allNames].filter((n) => !codepoints.has(n)).sort();
    if (missing.length) {
        console.error(`エラー: CSS にルールが見つからないアイコン: ${missing}`);
        console.error('アイコン名のタイプミスか、Font Awesome の改名を確認してください。');
        process.exit(1);
    }

    const combinedSrc =
        faCss +
        '\n' +
        fs
            .readFileSync(path.join(cssDir, 'solid.css'), 'utf-8')
            .replace(
                'url("../webfonts/fa-solid-900.woff2")',
                'url("../assets/fonts/fa-solid-900.subset.woff2")'
            ) +
        '\n' +
        fs
            .readFileSync(path.join(cssDir, 'regular.css'), 'utf-8')
            .replace(
                'url("../webfonts/fa-regular-400.woff2")',
                'url("../assets/fonts/fa-regular-400.subset.woff2")'
            );
    const keepClasses = new Set([...BASE_CLASSES, ...allNames, ...utilities]);
    const filtered = filterCss(combinedSrc, keepClasses);
    const combined =
        '/* Font Awesome Free subset (generated by subset-fontawesome.mjs)\n' +
        ` * Icons: ${[...allNames].sort().join(', ')}\n` +
        ` * Utilities: ${[...utilities].sort().join(', ')}\n` +
        ` * Source: @fortawesome/fontawesome-free ${faVersion} (Icons: CC BY 4.0, Fonts: SIL OFL 1.1)\n` +
        ' */\n' +
        filtered;
    const cssOut = path.join(out, 'src/styles/fontawesome-subset.css');
    fs.mkdirSync(path.dirname(cssOut), { recursive: true });
    fs.writeFileSync(cssOut, combined, 'utf-8');

    const fontsOutDir = path.join(out, 'src/assets/fonts');
    fs.mkdirSync(fontsOutDir, { recursive: true });
    const results = {};
    for (const [style, weight] of [['solid', '900'], ['regular', '400']]) {
        const cps = [...new Set([...used[style]].map((n) => codepoints.get(n)))].sort(
            (a, b) => a - b
        );
        const src = path.join(fontsDir, `fa-${style}-${weight}.woff2`);
        const dst = path.join(fontsOutDir, `fa-${style}-${weight}.subset.woff2`);
        await subsetFontFile(src, cps, dst);
        const { glyphCount, missing: missingCps } = verifyFont(dst, cps);
        if (missingCps.length) {
            console.error(`エラー: ${style} フォントに欠けたグリフ: ${missingCps}`);
            process.exit(1);
        }
        results[style] = [fs.statSync(src).size, fs.statSync(dst).size, glyphCount, missingCps];
    }

    const minFiles = ['fontawesome.min.css', 'solid.min.css', 'regular.min.css'];
    const origCssMin = minFiles.reduce(
        (sum, f) => sum + fs.statSync(path.join(cssDir, f)).size,
        0
    );
    const origCssGz = zlib.gzipSync(
        Buffer.concat(minFiles.map((f) => fs.readFileSync(path.join(cssDir, f)))),
        { level: 9 }
    ).length;
    const newCss = fs.statSync(cssOut).size;
    const newCssGz = zlib.gzipSync(Buffer.from(combined), { level: 9 }).length;
    console.log('\n=== サイズ比較 ===');
    console.log(`CSS 現行 (min): ${fmt(origCssMin)} B / gzip ${fmt(origCssGz)} B`);
    console.log(`CSS サブセット (未minify): ${fmt(newCss)} B / gzip ${fmt(newCssGz)} B`);
    let totalBefore = origCssMin;
    let totalAfter = newCss;
    for (const [style, [before, after, glyphs, miss]] of Object.entries(results)) {
        console.log(
            `font ${style}: ${fmt(before)} B -> ${fmt(after)} B（cmap ${glyphs} グリフ, 欠落 ${miss.length ? miss : 'なし'}）`
        );
        totalBefore += before;
        totalAfter += after;
    }
    console.log(`合計 (CSS未minify換算): ${fmt(totalBefore)} B -> ${fmt(totalAfter)} B`);

    let svgTotal = 0;
    const svgMissing = [];
    for (const style of ['solid', 'regular']) {
        for (const name of used[style]) {
            const svg = path.join(faPkg, 'svgs', style, `${name.replace(/^fa-/, '')}.svg`);
            if (fs.existsSync(svg)) svgTotal += fs.statSync(svg).size;
            else svgMissing.push(`${style}/${name}`);
        }
    }
    console.log(`\n参考: 使用アイコン ${allNames.size} 種の SVG 合計 ${fmt(svgTotal)} B`);
    if (svgMissing.length) {
        console.error(`エラー: SVG が見つからない: ${svgMissing}`);
        process.exit(1);
    }
}

await main();
