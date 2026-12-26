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
- `.search-results` forigas la listan stilon, kaj ĉiu `.search-result` estas ĉirkaŭita de kadro. Ĝi konsistas el titolo (`.search-result-title`), eltiraĵo (`.search-result-snippet`), kaj data kaj etikeda meta-informo (`.search-result-meta` / `.search-result-tag`).
- Kongruaj partoj estas ĉirkaŭitaj de `<mark>`-elemento. La koloroj uzas la ĵetonojn `--color-bg-mark` / `--color-text-mark` el [[Temaj CSS-variabloj]], ŝanĝiĝante inter la hela kaj malhela temoj (difinitaj en `@styles/base.css`).
- La kategoria ĉipo estas `.search-result-category`, kaj la rezerva insigno estas `.search-result-fallback`.
- Paĝnumera navigado (`.search-pagination`) estas centrita kaj linifaldas. Ligiloj estas `.search-page-link`, kaj la nuna paĝo estas emfazita en la akcenta koloro per `aria-current="page"`.
