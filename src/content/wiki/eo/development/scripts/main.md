---
title: Ĉefa skripto
description: Disvolvigaj notoj pri la ĉefa skripto.
order: 1
tags: [Aranĝo]
date: 2026-10-26
updated: 2026-12-26
stableId: d6adba26-798f-4602-83dc-0092b4cee195
---
`@scripts/main.ts` estas dosiero, kiu kunigas la skriptojn ŝargatajn de la ĉefa aranĝo.

```ts
import { themeToggle } from '@scripts/theme';
import { sidebarToggle, sidebarSections, revealCurrentLink } from '@scripts/sidebar';
import { languageSwitch } from '@scripts/languageSwitch';
import { setUpToc } from '@scripts/toc';
import { setupSubpanelDrawer } from '@scripts/subpanel';
import { localizeFallbackLinks } from '@scripts/fallbackLinks';
import { setupHeaderSearch } from '@scripts/headerSearch';
import { setupCodeBlockCopy } from '@scripts/codeBlock';
import { setupLightbox } from '@scripts/lightbox';

themeToggle();
sidebarToggle();
sidebarSections();
revealCurrentLink();
languageSwitch();
setUpToc();
setupSubpanelDrawer();
localizeFallbackLinks();
setupHeaderSearch();
setupCodeBlockCopy();
setupLightbox();
```

- `themeToggle()` : Tema ŝanĝo ([[Tema skripto]])
- `sidebarToggle()` / `sidebarSections()` / `revealCurrentLink()` : Operacioj de la flankbreto ([[Flankbreta skripto]])
- `languageSwitch()` : Lingva ŝanĝo ([[Lingvoŝanĝa skripto]])
- `setUpToc()` : Elstarigo de la nuna pozicio en la enhavtabelo ([[Enhavtabela skripto]])
- `setupSubpanelDrawer()` : Tirkesto de la subpanelo ([[Subpanela skripto]])
- `localizeFallbackLinks()` : Reverko de ligiloj en rezervaj vidoj ([[Rezerva ligila skripto]])
- `setupHeaderSearch()` : Falmenuo de la serĉkampo en la kaplinio ([[Serĉaj skriptoj]])
- `setupCodeBlockCopy()` : Ŝaltado de la kopibutonoj de kodblokoj ([[Kodblokoj]])
- `setupLightbox()` : Pligrandigo de bildoj en artikoloj ([[Lightbox-skripto]])

Ĉiu funkcio faras nenion sur paĝoj, kie ĝiaj celaj elementoj ne ekzistas, do ili ĉiuj povas esti vokataj unuece sur ĉiu paĝo. La skriptoj por la mini-grafiko, la grafika paĝo, la serĉpaĝo kaj la paĝlisto (filtrado kaj ordigado) estas ŝargataj aparte el siaj respektivaj komponantoj kaj paĝoj.
