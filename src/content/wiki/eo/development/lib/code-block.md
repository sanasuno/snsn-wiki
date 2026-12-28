---
title: Kodblokoj
description: Disvolvigaj notoj pri la hast-kromaĵo, kiu aldonas kaplinion kun lingvonomo kaj kopibutono al kodblokoj.
order: 15
aliases: [code-block.ts]
tags: [Disvolvigo]
date: 2026-12-25
updated: 2026-12-25
stableId: c20e0d33-d2a1-45de-be40-89cd2fb0249f
---
`@lib/code-block.ts` estas Sätteri hast-kromaĵo, kiu aldonas kaplinion kun lingvonomo kaj kopibutono al kodblokoj.

- Alinomaj importoj estas malpermesitaj, ĉar ĝi estas ŝargita el [[astro.config.ts]].
- Kodblokoj en diskutaj afiŝoj ([[Diskuta biblioteko]]) ricevas la saman kaplinion.

## codeBlockHeader()
Envolvas la `pre`-elementon en `div.code-block` kaj aldonas kaplinion (`div.code-block-header`). La kaplinio enhavas la lingvonomon (`span.code-block-lang`) kaj kopibutonon (`button.code-block-copy`).

- La [[Sanigilo]] forigas `button`-elementojn en la enhavo, do ĉi tio devas esti metita post `sanitizeRawHtml()`. Butonoj skribitaj kiel kruda HTML en la enhavo estas forigitaj kiel antaŭe, kaj nur la butono aldonita de la kodo restas.
- La lingvo estas prenita el la `data-language`-atributo de la Shiki-kolorita `pre`, aŭ, se ĝi mankas, el la `language-*`-klaso de `code` (ekzemple nekoloritaj diskutaj afiŝoj).
- Sen specifita lingvo (inkluzive de `plaintext` / `text`), la lingvonomo ne estas montrita kaj la kaplinio enhavas nur la kopibutonon. Valoroj, kiuj ne aspektas kiel lingva ID (kiel arbitra ĉeno skribita en la `data-language` de kruda HTML), ankaŭ ne estas montritaj.
- Pro la funkciado de `wrapNode`, la kaplinio finiĝas post la `pre` en la DOM, do ĝia montra pozicio estas movita supren per CSS (flex `order`) ([[CSS de ĉefa enhavo]]).

## languageLabel()
Pura funkcio, kiu redonas la montran nomon por lingva ID. Ĝi enhavas mapigan tabelon kiel `ts` → `TypeScript` kaj `sh` → `Shell`, kaj redonas la lingvan ID senŝanĝe por io ajn ne en la tabelo. Por la ekvivalento de neniu specifita lingvo, ĝi redonas `undefined`.

## Aktivigo de la kopibutono
La butono mem estas eldonita dum konstruado, sed la etikeda teksto kaj klaktraktado estas aldonitaj de `setupCodeBlockCopy()` en `@scripts/code-block.ts` ([[Ĉefa skripto]]). Ĝis ĝi estas aktivigita, la butono estas kaŝita per CSS, do neniu nepremebla butono estas montrita kiam JS estas malŝaltita, dum la lingvonomo kaj la kodo mem restas legeblaj. Kiam ankaŭ lingvonomo mankas, la tuta kaplinio estas kaŝita.

- La etikeda teksto estas transdonita de la [[Ĉefa aranĝo]] per atributoj kiel `data-copy-label` sur la `html`-elemento (tradukŝlosiloj `code.copy` / `code.copied` / `code.copyFailed`).
- Kopiado uzas la Clipboard API, kun rezerva `execCommand('copy')` en medioj, kie ĝi ne estas disponebla. Sukceso aŭ malsukceso estas anoncita per interŝanĝo de la butona etikedo dum 2 sekundoj.

## Testoj
`tests/code-block.test.ts` fiksas la lingvonoman konvertadon, la kaplinian aldonadon kaj la ordon kun la sanigilo (ke `button`-elementoj en la enhavo estas forigitaj) ([[Testoj]]).
