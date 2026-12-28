---
title: Klavmontrado
description: Disvolvigaj notoj pri montrado de klavkombinaĵoj (la Kbd-komponanto kaj :kbd-sintakso).
order: 18
aliases: [kbd.ts, Kbd.astro]
tags: [komponanto, sintakso]
date: 2026-12-28
updated: 2026-12-28
stableId: 0752b768-98b2-49d9-aee5-2734d5575ae4
---
`@components/Kbd.astro` montras klavkombinaĵon. Analizado estas en `parseKeys` en `@lib/kbd.ts`, kaj la artikola sintakso estas pritraktata de `remarkDirectives` en `@lib/directives/index.ts`. La stilado estas en `@styles/kbd.css` kaj validas ankaŭ por kruda HTML-`<kbd>`.

## Uzado
```astro
<Kbd keys="Ctrl+Shift+P" />
```
En artikolaj tekstoj skribu ĝin kiel enlinian direktivon (diskutaj afiŝoj iras laŭ la sama vojo).

```md
Konservu per :kbd[Ctrl+Shift+P]
```
Konservu per :kbd[Ctrl+Shift+P]

## Analizaj reguloj
- Klavoj estas disigitaj per `+`, kaj ĉirkaŭa blankspaco estas ignorata.
- `++` estas laŭvorta `+` ene de klavnomo (`Ctrl++` estas unu klavo, "Ctrl+").
- La klavo `+` mem skribiĝas sola kiel `+`, aŭ `Ctrl+ ++` en kombinaĵo.
- Malplena `:kbd[]` estas eraro. Nekonataj enliniaj direktivoj okazas ankaŭ en ordinara teksto, do ili restas kiel sia origina teksto.
- La bildigo ĉirkaŭas la tutan kombinaĵon per ekstera `kbd`: `<kbd class="kbd-combo"><kbd>Ctrl</kbd>…</kbd>`.
