---
title: Artikola sintakso (superrigardo de directives)
description: Disvolvaj notoj pri la ĝenerala strukturo kaj komuna politiko de la propra sintaksa kromprogramo.
order: 25
aliases: [directives.ts, remarkDirectives]
tags: [記法, ライブラリ]
date: 2026-12-28
updated: 2026-12-28
stableId: 1d8f3786-2a5f-49aa-962e-1d24f0d5f4ae
---
`@lib/directives/` estas la Sätteri-mdast-kromprogramo `remarkDirectives`, kiu bildigas la propran sintakson (direktivojn) uzeblan en artikolaj tekstoj kaj diskuto-afiŝoj. Por uzantaj skribinstrukcioj vidu [[Propra sintakso]]; detaloj de ĉiu notacio estas sur la unuopaj paĝoj en la suba tabelo.

## Listo de notacioj
| Notacio | Formo | Efektivigo | Detaloj |
|---|---|---|---|
| `:::infobox[Titolo]{src="…"}` / `::infobox{…}` | Uja / folia | `directives/infobox.ts` | [[Infobox]] |
| `::include{slug="…"}` | Folia | `directives/include.ts` | [[Artikola enpreno]] |
| `::::tabs` / `:::tab[Etikedo]` | Uja | `directives/layout.ts` | [[Langetoj]] |
| `::::columns{cols=2}` / `:::col` | Uja | `directives/layout.ts` | [[Kolumna aranĝo]] |
| `:kbd[Ctrl+Shift+P]` | Enlinia | `directives/inline.ts` | [[Klavmontrado]] |
| `:ps[×]` `:xb[A]` `:ns[A]` | Enlinia | `directives/inline.ts` | [[Regilbutonoj]] |
| `:color[Teksto]{keyword="fire"}` | Enlinia | `directives/inline.ts` | [[Ŝlosilvorta kolorigado]] |
| `:ruby[漢字]{rt="かんじ"}` | enlinia | `directives/inline.ts` | [[Rubia teksto]] |
| `::navbox{id="sample"}` | folia | `directives/layout.ts` | [[Naviga skatolo]] |
| `::datatable{src="datatable-sample"}` | folia | `directives/layout.ts` | [[Datumtabelo]] |

Komunaj partoj (kreado de mdast-nodoj, validigo de atributoj, detekto de etikedoj) estas en `directives/mdast.ts`, kaj la disdonado estas en `directives/index.ts`. La korpo de `remarkDirectives`, bezonata por rekursia enprena bildigado, estas injektata el index por eviti cirklajn importojn. La ĝeneralan bildigan dukton (ordon kun [[Vikiligiloj]], sanigado kaj la kodbloka kaplinio) difinas `@lib/markdown-pipeline.ts`.

## Komuna politiko
- Nekonataj blokaj direktivoj kaj nekonataj atributoj estas traktataj kiel tajperaroj kaj faligas la konstruadon per escepto. Neniu erarteksto estas montrata sur publikaj paĝoj.
- Nekonataj enliniaj direktivoj okazas ankaŭ en ordinara prozo (ekzemple `node:test`), tial ili estas restarigitaj al la originala ĉeno kun ĝia originala formatado. `:foo{bar=1}` estas montrata kiel :foo{bar=1}.
- Atributoj estas validigitaj laŭ permeslisto por ĉiu notacio. Ankaŭ la traktado de senvaloraj kaj flagaj atributoj estas eksplicita por ĉiu notacio (ekzemple `no-bold` en `:color`).
- En la serĉindekso, nur la strukturaj partoj de la notacio (nomo kaj atributoj) estas forigitaj; etikedoj kaj teksto restas (vidu [[Serĉa biblioteko]]). Notacio citita ene de kodblokoj restas kiel teksto.

## Ekzemploj
Enlinia uzo aspektas kiel klavmontrado :kbd[Ctrl+Shift+P], regilbutonoj :ps[×] :xb[A] :ns[A], kaj kolorigado :color[Fajro]{keyword="fire"}.

:::infobox[Ekzemplo]
- Speco: infobox
- Bildigas ankaŭ sen src
:::

::::tabs
:::tab[Superrigardo]
Langeta teksto.
:::
:::tab[Detaloj]
La alia panelo.
:::
::::

::::columns{cols=2}
:::col
Maldekstra kolumno.
:::
:::col
Dekstra kolumno.
:::
::::

Artikola enpreno estas skribata jene (montrata ĉi tie kiel kodo).

```md
::include{slug="guide/writing"}
```

## Testoj
`tests/directives.test.ts` fiksas bildigadon kaj erarojn por ĉiu notacio kaj restarigon de nekonataj enliniaj direktivoj (vidu [[Testoj]]).
