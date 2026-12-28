---
title: Infobox
description: Disvolvigaj notoj pri la Infobox-komponanto kaj ĝia datumrezolva biblioteko.
order: 18
aliases: [infobox.ts, Infobox.astro]
tags: [komponanto, datumoj]
date: 2026-12-28
updated: 2026-12-28
stableId: f01b0792-abb8-420d-b290-5ff064396d88
---
`@components/Infobox.astro` estas dekstre ŝvebanta informkesto. Datumrezolvo kaj kontrolado estas en `@lib/infobox.ts`, kaj ŝargado uzas `loadDataJson` el [[data.ts]]. En artikolaj tekstoj uzu la sube priskribitan `:::infobox`-sintakson.

## Uzado
```astro
<Infobox src="characters" id="1" />
<Infobox title="Titolo" fields={[{ label: 'HP', value: '10' }]} />
```
- `src` ŝargas `src/data/<src>.json`. Rekte donitaj props havas prioritaton super la JSON.
- La objekta formo estas `{ title, image, body, fields }`, kie `fields` estas tabelo de `{ label, value }`.
- La tabela formo elektas elementon per `id`. `name` fariĝas la titolo, `image` / `body` estas uzataj senŝanĝe, kaj ĉiu alia ŝlosilo fariĝas kampolinio. ID-ojn oni komparas kiel ĉenojn, do nombra ID en JSON taŭgas.
- Kampovaloroj povas esti ĉenoj, nombroj, buleoj aŭ tabeloj de tiuj (kom-disigitaj). Ŝlosiloj kun `null` ne kreas linion. Nestitaj objektoj estas eraro.
- Radik-relativa `image`-vojo (`/images/...`) ricevas la bazvojon antaŭe.
- Mankanta dosiero, malĝusta formo aŭ nekonata ID faligas la konstruon per escepto, anstataŭ presi mesaĝon sur la publikigita paĝo.
- Sur mallarĝaj ekranoj (`--sidebar-collapsed`) la ŝvebado ĉesas kaj la kesto okupas la tutan enhavlarĝon.

## Artikola sintakso
`remarkDirectives` en `@lib/directives/index.ts` bildigas direktivan sintakson en artikolaj tekstoj (diskutaj afiŝoj iras laŭ la sama vojo).

:::infobox[Titolo]
Teksto (Markdown permesata)

- Etikedo: valoro
- Etikedo2: valoro2
:::

```md
:::infobox[Titolo]{src="characters" id="1" image="/images/a.png"}
Teksto (Markdown permesata)

- Etikedo: valoro
- Etikedo2: valoro2
:::

::infobox{src="characters" id="1"}
```
- Nur la atributoj `src` / `id` / `title` / `image` estas permesataj; nekonataj atributoj estas eraro. La etikedo `[Titolo]` havas prioritaton super la atributo `title` kaj la JSON-titolo.
- Punktolisto en la formo "Etikedo: valoro" fariĝas kampolinioj kaj havas prioritaton super la JSON-`fields`. Listo, kiu ne kongruas kun la formo, bildigas kiel ordinara teksto.
- La folia formo `::infobox{...}` havas neniun tekston, kaj ĝia etikedo fariĝas la titolo. La enlinia formo `:infobox[...]` ne estas subtenata.
- Nekonataj direktivoj (kiel `:::note`) estas eraro, ĉar ili alie silente malaperus.
- La stilado estas en `@styles/infobox.css`, komuna kun la komponanto. `aside` estis aldonita al la permesataj etikedoj de la sanigilo.
- Ankaŭ JSON-flanka validigo estas strikta: nekonataj ŝlosiloj en la objekta formo, nekonataj ŝlosiloj en `fields`-eroj, kaj duobligitaj `id`-valoroj (inkluzive de mikso de nombro kaj ĉeno) aŭ eroj sen `id` en la tabela formo estas konstruaj eraroj, traktataj kiel tajperaroj.
