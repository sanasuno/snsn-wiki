---
title: Serĉa biblioteko
description: Disvolvigaj notoj pri la serĉ-rilata biblioteko.
order: 12
aliases: [search.ts, search/entry.ts, search/build.ts]
tags: [Disvolvigo, Serĉo]
date: 2026-12-16
updated: 2026-12-25
stableId: e5209cf2-e690-4a5a-bd1a-22546e155bfd
---
La serĉo funkcias per legado, ĉe la kliento, de statika indeksa JSON generita dum la konstruo (`/<locale>/api/search.json`) kaj mallarĝigo per parta kongruo. Ne ekzistas servilflanka serĉmotoro.

## Strukturo
| Dosiero | Rolo |
|---|---|
| `@lib/search/entry.ts` | La DTO-tipo `SearchEntry`, validigo, normaligo, demandodividado |
| `@lib/search/query.ts` | Plenumo kaj poentado de `searchEntries()` |
| `@lib/search/text.ts` | `mdToText()` kaj kodbloka eltirado |
| `@lib/search/highlight.ts` | Reliefigo kaj fragmenta eltirado |
| `@lib/pagination.ts` | `paginate()`, `getPageNumbers()` (sendependa de serĉo) |
| `@lib/search/build.ts` | Nur por la konstrutempo. `buildSearchIndex(locale)` konstruas la indekson |
| `@lib/search/entry-build.ts` | Pura funkcio `toSearchEntry()`, kiu konvertas unu artikolon al serĉero |
| `src/pages/[locale]/api/search.json.ts` | La indeksa JSON-finpunkto por ĉiu lokaĵo |
| `@scripts/header-search.ts` | La serĉkampo en la kaplinio. Falmenuo dum tajpado (la 8 plej bonaj rezultoj), Enter iras al la serĉpaĝo |
| `@scripts/search-page.ts` | La serĉpaĝo. Traktas `?q=` / `?page=` kiel la komencan staton kaj ĝisdatigas la rezultojn kaj la URL-on dum la uzanto tajpas aŭ moviĝas inter paĝoj |
| `@scripts/search-render.ts` | Kundividitaj helpiloj por bildigi rezultojn (konstruitaj per `textContent` kaj `<mark>`, sen uzi `innerHTML`) |
| `@scripts/search-loader.ts` | La kundividita indeksa ŝargilo `loadSearchIndex(locale)` (kaŝmemorita por ĉiu lokaĵo; ĉe malsukceso la kaŝmemoro estas forĵetata kaj la sekva provo reprovas) |

## Indekso (DTO)
`CollectionEntry` ne estas eldonata tia, kia ĝi estas; ĝi estas transformata en DTO kun nur la necesaj kampoj.

```ts
export interface SearchEntry {
    id: string;          // ページID（URL 生成に使う）
    locale: Locale;      // 記事本文のロケール（表示ロケールと異なる場合はフォールバック）
    isSubpage: boolean;  // サブページかどうか
    category?: string;   // 末端カテゴリのパス（サブページは親ページ基準。ビルド時に導出済み）
    title: string;
    aliases?: string[];  // 別名（スラッグや他の表記。無ければ省略）
    body: string;        // Markdown 除去済み本文プレーンテキスト全文（上限20000字）
    code?: string;       // コードブロックの中身（空白を畳んだテキスト、最大8000字）
    tags: string[];
    date?: string;       // 作成日 YYYY-MM-DD（無ければ省略）
    updated?: string;    // 更新日 YYYY-MM-DD（無ければ省略）
}
```

- Artikoloj estas elektataj per `getUniquePagesByLocale()` el [[pages.ts]], kiu preferas la montrolokaĵon kaj kunigas al unu ero por ĉiu slug. En lokaĵoj sen tradukita artikolo, la rezerva artikolo estas inkludita, tial nuntempe la indeksoj de en/eo estas preskaŭ identaj al ja. Dum la tradukoj multiĝos, la enhavo diferencos laŭ lokaĵo.
- La serĉceloj estas `title` / `aliases` / `tags` / `body` / `code`. `aliases` estas la frontmatter-aj kromnomoj, kaj ili kongruas kun la sama pezo kiel la titolo (por ke paĝoj estu troveblaj laŭ dosiernomo ktp.). Ankaŭ la alternativa teksto de bildoj kaj la enhavo de aŭtoligiloj (kiel `<https://…>`) restas en `body`. La enhavo de kodblokoj ne estas forigata: `extractCodeText()` forigas nur la barilon kaj la lingvonomon kaj konservas la reston en `code`, tiel ke serĉoj trafas ankaŭ `const` kaj funkci-nomojn. Ankaŭ enlinia kodo konservas sian enhavon en `body`. Markdown-simboloj mem (bariloj, rubrikaj signoj, ligilaj URL-oj ktp.) ne produktas trafojn.
- Por rezultoj, kiuj kongruas nur en kodo, ankaŭ la fragmento estas prenata el la kodo (`extractEntrySnippet()`).
- La tuta teksto estas serĉebla (la limo de `body` estas 20 000 signoj kaj la limo de `code` estas 8 000 signoj; je 2026-12-16, ĉiuj artikoloj estas ene de ambaŭ limoj). Ĉar la indekso estas ŝargata malfrue, foliumado sen uzo de la serĉo ne estas trafata. Se la nombro de artikoloj kreskos kaj la indekso fariĝos peza, malaltigi la limon de `body` estas la alĝustiga punkto.

