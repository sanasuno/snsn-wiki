/**
 * scripts/check-hosting-templates.mjs
 * docs/hosting/templates/ のテンプレートと public/_headers の構文・整合チェック。
 * 依存パッケージなしで動く簡易チェック (完全な YAML/TOML パーサではない)。
 * 使い方: node scripts/check-hosting-templates.mjs
 */
import { readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const errors = [];
const read = (rel) => {
    const path = join(root, rel);
    if (!existsSync(path)) {
        errors.push(`${rel}: ファイルが存在しません`);
        return '';
    }
    return readFileSync(path, 'utf8');
};

// package.json との整合基準
const pkg = JSON.parse(read('package.json'));
const nodeMajor = (pkg.engines?.node ?? '').match(/(\d+)/)?.[1] ?? '22';
if (!pkg.scripts?.build) errors.push('package.json: build スクリプトがありません');

// 秘密情報・実値らしき文字列の混入チェック
const secretPatterns = [
    [/ghp_[A-Za-z0-9]{20,}/, 'GitHub トークンらしき文字列'],
    [/github_pat_[A-Za-z0-9_]{20,}/, 'GitHub トークンらしき文字列'],
    [/-----BEGIN [A-Z ]*PRIVATE KEY-----/, '秘密鍵'],
    [/(api[_-]?key|client[_-]?secret|password)\s*[:=]\s*["']?[A-Za-z0-9_\-]{16,}/i, '秘密情報らしき代入'],
];
const checkSecrets = (rel, text) => {
    for (const [re, label] of secretPatterns) {
        if (re.test(text)) errors.push(`${rel}: ${label} が含まれています (プレースホルダに置き換えてください)`);
    }
};

// JSON テンプレート
for (const rel of [
    'docs/hosting/templates/vercel/vercel.json',
    'docs/hosting/templates/azure/staticwebapp.config.json',
]) {
    const text = read(rel);
    if (!text) continue;
    checkSecrets(rel, text);
    try {
        JSON.parse(text);
    } catch (e) {
        errors.push(`${rel}: JSON としてパースできません (${e.message})`);
    }
}

// TOML テンプレート (キーとセクションの存在のみ確認)
const tomlChecks = [
    ['docs/hosting/templates/cloudflare/wrangler.toml', [/^name\s*=/m, /\[assets\]/, /directory\s*=\s*"\.\/dist"/]],
    ['docs/hosting/templates/netlify/netlify.toml', [/\[build\]/, /command\s*=\s*"npm run build"/, /publish\s*=\s*"dist"/]],
];
for (const [rel, patterns] of tomlChecks) {
    const text = read(rel);
    if (!text) continue;
    checkSecrets(rel, text);
    for (const re of patterns) {
        if (!re.test(text)) errors.push(`${rel}: 必須項目 ${re} が見つかりません`);
    }
    if (!text.includes(`NODE_VERSION = "${nodeMajor}"`) && !text.includes('npm run build')) {
        errors.push(`${rel}: Node バージョンまたはビルドコマンドの記載がありません`);
    }
}

// YAML テンプレート (タブ禁止・必須キー)
const yamlChecks = [
    ['docs/hosting/templates/github-pages/deploy.yml', [/^name:/m, /npm run build/, /SITE_URL:/, /BASE_PATH:/, /deploy-pages/]],
    ['docs/hosting/templates/azure/azure-static-web-apps.yml', [/^name:/m, /npm run build/, /SITE_URL:/, /static-web-apps-deploy/]],
    ['docs/hosting/templates/sveltia/config.yml', [/^backend:/m, /repo:\s*<owner>\/<repo>/, /publish_mode:/, /collections:/]],
];
for (const [rel, patterns] of yamlChecks) {
    const text = read(rel);
    if (!text) continue;
    checkSecrets(rel, text);
    if (/\t/.test(text)) errors.push(`${rel}: YAML にタブが含まれています`);
    for (const re of patterns) {
        if (!re.test(text)) errors.push(`${rel}: 必須項目 ${re} が見つかりません`);
    }
}

// Node バージョン整合: 正は .nvmrc。engines の下限と一致させ、
// ワークフローは node-version-file で .nvmrc を読む。Netlify テンプレートの
// NODE_VERSION は .nvmrc と同じ値にする。
const nvmrc = read('.nvmrc').trim();
const enginesMin = (pkg.engines?.node ?? '').match(/(\d+\.\d+\.\d+)/)?.[1];
if (!/^\d+\.\d+\.\d+$/.test(nvmrc)) {
    errors.push(`.nvmrc: バージョン形式が不正です (${nvmrc || '空'})`);
} else if (enginesMin && nvmrc !== enginesMin) {
    errors.push(`.nvmrc (${nvmrc}) が package.json engines の下限 (${enginesMin}) と不一致です`);
}
for (const rel of [
    '.github/workflows/ci.yml',
    '.github/workflows/deploy.yml',
    'docs/hosting/templates/github-pages/deploy.yml',
    'docs/hosting/templates/azure/azure-static-web-apps.yml',
]) {
    const text = read(rel);
    if (!text) continue;
    if (/node-version:/.test(text)) {
        errors.push(`${rel}: node-version の直書きではなく node-version-file: .nvmrc を使ってください`);
    }
    if (!/node-version-file:\s*\.nvmrc/.test(text)) {
        errors.push(`${rel}: node-version-file: .nvmrc がありません`);
    }
}
{
    const rel = 'docs/hosting/templates/netlify/netlify.toml';
    const text = read(rel);
    const m = text.match(/NODE_VERSION\s*=\s*"(\d+\.\d+\.\d+)"/);
    if (!m || m[1] !== nvmrc) {
        errors.push(`${rel}: NODE_VERSION が .nvmrc (${nvmrc}) と不一致です`);
    }
}

// deploy.yml（実物）とテンプレートの同期検査。
// 先頭コメントと SITE_URL / BASE_PATH の実値だけが違う想定で、
// それ以外（ステップ・権限・アクション版）がずれたら落とす。
{
    const normalizeDeploy = (text) => text
        .split('\n')
        .filter((line) => !line.startsWith('#'))
        .join('\n')
        .replace(/SITE_URL:.*/, 'SITE_URL: <placeholder>')
        .replace(/BASE_PATH:.*/, 'BASE_PATH: <placeholder>')
        .trim();
    const actual = normalizeDeploy(read('.github/workflows/deploy.yml'));
    const template = normalizeDeploy(read('docs/hosting/templates/github-pages/deploy.yml'));
    if (actual && template && actual !== template) {
        errors.push('.github/workflows/deploy.yml と docs/hosting/templates/github-pages/deploy.yml が同期していません（コメントと SITE_URL/BASE_PATH 以外の差分があります）');
    }
}

// public/_headers の形式チェック
{
    const rel = 'public/_headers';
    const text = read(rel);
    if (text) {
        let inBlock = false;
        for (const [i, line] of text.split('\n').entries()) {
            if (!line.trim() || line.trim().startsWith('#')) continue;
            if (/^\S/.test(line)) {
                inBlock = line.trim().startsWith('/');
                if (!inBlock) errors.push(`${rel}:${i + 1}: パスパターンでない行があります: ${line}`);
            } else if (!inBlock || !/^\s+[\w-]+:\s*.+/.test(line)) {
                errors.push(`${rel}:${i + 1}: ヘッダー行の形式が不正です: ${line}`);
            }
        }
        if (!text.includes('X-Content-Type-Options')) {
            errors.push(`${rel}: X-Content-Type-Options がありません`);
        }
    }
}

// 監査で見つかった実欠陥の回帰チェック (2026-12-21)
// Sveltia: nested が無いとサブフォルダ内の既存ページが CMS に表示されない。
// omit_empty_optional_fields が無いと空欄の任意フィールドが空文字列等で
// 書き出され、Zod スキーマ (optional は欠落のみ許容) でビルドが落ちる。
{
    const rel = 'docs/hosting/templates/sveltia/config.yml';
    const text = read(rel);
    if (text) {
        const required = [
            [/^\s*nested:\s*\n\s*subfolders:\s*false/m, 'nested.subfolders: false がありません (サブフォルダ内のページが表示されません)'],
            [/^\s*meta:\s*\{\s*path:\s*\{\s*\}\s*\}/m, 'meta: { path: {} } がありません (作成先フォルダを選べません)'],
            [/^\s*omit_empty_optional_fields:\s*true/m, 'output.omit_empty_optional_fields: true がありません (空欄フィールドでビルドが落ちます)'],
            [/widget:\s*datetime,\s*type:\s*date/, 'datetime フィールドは type: date 形式にしてください'],
        ];
        for (const [re, msg] of required) {
            if (!re.test(text)) errors.push(`${rel}: ${msg}`);
        }
        if (/^locale:/m.test(text)) {
            errors.push(`${rel}: locale は Sveltia では無視されるため削除してください`);
        }
    }
    const indexRel = 'docs/hosting/templates/sveltia/index.html';
    const indexText = read(indexRel);
    if (indexText && !indexText.includes('@sveltia/cms/dist/sveltia-cms.js')) {
        errors.push(`${indexRel}: Sveltia CMS 本体の script がありません`);
    }
}

// Azure: navigationFallback は SPA 用。静的 MPA に付けると存在しない
// アセットにも 200 で HTML が返る soft-404 になる。404 は responseOverrides で。
{
    const rel = 'docs/hosting/templates/azure/staticwebapp.config.json';
    const text = read(rel);
    if (text) {
        let config;
        try { config = JSON.parse(text); } catch { config = null; }
        if (config) {
            if (config.navigationFallback) {
                errors.push(`${rel}: navigationFallback は soft-404 になるため使わないでください (responseOverrides を使う)`);
            }
            if (config.responseOverrides?.['404']?.rewrite !== '/404.html') {
                errors.push(`${rel}: responseOverrides の 404 rewrite が /404.html になっていません`);
            }
            for (const header of ['X-Content-Type-Options', 'Referrer-Policy', 'X-Frame-Options', 'Permissions-Policy']) {
                if (!config.globalHeaders?.[header]) {
                    errors.push(`${rel}: globalHeaders に ${header} がありません (public/_headers と同等にすること)`);
                }
            }
        }
    }
}

// Cloudflare: wrangler.toml の [vars] はランタイム変数で、ビルド時
// 環境変数 SITE_URL の代わりにはならない。
{
    const rel = 'docs/hosting/templates/cloudflare/wrangler.toml';
    const text = read(rel);
    if (text && /^\[vars\]/m.test(text)) {
        errors.push(`${rel}: [vars] はビルド時環境変数ではないため置かないでください (SITE_URL はダッシュボード側で設定)`);
    }
}

// Vercel: セキュリティヘッダーは public/_headers と同等にすること
{
    const rel = 'docs/hosting/templates/vercel/vercel.json';
    const text = read(rel);
    if (text) {
        for (const header of ['X-Content-Type-Options', 'Referrer-Policy', 'X-Frame-Options', 'Permissions-Policy']) {
            if (!text.includes(`"key": "${header}"`)) {
                errors.push(`${rel}: ${header} がありません (public/_headers と同等にすること)`);
            }
        }
    }
}

// Netlify: Sveltia CMS は Netlify Identity / Git Gateway 非対応。
// 誤った認証手順を書かないこと。
{
    for (const rel of ['docs/hosting/netlify.md', 'docs/hosting/cms-auth.md', 'docs/hosting/README.md']) {
        const text = read(rel);
        if (text && /(Identity|Git Gateway)\s*経由|内蔵\s*OAuth/.test(text)) {
            errors.push(`${rel}: Sveltia CMS は Netlify Identity / Git Gateway 非対応です。Netlify OAuth プロバイダ経由の手順にしてください`);
        }
    }
}

// _headers: /*.html はディレクトリ形式URL (/ja/.../) にマッチしない。
// HTML は両ホストとも既定で再検証されるため個別ルールは置かない。
{
    const rel = 'public/_headers';
    const text = read(rel);
    if (text && /^\/\*\.html\s*$/m.test(text)) {
        errors.push(`${rel}: /*.html はディレクトリ形式URLにマッチしません。HTML の再検証は既定動作に任せてください`);
    }
}

if (errors.length > 0) {
    console.error('ホスティングテンプレートのチェックに失敗しました:');
    for (const e of errors) console.error(`  - ${e}`);
    process.exit(1);
}
console.log('ホスティングテンプレートのチェックに合格しました。');
