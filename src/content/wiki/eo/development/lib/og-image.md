---
title: OGP-bilda biblioteko
description: Disvolvigaj notoj pri la OGP-bilda biblioteko.
order: 6
aliases: [og-image.ts]
tags: [OGP]
date: 2026-10-26
updated: 2026-12-02
stableId: 74309487-4a49-4df7-a595-eaf8a47130d2
---
`@lib/og-image.ts` estas biblioteko por generi OGP-bildojn.

Ĝi generas bildon en `svg`-formato per `Satori` kaj konvertas ĝin al `png`-formato per `resvg` por eldono.

## Importoj
```ts
import { readFileSync } from 'node:fs';
import path from 'node:path';
import satori, { type FontWeight } from 'satori';
import { Resvg } from '@resvg/resvg-js';
```

## FONT_DIR
La loko de la tiparoj uzataj por bildgenerado.
```ts
const FONT_DIR = path.resolve(process.cwd(), 'src/assets/fonts');
```
Specifas `./src/assets/fonts/` kiel absolutan vojon.

## fontsCache
Kaŝmemora variablo, kiu tenas la ŝargitajn tiparajn informojn.
```ts
let fontsCache: {
    name: string;
    data: Buffer;
    weight: FontWeight;
    style: 'normal'
}[] | null = null;
```
- `name` : tipara familia nomo
- `data` : binaraj datumoj de la tipara dosiero
- `weight` : tipara dikeco
- `style` : tipara stilo

## loadFonts()
Funkcio, kiu ŝargas la tiparojn kaj konstruas la tabelon por transdoni al Satori.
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
1. Kontrolas la kaŝmemoron kaj redonas ĝin senŝanĝe, se ĝi ekzistas.
2. Se kaŝmemoro ne ekzistas, ŝargas la Regular kaj Bold de Noto Sans kaj Noto Sans JP kaj konservas ilin en la kaŝmemoro.
3. Redonas la konservitan kaŝmemoron.

## OgImageParams
La parametra difino bezonata por generi OGP-bildon.
```ts
interface OgImageParams {
    title: string;
    description?: string;
    category?: string;
    siteName: string;
}
```
- `title` : paĝa titolo
- `description` : paĝa priskribo
- `category` : kategorio
- `siteName` : reteja nomo

## UNSUPPORTED_GLYPHS
La difino de signoj, kiuj ne povas esti desegnitaj.
```ts
const UNSUPPORTED_GLYPHS = /[\u{1F000}-\u{1FAFF}\p{Emoji_Presentation}\u{200D}\u{FE0F}]/gu;
```
- `\u{1F000}-\u{1FAFF}` : Unicode-intervalo inkluzivanta kelkajn emoĝiojn
- `\p{Emoji_Presentation}` : signoj montritaj kiel emoĝioj
- `\u{200D}` : nul-larĝa kunigilo (ZWJ)
- `\u{FE0F}` : varia selektilo specifanta emoĝian prezenton

## sanitize()
Funkcio, kiu forigas signojn, kiuj ne povas esti desegnitaj.
```ts
const sanitize = (text: string) => text.replace(UNSUPPORTED_GLYPHS, '').trim();
```
Anstataŭigas signojn enhavitajn en `UNSUPPORTED_GLYPHS` per la malplena ĉeno kaj forigas komencajn kaj finajn spacojn.

## ogCache
Kaŝmemoro de jam generitaj OGP-bildoj.
```ts
const ogCache = new Map<string, Promise<Buffer>>();
```
Map kun la JSON-ĉeno de la generaj parametroj kiel ŝlosilo kaj la Promise de la genera procezo kiel valoro. Por malduobligi petojn, la valoro estas la genera procezo, ne la generita bildo.

## renderOgImageUncached()
La procezo, kiu fakte generas la bildon. Generas la bildon sen pasi tra la kaŝmemoro.

### Bildogrando
Specifas la grandon de la generota bildo.
```ts
const width = 1200;
const height = 630;
```
Larĝo 1200px, alto 630px.

### Desegna strukturo
Specifas la aranĝon de la generota bildo.

#### Stilo de gepatra elemento
La dezajna specifo por la tuta bildo. Aranĝas elementojn vertikale per Flexbox kaj centrigas ĉion.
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
- `width` :	fari la larĝon 100% de la gepatra elemento
- `height` : fari la alton 100% de la gepatra elemento
- `display` : uzi Flexbox
- `flexDirection` : aranĝi infanajn elementojn vertikale
- `boxSizing` : kalkuli la grandon inkluzive de padding
- `justifyContent` : meti infanajn elementojn ĉe la vertikala centro
- `padding` : fari la internan marĝenon 64px
- `background` : fari la fonkoloron malhela
- `color` : fari la tekstkoloron hela
- `fontFamily` : specifi la uzotan tiparon

#### Reteja nomo
La infana elemento, kiu montras la retejan nomon.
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
- `fontSize` : tekstogrando
- `opacity` : opakeco
- `lineClamp` : limo de la maksimuma nombro de montritaj linioj

#### Titolo
La elemento, kiu montras la paĝan titolon.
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
- `fontSize` : tekstogrando
- `fontWeight` : tipara dikeco
- `lineHeight` : linia alto
- `lineClamp` : limo de la maksimuma nombro de montritaj linioj
- `wordBreak` : regas linifaldadon de longaj vortoj

#### Paĝa priskribo
La elemento, kiu montras la paĝan priskribon. Redonas `null`, se `description` ne ekzistas.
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
- `fontSize` : tekstogrando
- `opacity` : opakeco
- `marginTop` : supra marĝeno
- `lineClamp` : limo de la maksimuma nombro de montritaj linioj

```ts
.filter(Boolean)
```
Procezo, kiu forigas `null` kaj `undefind` el la tabelo. Ĝi malhelpas desegnadon, kiam la paĝa priskribo ne ekzistas.

#### Kategorio
La elemento, kiu montras la kategorion. Ujo por meti la kategorian etikedon estas metita ekstere, kaj la fakta kategoria etikedo interne.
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

#### SVG-generado
Transdonas la desegnan strukturon al Satori kaj generas SVG-bildon.
```ts
const svg = await satori(vnode as any, { width, height, fonts: loadFonts() });
```
- `vnode` : strukturo de la desegnotaj elementoj
- `width` : SVG-larĝo
- `height` : SVG-alto
- `fonts` : tiparoj uzataj por desegnado

#### resvg
Transdonas la SVG-bildon al Resvg.
```ts
const resvg = new Resvg(svg, {
    fitTo: { mode: 'width', value: width },
    font: { loadSystemFonts: false },
});
```
1. Alĝustigas la bildolarĝon al la specifita grando.
2. Ne ŝargas tiparojn instalitajn en la sistemo, kaj uzas nur la kunpakitajn tiparojn.

#### PNG-generado kaj reveno
Konvertas al PNG-formato per Resvg kaj redonas ĝin.
```ts
return resvg.render().asPng();
```

## renderOgImage()
Funkcio, kiu bildigas OGP-bildon.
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
1. Konvertas la generajn parametrojn al JSON-ĉeno kaj uzas ĝin kiel kaŝmemoran ŝlosilon.
2. Akiras la kaŝmemoritan Promise respondan al la specifita ŝlosilo.
3. Se la kaŝmemoro ne ekzistas, generas la bildon per `renderOgImageUncached()`.
4. Se bildgenerado malsukcesas, forigas tiun kaŝmemoran enskribon.
5. Konservas la Promise de la genera procezo en la kaŝmemoro.
6. Redonas la Promise.
