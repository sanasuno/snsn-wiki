---
title: Propra sintakso
description: Infoboxoj, klavmontrado, langetoj, kolumnoj kaj alia artikola sintakso.
order: 3
tags: [gvido, sintakso]
date: 2026-12-28
updated: 2026-12-28
stableId: 1c6d5fc6-84a4-49c4-a6a6-3d7cc6efce36
---
Aldone al regula Markdown, la sekva propra sintakso funkcias en artikolaj tekstoj (kaj diskutaj afiŝoj). Eraroj faligas la konstruon anstataŭ presi erartekston sur la publikigita paĝo.

## Infobox
Montru infoboxon el JSON-datumoj (`src/data/<nomo>.json`).

```md
:::infobox[Titolo]{src="characters" id="1" image="/images/a.png"}
- Etikedo: valoro
- Etikedo2: valoro2
:::
```

La folia formo sen teksto, `::infobox{src="characters" id="1"}`, ankaŭ funkcias. Listeroj en formo "Etikedo: valoro" fariĝas kampaj vicoj kaj havas prioritaton super JSON-valoroj.

## Klavmontrado
Skribi `:kbd[Ctrl+Shift+P]` bildigas :kbd[Ctrl+Shift+P]. La klavo `+` mem estas `:kbd[+]`, kaj en kombinoj `:kbd[Ctrl+ ++]`.

## Regilbutonoj
Skribi `:ps[×]` `:xb[A]` `:ns[A]` bildigas :ps[×] :xb[A] :ns[A]. Aliasoj kiel PS `X` / `バツ` kaj `O` / `マル`, kaj minuskloj, ankaŭ funkcias.

## Ŝlosilvorta kolorigado
Skribi `:color[Flamo]{keyword="fire"}` bildigas :color[Flamo]{keyword="fire"}. Sen `keyword`, la teksto serĉiĝas aŭtomate (:color[氷属性]). La mapado de ŝlosilvortoj al koloroj difiniĝas en `src/data/keyword-colors.json` kaj `src/styles/keyword-color.css`. Aldonu `link` por fari ĝin ligo, `no-bold` por forigi la grason. Rekta koloro kiel `keyword="#ff0000"` ankaŭ funkcias.

## Enpreno de artikoloj
Enprenu la tekston de alia artikolo kiel ĝi estas. Ciklaj referencoj kaj mankantaj artikoloj estas konstruaj eraroj.

```md
::include{slug="guide/writing"}
```

## Langetoj
::::tabs
:::tab[Superrigardo]
Langeta teksto. Sen JS, ĉiuj paneloj stakiĝas vertikale kaj restas legeblaj.
:::
:::tab[Detaloj]
La alia panelo. Sagklavoj ankaŭ movas inter langetoj.
:::
::::

Skribata jene.

```md
::::tabs
:::tab[Superrigardo]
Teksto
:::
:::tab[Detaloj]
Teksto
:::
::::
```

## Kolumnoj
::::columns{cols=2}
:::col
Maldekstra kolumno.
:::
:::col
Dekstra kolumno. Sur mallarĝaj ekranoj ĝi kolapsas al unu kolumno.
:::
::::

Skribata jene. `cols` estas 2 ĝis 4; kiam ellasita, kolumnoj aranĝiĝas aŭtomate laŭ larĝo.

```md
::::columns{cols=2}
:::col
Maldekstra kolumno
:::
:::col
Dekstra kolumno
:::
::::
```

## Naviga skatolo
Metu aron de ligoj al rilataj artikoloj per `::navbox{id="sample"}`. Difinoj estas en `src/data/navboxes.json`.

::navbox{id="sample"}

## Rubia teksto
Vi povas aldoni legadojn kiel :ruby[漢字]{rt="かんじ"}. Skribu ĝin kiel `:ruby[漢字]{rt="かんじ"}`.

## Datumdosieroj
JSON-dosieroj en `src/data/` servas kiel datumfontoj por infoboxoj, ŝlosilvorta kolorigado kaj similaj funkcioj. Ili legiĝas ĉe konstruo; mankantaj dosieroj aŭ rompitaj JSON estas konstruaj eraroj.

## Eskapado de vikiligiloj
Skribi `\[[Paĝnomo]]` montras ĝin tiel, kiel ĝi estas, sen transformi ĝin al ligilo.
