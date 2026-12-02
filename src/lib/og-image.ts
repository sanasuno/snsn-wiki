/**
 * @lib/og-image.ts
 * OGP画像生成用スクリプト
 */
import { readFileSync } from 'node:fs';
import path from 'node:path';
import satori, { type FontWeight } from 'satori';
import { Resvg } from '@resvg/resvg-js';

// フォントを配置するディレクトリの設定
const FONT_DIR = path.resolve(process.cwd(), 'src/assets/fonts');

let fontsCache: {
    name: string;
    data: Buffer;
    weight: FontWeight;
    style: 'normal'
}[] | null = null;

/**
 * フォントを読み込む
 * @returns フォントの配列
 */
function loadFonts() {
    if (fontsCache) return fontsCache;
    fontsCache = [
        { name: 'Noto Sans', data: readFileSync(path.join(FONT_DIR, 'NotoSans-Regular.ttf')), weight: 400, style: 'normal' },
        { name: 'Noto Sans', data: readFileSync(path.join(FONT_DIR, 'NotoSans-Bold.ttf')), weight: 700, style: 'normal' },
        { name: 'Noto Sans JP', data: readFileSync(path.join(FONT_DIR, 'NotoSansJP-Regular.ttf')), weight: 400, style: 'normal' },
        { name: 'Noto Sans JP', data: readFileSync(path.join(FONT_DIR, 'NotoSansJP-Bold.ttf')), weight: 700, style: 'normal' },
    ];
    return fontsCache;
}

/**
 * OGP画像生成用のパラメータ
 * @param title ページタイトル
 * @param description ページ説明
 * @param category カテゴリ
 * @param siteName サイト名
 */
interface OgImageParams {
    title: string;
    description?: string;
    category?: string;
    siteName: string;
}

// 同梱フォントで描画できない文字（絵文字など）
const UNSUPPORTED_GLYPHS = /[\u{1F000}-\u{1FAFF}\p{Emoji_Presentation}\u{200D}\u{FE0F}]/gu;

/**
 * 描画できない文字を取り除く関数
 * @param text テキスト
 * @returns 取り除いた後のテキスト
 */
const sanitize = (text: string) => text.replace(UNSUPPORTED_GLYPHS, '').trim();

const ogCache = new Map<string, Promise<Buffer>>();


/**
 * OGP画像をレンダリングする関数
 * @param param0 OGP画像生成用のパラメータ
 * @returns OGP画像のバッファ
 */
async function renderOgImageUncached({ title, description, category, siteName }: OgImageParams): Promise<Buffer> {
    const width = 1200;
    const height = 630;

    const vnode = {
        type: 'div',
        props: {
            style: {
                width: '100%',
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                boxSizing: 'border-box',
                justifyContent: 'center',
                padding: '64px',
                background: '#0f1115',
                color: '#f5f5f5',
                fontFamily: 'Noto Sans, Noto Sans JP',
            },
            children: [
                {
                    type: 'div',
                    props: {
                        style: {
                            fontSize: 28,
                            opacity: 0.7,
                            lineClamp: 1,
                        },
                        children: sanitize(siteName)
                    }
                },
                {
                    type: 'div',
                    props: {
                        style: {
                            display: 'flex',
                            flexDirection: 'column',
                        },
                        children: [
                            {
                                type: 'div',
                                props: {
                                    style: {
                                        fontSize: 56,
                                        fontWeight: 700,
                                        lineHeight: 1.3,
                                        lineClamp: 2,
                                        wordBreak: 'break-word',
                                    },
                                    children: sanitize(title)
                                },
                            },
                            description
                                ? {
                                    type: 'div',
                                    props: {
                                        style: {
                                            fontSize: 30,
                                            opacity: 0.8,
                                            marginTop: 16,
                                            lineClamp: 3
                                        },
                                        children: sanitize(description)
                                    }
                                }
                                : null,
                        ].filter(Boolean)
                    }
                },
                category
                    ? {
                        type: 'div',
                        props: {
                            style: {
                                display: 'flex',
                                flexWrap: 'wrap',
                                marginTop: 24,
                            },
                            children: {
                                type: 'div',
                                props: {
                                    style: {
                                        fontSize: 24,
                                        padding: '6px 16px',
                                        borderRadius: 999,
                                        border: '1px solid rgba(245,245,245,0.4)',
                                        lineClamp: 1,
                                    },
                                    children: sanitize(category),
                                },
                            },
                        },
                    }
                    : null,
            ].filter(Boolean),
        },
    };

    const svg = await satori(vnode as any, { width, height, fonts: loadFonts() });
    const resvg = new Resvg(svg, {
        fitTo: { mode: 'width', value: width },
        font: { loadSystemFonts: false },
    });
    return resvg.render().asPng();
}

export function renderOgImage(params: OgImageParams): Promise<Buffer> {
    const key = JSON.stringify(params);
    let hit = ogCache.get(key);
    if (!hit) {
        hit = renderOgImageUncached(params);
        hit.catch(() => ogCache.delete(key));
        ogCache.set(key, hit);
    }
    return hit;
}