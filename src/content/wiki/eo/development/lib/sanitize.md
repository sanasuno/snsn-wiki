---
title: Sanigilo
description: Disvolvigaj notoj pri la hast-kromaĵo, kiu filtras krudan HTML en la teksto per permeslisto.
order: 14
aliases: [sanitize.ts]
tags: [Disvolvigo, Sekureco]
date: 2026-12-25
updated: 2026-12-25
stableId: 41b202e8-24c8-4be6-be46-cc7e6d4df512
---
`@lib/sanitize.ts` estas Sätteri hast-kromaĵo, kiu filtras krudan HTML en la teksto per permeslisto. La enhavo estas nur `.md` (ordinara Markdown), do kodplenumo kiel en MDX ne eblas, sed kruda HTML estas eldonata tia, kia ĝi estas, tial — kiel ekvivalento de la Sanitizer de MediaWiki — nur permesitaj etikedoj, permesitaj atributoj kaj sekuraj URL-oj estas tralasataj.

- La CI-kontrolo (`scripts/check-content.mjs`), kiu malakceptas danĝerajn konstrukciojn, estas la unua tavolo; ĉi tio estas la dua tavolo.
- Ĉar ĝi estas ŝargata el [[astro.config.ts]], kromnomaj importoj estas malpermesitaj.
- Ankaŭ la tekstoj de diskutafiŝoj (vidu la [[Diskuta biblioteko]]) pasas tra la sama sanigilo.

## Permeslisto
- `ALLOWED_TAGS`: etikedoj konservataj tiaj, kiaj ili estas (tiuj generitaj el Markdown plus sekura kruda HTML).
- `DROP_TAGS`: etikedoj forigataj kune kun siaj idaj elementoj (`script` / `iframe` / `form` / `svg` ktp.).
- Nekonataj etikedoj, kiuj estas en neniu el la listoj, havas nur la etikedon mem forigita, konservante siajn idajn elementojn (malvolvado).
- Atributoj estas filtrataj per listo komuna al ĉiuj etikedoj (`className` / `id` / `title` / `lang` / `dir`) kaj per permeslistoj por ĉiu etikedo. Eventatributoj ne pasas. Atributoj `data-*` aldonitaj de la kodflanko, kiel la vikiligila `data-page`, estas tralasataj.
- Por `input`, nur tasklistaj markobutonetoj (`type="checkbox"`) estas konservataj. Ligiloj kun `target="_blank"` ricevas aldonitan `rel="noopener noreferrer"`.

## isSafeUrl()
Determinas, ĉu URL-atributoj (`href` / `src` / `cite`) estas sekuraj. Relativaj vojoj, fragmentoj, http(s), mailto kaj tel estas permesitaj, kaj nur por la `src` de `img` ankaŭ `data:image/*` (krom SVG) estas permesita. Kamufladoj kiel `java\tscript:` kun enŝovitaj kontrolsignoj aŭ blankspacoj estas juĝataj post ilia forigo.

## sanitizeStyle()
Validigas la atributon `style`. Nur la sintaksa reliefigo de Shiki (kolorspecifoj kaj variabloj `--shiki-*`) estas tralasata; aranĝaj kaj ŝargaj deklaroj kiel `position` kaj `url()` estas forĵetataj. Tio validas nur por `pre` / `code` / `span`.

## sanitizeProperties()
Pura funkcio, kiu filtras la ecojn de elemento per la permeslisto (eksportita por testoj).

## sanitizeRawHtml()
La hast-kromaĵo por sanigi krudan HTML (en tri trairoj). Ĝi estas uzata kune kun `features.rawHtml: true` (vidu [[astro.config.ts]]).

En Sätteri, struktura ŝanĝo al prapatra elemento forĵetas flikaĵojn al ĝiaj idaj elementoj, tial forigo, malvolvado kaj purigo de atributoj estas dividitaj en apartajn trairojn. La ordo estas "forigi danĝerajn etikedojn → malvolvi nekonatajn etikedojn → apliki la atributan permesliston". Ankaŭ HTML-komentoj estas forigataj.

## Testoj
`tests/sanitize.test.ts` fiksas la sanigadon de kruda HTML kaj la detekton de danĝeraj konstrukcioj de `scripts/check-content.mjs` (XSS-regreso) (vidu [[Testoj]]).

Por `aria-*`-atributoj, nur priskribaj/stato-aj (`aria-label`, `aria-labelledby`, `aria-describedby`, `aria-hidden`, `aria-current`, `aria-live` ktp.) trapasas, kaj enumitaj valoroj (kiel `aria-hidden="true|false"`) estas validigitaj. Atributoj, kiuj povus kapti la legordon, kiel `aria-owns`, `aria-flowto` kaj `aria-activedescendant`, estas forĵetitaj.
