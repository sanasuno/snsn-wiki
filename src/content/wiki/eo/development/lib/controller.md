---
title: Regilbutonoj
description: Disvolvigaj notoj pri montrado de regilbutonoj (la ControllerButton-komponanto kaj :ps-sintakso).
order: 19
aliases: [controller.ts, ControllerButton.astro]
tags: [komponanto, sintakso]
date: 2026-12-28
updated: 2026-12-28
stableId: 24cdbfe7-70d2-4bdb-b977-314d53db1ccf
---
`@components/ControllerButton.astro` montras regilbutonon. Difinoj kaj eniga normaligo estas en `@lib/controller.ts`, kaj la artikola sintakso estas pritraktata de `remarkDirectives` en `@lib/directives/index.ts`. La stilado estas en `@styles/controller.css`.

## Uzado
```astro
<ControllerButton platform="PS" button="×" />
```
En artikolaj tekstoj skribu ĝin kiel enlinian direktivon (diskutaj afiŝoj iras laŭ la sama vojo).

```md
Konfirmu per :ps[×] / :xb[A] / :ns[A]
```

Konfirmu per :ps[×] / :xb[A] / :ns[A]

## Reguloj
- Platformoj estas `PS` / `XB` / `NS` (minuskle `:ps` `:xb` `:ns` en la sintakso).
- Butonnomoj absorbas usklecon kaj plen/duonlarĝon, kaj aliasoj funkcias (PS `X` / `バツ` → ×, `O` / `マル` → ○, krucbutona `上` / `up` → ↑, ktp.).
- Kolorojn portas klasoj (`ctrl-btn--blue` ktp.). Transdoni ilin per CSS-variabloj en enliniaj stiloj ne funkcias, ĉar la artikola sanigilo filtras stil-atributojn.
- La NS-ABXY-koloroj estas pozicia kolorkodo, ne la reala aparata aspekto (blankaj literoj sur grizo).
- Nekonata butono en la artikola sintakso estas eraro. La komponanto defaŭltas al simpla teksto kiel `PS FOO`.
- `role="img"` kaj `aria-label` (ekzemple "PlayStation バツボタン") estas metitaj por ekranlegiloj. `role` / `ariaLabel` estis aldonitaj al la permesataj atributoj de la sanigilo.