## Serĉspecifo
- La serĉdemando estas dividata laŭ blankspacoj (inkluzive de plenlarĝaj spacoj), kaj pluraj vortoj estas kombinitaj per AND.
- La komparo estas parta kongruo post NFKC-normaligo kaj minuskligo, tiel ke diferencoj de majuskleco kaj plenlarĝeco/duonlarĝeco estas ignorataj. La japana estas kongruigata kiel subĉenoj sen vortsegmentado.
- Rezultoj estas ordigitaj laŭ poentaro (kongruo de titolo/kromnomo 3 > kongruo de etikedo 2 > kongruo de teksto/kodo 1; egalaj poentaroj estas ordigitaj laŭ titolo en la montrolokaĵo).
- Kaj la kaplinio kaj la serĉpaĝo uzas `<form role="search">`, tiel ke eĉ sen JavaScript, premi Enter navigas al la serĉpaĝo kun aldonita `?q=`. La enigkampo havas `<label>` (vide kaŝitan), kaj la falmenuo estas markita kiel ordinara listo kun ligiloj, ne combobox/listbox. Elekto per supren/malsupren-klavoj kaj navigado per Enter prizorgas nur la aspekton (`is-active`) kaj la navigadon. La nombro de rezultoj sur la serĉpaĝo estas `aria-live="polite"`.
- En la kaplinio, la indekso estas ŝargata malfrue ĉe la unua fokuso (por ke ĝi ne estu alportata tuj sur ĉiu paĝo). Se la ŝargado malsukcesas, ĝi estas reproata ĉe la sekva fokuso aŭ enigo.
- La falmenuo de la kaplinio montras la 8 plej bonajn rezultojn. La serĉpaĝo montras 50 rezultojn por paĝo; se estas pli ol 50, paĝigo estas montrata kaj la nun montrata intervalo estas inkludita en la nombrado. Enigo estas prilaborata kun malfruo de respektive 150ms / 200ms.
- La eltranĉadon de paĝoj prizorgas `paginate()` (eksterintervalaj paĝnumeroj estas korektataj), kaj la paĝigajn numerojn `getPageNumbers()` (montrante la unuan, la lastan kaj la najbarojn de la nuna paĝo, preterlasante malproksimajn numerojn).
- La ŝargado de la indekso estas kundividita inter la kaplinio kaj la serĉpaĝo per `loadSearchIndex()` en `@scripts/search-loader.ts` (alportata nur unufoje por ĉiu lokaĵo; ĉe malsukceso la kaŝmemoro estas forĵetata kaj la sekva provo reprovas).
- Klavoperacioj dum IME-komponado (`isComposing`) ne elektas nek konfirmas falmenuajn kandidatojn. Sur la serĉpaĝo, petnumero garantias la ordon, por ke malnovaj serĉrezultoj ne superskribu pli novan enigon.

## Testoj
`tests/search.test.ts` fiksas la dividon, la AND-kondiĉon, la pezadon, la normaligon, la konservadon de la enhavo de kodblokoj (`extractCodeText()`), la DTO-validigon kaj la paĝigon (`paginate()` / `getPageNumbers()`). Se vi ŝanĝas la serĉspecifon, ĝisdatigu ankaŭ la testojn.

La itineroj estas en [[Itinera listo]], kaj la finpunkto estas sub `api/`, same kiel [[Grafika API]].

Kiam teksto estas konvertata (`mdToText()`), nur la strukturaj partoj de la propra sintakso (notaciaj nomoj kaj atributoj kiel `:::infobox{src="…"}`, fermaj linioj kiel `::::tabs`) estas forigitaj; etikedoj, langetaj nomoj kaj teksto restas. Tio malhelpas falsajn trafojn sur atributaj valoroj kaj notacian likon en fragmentojn. Notacio citita ene de kodblokoj kaj enlinia kodo restas kiel teksto, kaj ankaŭ nekonataj enliniaj direktivoj restas kiel la originala ĉeno, kongrue kun la bildigado.
