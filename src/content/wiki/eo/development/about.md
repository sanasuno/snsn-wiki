---
title: Pri snsn-wiki
description: Klarigo pri snsn-wiki.
order: 0
tags: [snsn-wiki]
date: 2026-08-16
updated: 2026-12-26
stableId: d4ec00e0-8e0f-4fbe-b534-85e1f4b992d2
---
## Celo
Ĉi tiu projekto estas dokumenta retejo laŭ la koncepto de "MediaWiki adaptita por persona retejo, skribebla en Markdown kaj eldonita statike".

Mi havis sperton pri redaktado de diversaj vikiaj retejoj, kaj inter ili mi alte taksas MediaWiki pro ĝia etendebleco kaj libereco.
Tamen, funkciigi MediaWiki postulas prepari servilon kaj alian ĝenan starigon, do mi celis konstrui dokumentan retejon, kiu povas funkcii kiel statika retejo.

Mi konsideris ankaŭ Docusaurus kaj Astro Starlight, sed ne estis kontenta pri ilia libereco, do mi decidis konstrui propran surbaze de Astro.

## Ĉefaj funkcioj
- Vikipaĝoj ([[Vikipaĝo]]) skribitaj en Markdown (nur `.md`; plenumo de MDX-kodo ne estas permesata). Frontmatter administras la titolon, ordon, kromnomojn, etikedojn, malnetojn ktp. ([[Kolekta ŝargilo]]).
- Vikiligila sintakso `[[Paĝnomo]]` ([[wikilink.ts]]). Ligiloj estas solvitaj el dosiernomoj, titoloj kaj kromnomoj, kaj ligiloj al neekzistantaj paĝoj estas kolorigitaj alie.
- Plurlingva subteno (ja / en / eo). Lingvoj sen artikolo montras rezervan version, kaj canonical kaj hreflang estas eligitaj ĝuste.
- Listpaĝoj por kategorioj ([[Kategorio]]), derivitaj el la lokiga vojo, kaj etikedoj ([[Etikeda paĝo]]).
- Grafika vido de vikiligilaj rilatoj ([[Grafika paĝo]]) kaj najbara grafiko montrata en la subpanelo de ĉiu paĝo ([[Mini-grafiko]]).
- Plenteksta serĉo ([[Serĉpaĝo]]). La kliento legas konstru-tempan indekson JSON kaj povas serĉi en la teksto kaj eĉ en la enhavo de kodblokoj.
- Sintaksa reliefigo por kodblokoj (duobla hela/malhela temo), plus montro de lingvonomo kaj kopibutono ([[Kodblokoj]]).
- Bildoj en artikoloj pligrandigeblaj per klako (lightbox, kun antaŭa/sekva navigado kaj klavara subteno; [[Lightbox-skripto]]).
- Artikola sintakso ([[Infobox]], [[Klavmontrado]], [[Regilbutonoj]], [[Artikola enpreno]], [[Ŝlosilvorta kolorigado]], [[Langetoj]], [[Kolumna aranĝo]]). Datumoj ŝargiĝas el JSON en `src/data/` ([[Datum-JSON-ŝargado]]). Por uzanta uzado, vidu la [[Uzogvido]].
- Etikeda filtrado kaj ordigo en la paĝlisto ([[Paĝlisto]]).
- Aŭtomata genero de OGP-bildoj ([[OGP-bildoj]]), reteja mapo kaj robots.txt.
- Hela/malhela temo kaj respondema aranĝo (dimensioj administrataj per [[PostCSS]]-ĵetonoj).
- Sanigilo ([[Sanigilo]]), kiu filtras krudan HTML en la teksto tra permeslisto, plus CI-enhavkontroloj, malhelpas konservitan XSS.
- Komentoj (laŭvolaj, defaŭlte malŝaltitaj; [[Komenta biblioteko]]). Kun GitHub oni povas uzi giscus; alie oni povas elekti propran enmetaĵon (custom) aŭ malŝalti ilin. Kunligo okazas per la neŝanĝebla frontmatter-ID `stableId`.
- Diskutpaĝoj (redakta diskuto; [[Diskutpaĝoj]]). Diskuto por ĉiu artikolo estas konservata kiel Markdown en la deponejo, sendepende de la gastiganto aŭ forĝejo. Videbleco estas ŝanĝebla per `talkPage` en `site.config.ts`.
- Gastiganto-sendependa statika eligo. Gvidiloj kaj ŝablonoj por Cloudflare / GitHub Pages / Netlify / Vercel / Azure, kaj aŭtentiga vojo por retumila redaktado per Sveltia CMS, estas inkluzivitaj (en `docs/hosting/` de la deponejo).
- Funkcias nur per statika eligo. Servila prilaboro okazas nur dum konstruo.

## Disvolviga dokumentado
Disvolvigaj notoj po dosiero estas konservataj sub ĉi tiu kategorio. Por la ĝenerala bildo, vidu [[Itinera listo]] kaj [[CI kaj deplojo]].
