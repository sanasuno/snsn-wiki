---
title: Serĉa CSS
description: Disvolvigaj notoj pri la CSS por la serĉpaĝo.
order: 12
tags: [CSS, Serĉo]
date: 2026-12-17
updated: 2026-12-21
isSubpage: true
stableId: ea1bd484-e5d8-417e-b3d4-4e2afe8a8753
---
`@styles/search.css` estas la dosiero, kiu priskribas la stilojn por la [[Serĉpaĝo]]. Ĝi estas ŝargata nur en la serĉpaĝo. La stilojn por la kaplinia serĉkampo kaj falmenuo prizorgas [[Kaplinia CSS]].

## Serĉbreto kaj rezultoj
- `.search-bar` estas kadrita vico, kiu aranĝas ikonon, la enigan kampon kaj la purigan butonon horizontale; `.search-input` havas neniun kadron kaj uzas la restantan larĝon.
- `.search-status` estas la stata montro por la nombro, senrezulteco kaj tiel plu.
- Kongruaj partoj estas ĉirkaŭitaj de `<mark>`-elemento. La koloroj uzas la ĵetonojn `--color-bg-mark` / `--color-text-mark` el [[Temaj CSS-variabloj]], ŝanĝiĝante inter la hela kaj malhela temoj (difinitaj en `@styles/base.css`).
- Paĝnumera navigado (`.search-pagination`) estas centrita kaj linifaldas. Ligiloj estas `.search-page-link`, kaj la nuna paĝo estas emfazita en la akcenta koloro per `aria-current="page"`.
- Rezultoj estas bildigitaj kun la sama strukturo kaj klasoj kiel listpaĝoj (`list-page-item`-familio), stilataj de `@styles/list-page-item.css`.
