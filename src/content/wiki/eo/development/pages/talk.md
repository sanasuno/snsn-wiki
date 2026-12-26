---
title: Diskutpaĝoj
description: Disvolvigaj notoj pri la itineroj de diskutpaĝoj (redakta diskuto).
order: 13
tags: [Itineroj, Diskuto]
date: 2026-12-25
updated: 2026-12-25
stableId: c3bd341e-002f-42c8-938f-7c077b8ba0c0
---
`./src/pages/[locale]/talk/[...slug].astro` estas la dinamik-itinerada paĝo por diskutpaĝoj (redaktaj diskutoj). Ĝi estas generata por ĉiu artikolo, kaj por artikoloj sen diskuta dosiero ĝi montras malplenan staton (krea gvidilo). Kongruigado estas farata per `stableId` de la artikolo, do la URL sekvas la nunan slug de la artikolo. Vidu la [[Diskuta biblioteko]] pri la logiko kaj `docs/talk.md` en la deponejo pri kiel skribi ilin.

## getStaticPaths()
- Se `talkPage` en [[site.config.ts]] estas `false`, ĝi redonas malplenan tabelon kaj neniuj diskutpaĝoj estas generataj.
- Unue ĝi validigas la kongruigadon (orfoj kaj duoblaĵoj) per `validateTalkPages()`.
- Ĝi solvas ĉiujn artikolojn per `resolveWikiPages()` el [[pages.ts]], kaj preterlasas artikolojn sen `stableId`, ĉar ili ne povas esti kongruigitaj.
- Por ĉiu artikolo ĝi transdonas kiel props la diskuton en tiu lokaĵo kaj la liston de lokaĵoj, kie diskuto ekzistas (`talkLocales`, por alternativaj ligiloj).

## Montro
- Ĝi transdonas `type="talk"`, `noindex={true}` kaj `showSubpanel={false}` al la [[Ĉefa aranĝo]]. La OGP-bildo indikas la saman URL kiel la responda vikipaĝo.
- La korpo de la diskuta dosiero estas montrata kiel antaŭparolo (kiel la premisoj kaj konkluda resumo de la diskuto).
- Nesolvitaj temoj estas montrataj senŝanĝe, kaj solvitaj temoj estas montrataj falditaj per `<details>`. Afiŝoj estas en kreskanta data ordo, kaj korpoj estas bildigataj per `renderTalkPost()`.
- Se ne estas temoj, krea gvidilo (dosiera vojo kaj ŝablono) estas montrata kiel la malplena stato. La konvencio estas meti la dosieron kun la sama nomo kiel la artikolo, sed la aŭtoritata kongruiga ŝlosilo estas `articleStableId`.
- Diskutpaĝoj estas `noindex` kaj ne estas inkluzivitaj en la retejmapo, reteja serĉo, lastaj ĝisdatigoj aŭ flankbreto ([[Itinera listo]]). Ili estas celataj esti atingataj nur el la diskuta ligilo en la artikola paĝo ([[Ĉefa enhavo]]).
- La aspekton prizorgas `@styles/talk.css`, ŝargata nur en ĉi tiu paĝo.
