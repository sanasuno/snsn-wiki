---
title: Lightbox-skripto
description: Disvolvigaj notoj pri la lightbox-skripto por pligrandigi bildojn en artikoloj.
order: 14
aliases: [lightbox.ts]
tags: [Aranĝo]
date: 2026-12-26
updated: 2026-12-26
stableId: 27f88f57-ab61-4329-9cb1-5ddd7d56f0b4
---
`@scripts/lightbox.ts` estas lightbox, kiu pligrandigas bildojn en artikoloj je klako. Ĝi estas vokata el [[Ĉefa skripto]]. Ĝi uzas neniun eksteran bibliotekon kaj estas realigita per la denaska elemento `<dialog>` (`showModal()`).

## Specifo
- Ĝi celas bildojn ene de `.article-content`. Bildoj envolvitaj en ligiloj estas ekskluditaj, por doni prioritaton al navigado al la ligila celo.
- Ĉiu bildo estas envolivita en `button.lightbox-trigger`, por fari ĝin butono (`aria-haspopup="dialog"`, kun etikedo en la formo "Pligrandigi bildon: alt-teksto"). Per klavaro, ĝi estas atingebla per Tab kaj malfermebla per Enter / Space.
- La pligrandigita vido estas `<dialog class="lightbox">`, kunmetita en JS kaj malfermita per `showModal()`. Ĝi fermiĝas per Esc (norma konduto), klako sur la fono, aŭ la fermbutono (×). Je fermo, la fokuso revenas al la butono, kiu malfermis ĝin (norma konduto).
- Se la paĝo havas plurajn bildojn, la antaŭa/sekva butonoj (‹ / ›) kaj la klavoj ← / → movas inter ili (cirklante ĉe la finoj). Ankaŭ kalkulilo "nuna pozicio / totalo" estas montrata. Kun nur unu bildo, la antaŭa/sekva butonoj kaj la kalkulilo ne estas montrataj.
- La subteksto montras la `title` de la bildo, aŭ ĝian `alt`, se titolo mankas. Se ambaŭ mankas, neniu subteksto estas montrata.
- Dum ĝi estas malfermita, la fona rulumo estas haltigita (`body.lightbox-open`).
- La etikedaj tekstoj estas transdonataj de [[Ĉefa aranĝo]] per atributoj `data-lightbox-*-label` sur la elemento `html` (tradukŝlosiloj `lightbox.open` / `lightbox.close` / `lightbox.prev` / `lightbox.next`).
- La aspekto uzas la klasojn `.lightbox` en [[CSS de ĉefa enhavo]]; ĉar ili uzas temajn variablojn, kaj hela kaj malhela temoj estas subtenataj. La fono (`::backdrop`) estas duontravidebla nigra en ambaŭ temoj.
- Kun JS malŝaltita, bildoj nek fariĝas butonoj nek ricevas dialogon; ili estas montrataj ordinare.

## Testoj
`tests/lightbox.test.ts` fiksas la purajn funkciojn por la cirklado antaŭen/malantaŭen kaj la elekto de subteksto ([[Testoj]]). La DOM-manipulado mem estas kovrata de konstrua kontrolado kaj kontrolado en reala retumilo.
