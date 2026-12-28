// tsconfig の paths エイリアス（@lib/ など）と拡張子なし相対importを
// node --test（型ストリップ）でも解決できるようにする最小フック。
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const srcRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'src');
// tsconfig.json の paths と同じ組み合わせ（@typeDefs のような死んだ
// エイリアスは置かない）。エイリアスを増やしたら両方に足すこと。
const aliases = [
    ['@assets/', 'assets'],
    ['@components/', 'components'],
    ['@content/', 'content'],
    ['@data/', 'data'],
    ['@graph/', 'graph'],
    ['@i18n/', 'i18n'],
    ['@layouts/', 'layouts'],
    ['@lib/', 'lib'],
    ['@pages/', 'pages'],
    ['@scripts/', 'scripts'],
    ['@styles/', 'styles'],
    ['@/', ''],
];

function withTsExtension(file) {
    if (existsSync(file)) return file;
    if (existsSync(`${file}.ts`)) return `${file}.ts`;
    return file;
}

export async function resolve(specifier, context, next) {
    for (const [prefix, dir] of aliases) {
        if (specifier.startsWith(prefix)) {
            const rel = specifier.slice(prefix.length);
            const file = withTsExtension(path.join(srcRoot, dir, rel));
            return { url: pathToFileURL(file).href, shortCircuit: true };
        }
    }
    try {
        return await next(specifier, context);
    } catch (error) {
        if (specifier.startsWith('.') && context.parentURL) {
            const base = path.dirname(fileURLToPath(context.parentURL));
            const file = withTsExtension(path.resolve(base, specifier));
            if (existsSync(file)) {
                return { url: pathToFileURL(file).href, shortCircuit: true };
            }
        }
        throw error;
    }
}
