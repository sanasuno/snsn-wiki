---
title: Artikola enpreno
description: Disvolvigaj notoj pri artikola enpreno (transkludo, la Include-komponanto kaj ::include-sintakso).
order: 21
aliases: [include.ts, Include.astro]
tags: [komponanto, sintakso]
date: 2026-12-28
updated: 2026-12-28
stableId: 1afd0fee-e557-4769-a7aa-a8fcb3444feb
---
`@components/Include.astro` enprenas la tekston de alia artikolo. Rezolvo de la celo estas en `@lib/include.ts`, kaj la artikola sintakso kaj bildigo estas pritraktataj de `remarkDirectives` en `@lib/directives/index.ts`. La stilado estas en `@styles/include.css`.

## Uzado
```astro
<Include slug="development/lib/kbd" />
```
En artikolaj tekstoj skribu ĝin kiel folian direktivon (diskutaj afiŝoj iras laŭ la sama vojo).

```md
::include{slug="development/lib/kbd"}
```

## Reguloj
- La slugo iras tra la sama rezolvo kiel vikiligoj (dosiernomo, titolo, aliasoj). Se ĝi ne ekzistas en la petita lokaĵaro, ĝi defaŭltas al la defaŭlta lokaĵaro, kaj la atributo `locale` povas specifi ĝin eksplicite.
- La enprenita teksto bildigas tra vikiligoj, la propra sintakso, la sanigilo kaj kodblokaj kapoj. Sintaksa reliefigo ne estas (same kiel diskutaj afiŝoj).
- Ciklaj referencoj (inkluzive memreferencon), profundo super 5 kaj mankantaj artikoloj faligas la konstruon per escepto anstataŭ presi mesaĝon sur la publikigita paĝo. Ciklodetekto transdonas la enprenan ĉenon eksplicite tra la rekursio. `render(entry)` de Astro nur redonas komponanton kaj la teksto bildigas poste, do detekto dependa de la bildiga kunteksto, kiel AsyncLocalStorage, ne funkcias.
- La kapo ligas al la titolo de la enprenita artikolo. ID-oj el kruda HTML en la teksto ricevas prefikson por eviti kolizion kun la gastiga artikolo, kaj internaj ankroj sekvas.
- Enprenitaj tekstoj ne kalkuliĝas en la serĉindekso, grafo aŭ enhavtabelo de la gastiga artikolo.
