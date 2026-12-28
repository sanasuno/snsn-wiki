---
title: Serĉaj skriptoj
description: Disvolvigaj notoj pri la skriptoj de kaplinia serĉo kaj serĉpaĝo.
order: 13
aliases: [header-search.ts, search-page.ts, search-render.ts, search-loader.ts]
tags: [Serĉo]
date: 2026-12-17
updated: 2026-12-25
stableId: 28d2263e-617e-47ad-a3b7-33212d5ca550
---
Estas kvar klientaj skriptoj ĉirkaŭ serĉo. Pri la serĉa specifo kaj indeksa formato, vidu [[Serĉa biblioteko]].

## header-search.ts
`setupHeaderSearch()` prizorgas la falmenuon de la serĉkampo en la [[Kaplinio]]. Ĝi estas vokata el la [[Ĉefa skripto]].

- La indekso estas malfrue ŝargata ĉe la unua fokuso per la komuna ŝargilo `loadSearchIndex()` (search-loader.ts, priskribita sube). Se ŝargado malsukcesas, ĝi reprovas ĉe la sekva fokuso aŭ enigo.
- Enigo estas prilaborata kun 150ms prokrasto (debounce), kaj la supraj 8 rezultoj estas montrataj kun titolo kaj fragmento. Ligilo «Vidi ĉiujn rezultojn» (ligilo al la serĉpaĝo kun `?q=`) estas aldonita ĉe la fino. Se ne estas rezultoj, tio estas indikata.
- La sagoklavoj supren/malsupren elektas kandidaton (ĝisdatigante `aria-activedescendant` kaj `aria-selected`); Enter iras al la elektita kandidato, kaj Enter sen elektita kandidato sendas la formularon kaj navigas al la [[Serĉpaĝo]]. La falmenuo fermiĝas per Escape (eĉ sen fokuso en la eniga kampo), per klako ekstere, aŭ kiam fokuso moviĝas ekster la serĉkampon; premi ArrowDown dum fermita remalfermas ĝin, se estas serĉdemando.
- Klavoperacioj dum IME-komponado (`isComposing`) ne elektas nek konfirmas kandidatojn. Se fokuso estis moviĝinta ekster la serĉkampon antaŭ ol ŝargado aŭ la prokrasto finiĝis, la falmenuo ne estas malfermata.

## search-page.ts
La skripto ŝargata el la [[Serĉpaĝo]].

- Serĉas kun `?q=` / `?page=` de la URL kiel komenca stato, kaj ĝisdatigas la rezultojn kaj la URL (`history.replaceState`) laŭ enigo (200ms prokrasto). Ŝanĝi la serĉdemandon revenigas al la unua paĝo. La puriga butono forigas la serĉdemandon kaj revenigas fokuson al la eniga kampo.
- Rezultoj estas 50 po paĝo, montrante titolon, kategorian etikedeton, fragmenton, kreo-/ĝisdatigan daton (kun `<time datetime>`) kaj etikedajn ligilojn. Rezultoj sen artikolo en la montra lokaĵo ricevas la saman rezervan insignon kiel la lista paĝo (indikante, ke ĝi estas netradukita, kun la lingvonomo). Kiam estas pli ol 50 rezultoj, la nombromontro ankaŭ montras la montratan intervalon. La nombro, senrezulta, ŝargada kaj erara statoj estas montrataj en stata montro (`aria-live="polite"`).
- Paĝumaj ligiloj estas ordinaraj `<a href>`. Ordinara klako bildigas surloke kaj lasas historieron per `history.pushState`; klako kun modifa klavo estas lasita al la defaŭlta konduto de la retumilo. Post moviĝo, fokuso moviĝas al la nombromontro kaj la paĝo rulumiĝas al la pozicio de la serĉkampo.
- Ĉe retumila malantaŭen/antaŭen (`popstate`), la serĉdemando kaj paĝo estas restarigitaj el la URL. Eksterintervala `page` estas korektita al valida valoro kaj la URL estas ankaŭ reverkita.
- La indekso estas ŝargata per la komuna ŝargilo `loadSearchIndex()`. Se ŝargado malsukcesas, ĝi reprovas ĉe la sekva enigo aŭ sendo.
- Petnumero garantias ordon, por ke enigo ŝanĝiĝanta dum ŝargado de la indekso ne anstataŭigu per malnovaj rezultoj.

## search-loader.ts
La komuna ŝargilo por la indekso (`/<locale>/api/search.json`).

- `loadSearchIndex(locale)` kaŝmemorigas la alportrezulton (Promise) po lokaĵo kaj dividas ĝin inter la kaplinio kaj la serĉpaĝo. La alportrezulto estas validigata per `parseSearchIndex()` el [[search.ts]].
- Se ŝargado malsukcesas, la kaŝmemoro estas forĵetita, do la sekva voko reprovas.

## search-render.ts
Bildigaj helpiloj komunaj al la kaplinio kaj la serĉpaĝo.

- `searchEntryUrl()` redonas la vikipaĝan URL de serĉero en la montra lokaĵo.
- `appendHighlighted()` aldonas tekston kun la serĉdemand-kongruaj partoj ĉirkaŭitaj de `<mark>` al gepatra elemento. Ĝi estas konstruata per `textContent` kaj tekstaj nodoj anstataŭ `innerHTML`, do HTML en titoloj aŭ korpoteksto neniam estas plenumata tiel, kiel ĝi estas.
