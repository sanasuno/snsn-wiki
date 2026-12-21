---
title: OGP 画像ライブラリ
description: OGP 画像ライブラリの開発メモです。
order: 6
aliases: [og-image.ts]
tags: [OGP]
date: 2026-10-26
updated: 2026-12-02
stableId: 74309487-4a49-4df7-a595-eaf8a47130d2
---
`@lib/og-image.ts` は、OGP 画像を生成するためのライブラリです。

`Satori` で `svg` 形式の画像を生成し、`resvg` で `png` 形式に変換して出力します。

## インポート
```ts
import { readFileSync } from 'node:fs';
import path from 'node:path';
import satori, { type FontWeight } from 'satori';
import { Resvg } from '@resvg/resvg-js';
```

## FONT_DIR
画像生成に使用するフォントの配置場所です。
```ts
const FONT_DIR = path.resolve(process.cwd(), 'src/assets/fonts');
```
`./src/assets/fonts/` を絶対パスで指定します。

## fontsCache
読み込んだフォント情報を保持しておくキャッシュ変数です。
```ts
let fontsCache: {
    name: string;
    data: Buffer;
    weight: FontWeight;
    style: 'normal'
}[] | null = null;
```
- `name` : フォントファミリー名
- `data` : フォントファイルのバイナリデータ
- `weight` : フォントの太さ
- `style` : フォントスタイル

## loadFonts()
フォントを読み込み、Satori に渡すための配列を生成する関数です。
```ts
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
```
1. キャッシュを確認し、存在する場合はそのまま返します。
2. キャッシュがなければ、Noto Sans と Noto Sans JP の Regular と Bold を読み込み、キャッシュに保存します。
3. 保存したキャッシュを返します。

## OgImageParams
OGP 画像の生成に必要なパラメータ定義です。
```ts
interface OgImageParams {
    title: string;
    description?: string;
    category?: string;
    siteName: string;
}
```
- `title` : ページタイトル
- `description` : ページ説明
- `category` : カテゴリ
- `siteName` : サイト名

## UNSUPPORTED_GLYPHS
描画できない文字の定義です。
```ts
const UNSUPPORTED_GLYPHS = /[\u{1F000}-\u{1FAFF}\p{Emoji_Presentation}\u{200D}\u{FE0F}]/gu;
```
- `\u{1F000}-\u{1FAFF}` : 一部の絵文字を含むUnicode範囲
- `\p{Emoji_Presentation}` : 絵文字として表示される文字
- `\u{200D}` : ゼロ幅接合子（ZWJ）
- `\u{FE0F}` : 絵文字表示を指定する異体字セレクタ

## sanitize()
描画できない文字を取り除く関数です。
```ts
const sanitize = (text: string) => text.replace(UNSUPPORTED_GLYPHS, '').trim();
```
`UNSUPPORTED_GLYPHS` に含まれる文字を空文字に置き換え、先頭と末尾の空白を取り除きます。

## ogCache
生成済みの OGP 画像のキャッシュです。
```ts
const ogCache = new Map<string, Promise<Buffer>>();
```
生成パラメータの JSON 文字列をキー、生成処理の Promise を値とする Map です。リクエストの重複排除のため、生成後の画像ではなく、生成処理を値としています。

## renderOgImageUncached()
実際に画像生成を行う処理です。キャッシュを介さずに画像を生成します。

### 画像サイズの指定
生成する画像のサイズを指定します。
```ts
const width = 1200;
const height = 630;
```
横幅1200px、高さ630pxです。

### 描画構造
生成する画像のレイアウトを指定します。

#### 親要素のスタイル
画像全体のデザイン指定です。Flexbox で縦方向に要素を並べ、全体を中央寄せにしています。
```ts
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
```
- `width` :	横幅を親要素の100%にする
- `height` : 高さを親要素の100%にする
- `display` : Flexboxを使用する
- `flexDirection` : 子要素を縦方向に並べる
- `boxSizing` : paddingを含めてサイズを計算する
- `justifyContent` : 子要素を縦方向の中央に配置する
- `padding` : 内側の余白を64pxにする
- `background` : 背景色を暗い色にする
- `color` : 文字色を明るい色にする
- `fontFamily` : 使用するフォントを指定する

#### サイト名
サイト名を表示する子要素です。
```ts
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
```
- `fontSize` : 文字サイズ
- `opacity` : 不透明度
- `lineClamp` : 表示する最大行数の制限

#### タイトル
ページタイトルを表示する要素です。
```ts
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
```
- `fontSize` : 文字サイズ
- `fontWeight` : フォントの太さ
- `lineHeight` : 行の高さ
- `lineClamp` : 表示する最大行数の制限
- `wordBreak` : 長い単語の折り返しを制御

#### ページ説明
ページ説明を表示する要素です。`description` が存在しない場合は `null` を返します。
```ts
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
```
- `fontSize` : 文字サイズ
- `opacity` : 不透明度
- `marginTop` : 上側の余白
- `lineClamp` : 表示する最大行数の制限

```ts
.filter(Boolean)
```
配列から `null` や `undefind` を取り除く処理です。ページ説明が存在しない場合に描画しないようにしています。

#### カテゴリ
カテゴリを表示する要素です。外側にカテゴリラベルを配置するためのコンテナを、内側に実際のカテゴリラベルを配置します。
```ts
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
```

#### SVG 生成
描画構造を Satori に渡し、SVG 画像を生成します。
```ts
const svg = await satori(vnode as any, { width, height, fonts: loadFonts() });
```
- `vnode` : 描画する要素の構造
- `width` : SVGの横幅
- `height` : SVGの高さ
- `fonts` : 描画に使用するフォント

#### resvg
SVG 画像を Resvg に渡します。
```ts
const resvg = new Resvg(svg, {
    fitTo: { mode: 'width', value: width },
    font: { loadSystemFonts: false },
});
```
1. 画像の幅を指定サイズに合わせます。
2. システムにインストールされているフォントを読み込まず、同梱フォントのみを使用します。

#### PNG 生成と返却
Resvg で PNG 形式に変換して返します。
```ts
return resvg.render().asPng();
```

## renderOgImage()
OGP 画像をレンダリングする関数です。
```ts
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
```
1. 生成パラメータを JSON 文字列に変換し、キャッシュのキーにします。
2. 指定されたキーに対応するキャッシュの Promise を取得します。
3. キャッシュが存在しなければ、`renderOgImageUncached()` で画像を生成します。
4. 画像生成に失敗した場合、そのキャッシュを削除します。
5. 生成処理の Promise をキャッシュに保存します。
6. Promise を返します。