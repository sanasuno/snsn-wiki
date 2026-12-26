---
title: OGP image library
description: Development notes on the OGP image library.
order: 6
aliases: [og-image.ts]
tags: [OGP]
date: 2026-10-26
updated: 2026-12-02
stableId: 74309487-4a49-4df7-a595-eaf8a47130d2
---
`@lib/og-image.ts` is a library for generating OGP images.

It generates an image in `svg` format with `Satori` and converts it to `png` format with `resvg` for output.

## Imports
```ts
import { readFileSync } from 'node:fs';
import path from 'node:path';
import satori, { type FontWeight } from 'satori';
import { Resvg } from '@resvg/resvg-js';
```

## FONT_DIR
The location of the fonts used for image generation.
```ts
const FONT_DIR = path.resolve(process.cwd(), 'src/assets/fonts');
```
Specifies `./src/assets/fonts/` as an absolute path.

## fontsCache
A cache variable that holds the loaded font information.
```ts
let fontsCache: {
    name: string;
    data: Buffer;
    weight: FontWeight;
    style: 'normal'
}[] | null = null;
```
- `name` : font family name
- `data` : binary data of the font file
- `weight` : font weight
- `style` : font style

## loadFonts()
A function that loads the fonts and builds the array to pass to Satori.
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
1. Checks the cache and returns it as-is if it exists.
2. If there is no cache, loads the Regular and Bold of Noto Sans and Noto Sans JP and stores them in the cache.
3. Returns the stored cache.

## OgImageParams
The parameter definition needed to generate an OGP image.
```ts
interface OgImageParams {
    title: string;
    description?: string;
    category?: string;
    siteName: string;
}
```
- `title` : page title
- `description` : page description
- `category` : category
- `siteName` : site name

## UNSUPPORTED_GLYPHS
The definition of characters that cannot be rendered.
```ts
const UNSUPPORTED_GLYPHS = /[\u{1F000}-\u{1FAFF}\p{Emoji_Presentation}\u{200D}\u{FE0F}]/gu;
```
- `\u{1F000}-\u{1FAFF}` : Unicode range including some emoji
- `\p{Emoji_Presentation}` : characters displayed as emoji
- `\u{200D}` : zero-width joiner (ZWJ)
- `\u{FE0F}` : variation selector specifying emoji presentation

## sanitize()
A function that removes characters that cannot be rendered.
```ts
const sanitize = (text: string) => text.replace(UNSUPPORTED_GLYPHS, '').trim();
```
Replaces characters contained in `UNSUPPORTED_GLYPHS` with the empty string and removes leading and trailing whitespace.

## ogCache
A cache of already generated OGP images.
```ts
const ogCache = new Map<string, Promise<Buffer>>();
```
A Map with the JSON string of the generation parameters as the key and the Promise of the generation process as the value. To deduplicate requests, the value is the generation process rather than the generated image.

## renderOgImageUncached()
The process that actually generates the image. Generates the image without going through the cache.

### Image size
Specifies the size of the image to generate.
```ts
const width = 1200;
const height = 630;
```
Width 1200px, height 630px.

### Rendering structure
Specifies the layout of the image to generate.

#### Parent element style
The design specification for the whole image. Arranges elements vertically with Flexbox and centers everything.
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
- `width` :	make the width 100% of the parent element
- `height` : make the height 100% of the parent element
- `display` : use Flexbox
- `flexDirection` : arrange child elements vertically
- `boxSizing` : calculate the size including padding
- `justifyContent` : place child elements at the vertical center
- `padding` : make the inner margin 64px
- `background` : make the background color dark
- `color` : make the text color bright
- `fontFamily` : specify the font to use

#### Site name
The child element that displays the site name.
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
- `fontSize` : text size
- `opacity` : opacity
- `lineClamp` : limit on the maximum number of lines displayed

#### Title
The element that displays the page title.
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
- `fontSize` : text size
- `fontWeight` : font weight
- `lineHeight` : line height
- `lineClamp` : limit on the maximum number of lines displayed
- `wordBreak` : controls wrapping of long words

#### Page description
The element that displays the page description. Returns `null` if `description` does not exist.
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
- `fontSize` : text size
- `opacity` : opacity
- `marginTop` : top margin
- `lineClamp` : limit on the maximum number of lines displayed

```ts
.filter(Boolean)
```
A process that removes `null` and `undefind` from the array. It prevents rendering when the page description does not exist.

#### Category
The element that displays the category. A container for placing the category label is placed on the outside, and the actual category label on the inside.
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

#### SVG generation
Passes the rendering structure to Satori and generates an SVG image.
```ts
const svg = await satori(vnode as any, { width, height, fonts: loadFonts() });
```
- `vnode` : structure of the elements to render
- `width` : SVG width
- `height` : SVG height
- `fonts` : fonts used for rendering

#### resvg
Passes the SVG image to Resvg.
```ts
const resvg = new Resvg(svg, {
    fitTo: { mode: 'width', value: width },
    font: { loadSystemFonts: false },
});
```
1. Fits the image width to the specified size.
2. Does not load fonts installed on the system, and uses only the bundled fonts.

#### PNG generation and return
Converts to PNG format with Resvg and returns it.
```ts
return resvg.render().asPng();
```

## renderOgImage()
A function that renders an OGP image.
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
1. Converts the generation parameters to a JSON string and uses it as the cache key.
2. Gets the cached Promise corresponding to the specified key.
3. If the cache does not exist, generates the image with `renderOgImageUncached()`.
4. If image generation fails, deletes that cache entry.
5. Stores the Promise of the generation process in the cache.
6. Returns the Promise.
