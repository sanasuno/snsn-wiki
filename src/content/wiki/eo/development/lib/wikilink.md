---
title: Vikiligiloj
description: Disvolvigaj notoj pri la prilaboro de vikiligiloj.
order: 7
aliases: [wikilink.ts]
tags: [Vikipaĝoj, Slug]
date: 2026-12-07
updated: 2026-12-25
stableId: 02a23d38-8410-4052-a966-7339b96e5e41
---
`@lib/wikilink.ts` estas biblioteko, kiu provizas Sätteri mdast-kromaĵon, kiu transformas vikiligilan notacion en la teksto al HTML-ligiloj, kaj ligileltiradon por grafika genero.

## Importoj
```ts
import type { Nodes, PhrasingContent } from 'mdast';
import { markdownToMdast, type MdastPluginDefinition } from 'satteri';
import { fileURLToPath } from 'node:url';
import { slug as githubSlug } from 'github-slugger';
import { translations, defaultLocale } from '../i18n/i18n.config';
import { buildCache, resolveSlug } from './slug';
import { normalizeSlugLike } from './slug-core';
```
- Ĉar ĝi estas ŝargata el [[astro.config.ts]], kromnomoj kaj `./i18n`, kiu uzas kromnomojn, ne povas esti importataj. Ĝi ŝargas `../i18n/i18n.config`, `./slug` kaj `./slug-core` per relativa vojo.
- `locales` estas konstruata el la ŝlosiloj de `translations`.

## wikilinkPattern
La regula esprimo, kiu kongruas kun vikiligila notacio. Ĝi estas kundividita de la bildiga flanko kaj la eltirada flanko.

```ts
const wikilinkPattern = '\\[\\[([^\\]|#]+)(?:#([^\\]|]*))?(?:\\|([^\\]]*))?\\]\\]';
```
- Kapto 1: la paĝnomo (unu aŭ pluraj signoj ne inkluzivantaj `]`, `|` aŭ `#`)
- Kapto 2: la rubrikonomo post `#` (laŭvola)
- Kapto 3: la montra teksto post `|` (laŭvola)

La subtenataj notacioj estas la jenaj tri formoj.
- `[[Paĝnomo]]`: la paĝnomo fariĝas la montra teksto tia, kia ĝi estas.
- `[[Paĝnomo|Montra nomo]]`: specifas la montran tekston.
- `[[Paĝnomo#Rubriko]]` / `[[Paĝnomo#Rubriko|Montra nomo]]`: ligas al rubrika ankro ene de la paĝo.

## resolveTarget()
Interna funkcio, kiu determinas la slug-on de la ligilcelo kaj ĉu ĝi ekzistas. Ĝi estas uzata kaj de la bildiga flanko kaj de la eltirada flanko.

