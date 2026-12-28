---
title: Grafika API
description: Disvolvigaj notoj pri la grafika datuma API.
order: 7
tags: [Grafiko]
date: 2026-12-07
updated: 2026-12-17
stableId: 8fbd3dde-f09f-4a51-921a-ea715fd2344a
---
Grafikaj datumoj kaj la serĉindekso estas liverataj kiel statika JSON generita dum la konstruado. La datumojn generas [[graph/data.ts]], kaj la respondformato estas `GraphData` (`nodes` kaj `links`) el [[graph/types.ts]].

## Tuta grafiko
`./src/pages/[locale]/api/graph.json.ts` redonas la grafikajn datumojn de la tuta lokaĵo. Ĝin uzas la [[Grafika paĝo]].

```ts
export const getStaticPaths = () => locales.map((locale) => ({ params: { locale } }));

export const GET: APIRoute = async ({ params }) => {
    const { locale } = params;
    if (!locale || !isLocale(locale)) {
        return new Response('Invalid locale', { status: 400 });
    }
    return new Response(JSON.stringify(await getGraphData(locale)), {
        headers: { 'Content-Type': 'application/json' },
    });
};
```
1. Unu dosiero estas generata por ĉiu lokaĵo.
2. `GET` validigas la lokaĵon kaj redonas la rezulton de <code>[[graph/data.ts#getGraphData|getGraphData()]]</code> kiel JSON.

## Najbara grafiko
`./src/pages/[locale]/api/graph/[...slug].json.ts` redonas grafikajn datumojn nur por la specifita paĝo kaj ĝiaj najbaraj paĝoj (paĝoj, al kiuj ĝi ligas, kaj paĝoj, kiuj ligas al ĝi). Ĝin uzas la [[Mini-grafiko]].

```ts
export async function getStaticPaths() {
    const paths = [];
    for (const locale of locales) {
        const data = await getGraphData(locale);
        for (const n of data.nodes) {
            const ids = new Set([n.id]);
            for (const { source, target } of data.links) {
                if (source === n.id) ids.add(target);
                if (target === n.id) ids.add(source);
            }
            paths.push({
                params: { locale, slug: n.id || 'index' },
                props: {
                    data: {
                        nodes: data.nodes.filter((x) => ids.has(x.id)),
                        links: data.links.filter((l) => ids.has(l.source) && ids.has(l.target)),
                    },
                },
            });
        }
    }
    return paths;
}

export const GET: APIRoute = ({ props }) =>
    new Response(
        JSON.stringify(props.data),
        { headers: { 'Content-Type': 'application/json' } }
    );
```
1. Por ĉiu nodo ĝi kolektas la aron de nodoj ligitaj al ĝi per eĝo (ĝi mem, ĝiaj ligceloj kaj paĝoj ligantaj al ĝi).
2. Ĝi elprenas nur la nodojn en la aro kaj la eĝojn, kies ambaŭ finoj estas en la aro, kaj transdonas ilin kiel `props.data`.
3. La vikia ĉefpaĝo havas malplenan ĉenon kiel id, do `index` estas uzata kiel slug. Uzi `undefined` en itinero kun `.json`-sufikso rompus la vojan generadon.
4. `GET` redonas `props.data` kiel JSON senŝanĝe.

## Serĉindekso
`./src/pages/[locale]/api/search.json.ts` redonas la serĉindekson por ĉiu lokaĵo. Ĝin uzas la [[Serĉpaĝo]] kaj la kaplinia serĉo ([[Serĉaj skriptoj]]).

```ts
export const getStaticPaths = () => {
    return locales.map((locale) => ({
        params: { locale },
    }));
};

export const GET: APIRoute = async ({ params }) => {
    const { locale } = params as { locale: Locale };
    const index = await buildSearchIndex(locale);
    return new Response(JSON.stringify(index, null, 0), { headers: { 'Content-Type': 'application/json' } });
}
```
1. Unu dosiero estas generata por ĉiu lokaĵo. La parametrojn generas `getStaticPaths()`, do la lokaĵo ne estas validigata.
2. La enhavo estas tabelo de la DTO (`SearchEntry`) el [[search.ts]], konstruita de `buildSearchIndex()` el la [[Serĉa biblioteko]]. Ĝi enhavas la tutan korpan tekston kaj la enhavon de kodblokoj.