```ts
function resolveTarget(pageName: string, slugMap: Record<string, string>, slugs: Set<string>) {
    const has = (s: string) => locales.some((l) => slugs.has(`${l}/${s}`));
    // 実パスの完全一致を、ファイル名・タイトル・alias より優先する
    const direct = normalizeSlugLike(pageName);
    const slug = direct && has(direct) ? direct : resolveSlug(pageName, slugMap);
    const exists = has(slug);
    return { slug, exists };
}
```
1. La ekzistokontrolo estas farata kontraŭ ĉiuj lokaĵoj, ĉar rezerva paĝo estas generata eĉ se ne estas artikolo en la cela lokaĵo.
2. Se la reala vojo akirita per normaligo de la paĝnomo per <code>[[slug-core.ts#normalizeSlugLike|normalizeSlugLike()]]</code> ekzistas, ĝi havas la plej altan prioritaton.
3. Se la reala vojo ne ekzistas, ĝi estas rezoluta el la dosiernomo, titolo aŭ kromnomo per <code>[[slug.ts#resolveSlug|resolveSlug()]]</code>.

## extractWikiLinks()
Funkcio, kiu redonas, sen duoblaĵoj, la slug-ojn (sen lokaĵo) de ekzistantaj paĝoj, al kiuj vikiligiloj en la teksto montras. Ĝi estas uzata en la genero de grafikaj datumoj ([[graph/data.ts]]).

```ts
export function extractWikiLinks(body: string, slugs: Set<string>, slugMap: Record<string, string>): string[] {
    const found = new Set<string>();
    const pattern = new RegExp(wikilinkPattern, 'g');
    const visit = (node: Nodes) => {
        if (node.type === 'link' || node.type === 'linkReference') return;
        if (node.type === 'text') {
            for (const m of node.value.matchAll(pattern)) {
                const { slug, exists } = resolveTarget(m[1].trim(), slugMap, slugs);
                if (exists) found.add(slug);
            }
        }
        if ('children' in node) (node.children as Nodes[]).forEach(visit);
    };
    visit(markdownToMdast(body) as Nodes);
    return [...found];
}
```
1. Transformas la tekston al mdast (la enhavo estas nur ordinara Markdown).
2. Trairas la AST-on rekursive. La interno de ligilelementoj (`link` / `linkReference`) ne estas trairata.
3. Rezolutas la vikiligilojn ene de tekstnodoj per `resolveTarget()` kaj kolektas nur ekzistantajn paĝojn en `Set`.
- Ĉar ĝi trairas la saman AST-on kiel la bildiga flanko (`remarkWikiLinks()`) kaj celas nur la samajn tekstnodojn, la grafikaj eĝoj kongruas kun la ligiloj reale bildigitaj.

## remarkWikiLinks()
Sätteri mdast-kromaĵo, kiu transformas vikiligilojn al HTML-ligiloj. Ĝi estas registrita en la `markdown.processor` de [[astro.config.ts]].

```ts
export function remarkWikiLinks(options: { base?: string; locale?: string } = {}): MdastPluginDefinition {
    const base = options.base?.replace(/\/$/, '') ?? '';
    return {
        name: 'remark-wiki-links',
        text(node, ctx) {
            const parent = ctx.parent(node);
            if (parent && (parent.type === 'link' || parent.type === 'linkReference')) return; // ネスト防止

            const filePath = ctx.fileURL?.protocol === 'file:' ? fileURLToPath(ctx.fileURL) : '';
            const rawLocale = filePath.match(/src[\/]content[\/](?:wiki|talk)[\/]([^\/]+)/)?.[1];
            // トーク投稿などファイルに紐付かない Markdown では locale を明示する
            const currentLocale = isLocale(options.locale)
                ? options.locale
                : isLocale(rawLocale) ? rawLocale : defaultLocale;

            const { map: slugMap, slugs } = buildCache();
            // ...（後述）
        },
    };
}
```
1. Se la patro de la tekstnodo estas ligilelemento, faras nenion (por preventi nestitajn ligilojn).
2. La nuna lokaĵo estas `options.locale`, se specifita; alie ĝi estas determinita el la vojo de la prilaborata dosiero (`src/content/wiki/<locale>/...` aŭ `src/content/talk/<locale>/...`). Se ĝi ne povas esti determinita, la defaŭlta lokaĵo estas uzata. Por Markdown ne ligita al dosiero, kiel tekstoj de diskutafiŝoj (vidu la [[Diskuta biblioteko]]), `locale` estas specifata eksplicite.
3. Akiras la slug-mapon kaj la slug-aron per <code>[[slug.ts#buildCache|buildCache()]]</code>.

La anstataŭiga prilaboro por ĉiu kongruo estas la jena.
```ts
while ((m = pattern.exec(text)) !== null) {
    if (m.index > last) newNodes.push({ type: 'text', value: text.slice(last, m.index) });

    const pageName = m[1].trim();
    const anchor = m[2]?.trim() ?? '';
    const displayText = m[3]?.trim() || pageName;
    const { slug, exists } = resolveTarget(pageName, slugMap, slugs);

    // ロケールは現在のまま（無ければ fallback ページが表示される）
    const href = `${base}/${currentLocale}/wiki/${slug ? `${slug}/` : ''}${anchor ? `#${githubSlug(anchor)}` : ''}`;

    newNodes.push({
        type: 'link',
        url: href,
        data: {
            hProperties: {
                class: exists ? 'wikilink' : 'wikilink wikilink-missing',
                'data-page': slug,
            },
        },
        children: [{ type: 'text', value: displayText }],
    });
    last = m.index + m[0].length;
}
```
1. Lasas la tekston antaŭ la kongruo kiel tekstnodon tian, kia ĝi estas.
2. Eltiras la paĝnomon, ankron kaj montran tekston. Se la montra teksto estas malplena, uzas la paĝnomon.
3. Rezolutas la ligilcelon per `resolveTarget()`.
4. Generas `href` konservante la nunan lokaĵon. Se ne estas artikolo en la cela lokaĵo, la rezerva paĝo estas montrata. La ankro estas transformata per `github-slugger` al la sama formo kiel rubrikaj ID-oj.
5. Generas ligilnodon. Ekzistantaj paĝoj ricevas la klason `wikilink`, kaj paĝoj, kiuj ne ekzistas, ricevas la klason `wikilink wikilink-missing`. La rezoluta slug estas ĉiam metata en la atributon `data-page`.

Tekstnodoj sen kongruoj ne estas anstataŭigataj kaj estas redonataj tiaj, kiaj ili estas. La aspekto de mankantaj ligiloj estas kolorkodita per `.wikilink-missing` en [[CSS de ĉefa enhavo]].

Eskapitaj formoj kiel `\[[Paĝnomo]]` ne estas transformataj al ligiloj. Ĉar eskap-informo malaperas el la valoro de la teksta nodo, ĝi estas determinata per kongruigo kun la originala fonto (`ctx.source` en la kromprograma kunteksto). Ankaŭ `extractWikiLinks()` por la grafeo ne kalkulas eskapojn.
