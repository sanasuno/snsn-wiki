---
title: Diskuta biblioteko
description: Disvolvigaj notoj pri la logiko de kongruigo, kunigo kaj bildigo por diskutpaĝoj (redaktaj diskutoj).
order: 14
aliases: [talk.ts, talk-collection.ts, talk-render.ts]
tags: [Disvolvigo, Diskuto]
date: 2026-12-25
updated: 2026-12-25
stableId: 3a4ef268-ebf9-46f7-b39f-cc8450bfc9d7
---
La logiko por diskutpaĝoj (redaktaj diskutoj) estas dividita inter tri dosieroj. Pri tio, kiel skribi ilin kiel uzanto, vidu `docs/talk.md` en la deponejo; pri la ekranoj, vidu [[Diskutpaĝoj]].

| Dosiero | Rolo |
|---|---|
| `@lib/talk.ts` | Puraj funkcioj por kongruigo kaj kunigo. Ne dependas de `astro:content` kaj povas esti legata rekte el testoj |
| `@lib/talk-collection.ts` | Ŝargado de la kolekto `talk` kaj validigo de la kongruigo kun artikoloj (dum la konstruo) |
| `@lib/talk-render.ts` | Bildigo de afiŝtekstoj (Markdown-ĉenoj ene de la frontmatter) |

## Politiko
- Diskutpaĝoj estas loko por daŭra diskuto inter redaktantoj, aparta de legantaj komentoj (vidu la [[Komenta biblioteko]]). Ili estas konservataj kiel Markdown en la deponejo (la kolekto `talk`, vidu [[Kolekta ŝargilo]]) kaj ne dependas de la forĝejo aŭ la gastiganto.
- La kongruigo kun artikoloj estas farata per la frontmatter-a `stableId` (neŝanĝebla UUID) kaj ne dependas de la slug aŭ dosiervojo. Eĉ se artikolo estas renomita, la diskuto sekvas ĝin, kaj la diskuta URL sekvas la nunan slug-on de la artikolo (`getTalkUrl()` en [[path.ts]]).
- Diskutoj estas apartigitaj laŭ lokaĵo. La lokaĵo de diskutdosiero estas determinita de la dosierujo, en kiu ĝi estas metita (`src/content/talk/<locale>/…`).

## talk.ts
- Tipoj: `TalkPost` (`author` / `date` / `body`), `TalkTopic` (`title` / `resolved` / `posts`), `TalkEntryLike`, `TalkSummary` (nombro de temoj, nombro de nesolvitaj, nombro de afiŝoj).
- `getTalkLocale(talkId)`: redonas la unuan segmenton de la ero-ID kiel la lokaĵon.
- `summarizeTopics(topics)`: kunigas liston de temoj.
- `findTalkForArticle(talks, stableId, locale)`: trovas la publikigitan diskuton respondan al artikolo kaj lokaĵo. `draft: true` estas traktata kiel "ankoraŭ ne ekzistas". Se estas pluraj por la sama lokaĵo kaj artikolo, ĝi ĵetas escepton.
- `findTalkProblems(talks, articleStableIds)`: listigas orfajn diskutojn (`articleStableId` sen cela artikolo) kaj duoblaĵojn por la sama lokaĵo kaj artikolo (inkluzive de malnetoj).
- `sortPosts(posts)`: ordigas afiŝojn en kreskanta data ordo (afiŝoj de la sama tago konservas sian skribitan ordon).

## talk-collection.ts
- `getTalkPages()`: akiras la kolekton `talk`. Ĝi estas kaŝmemorigata en produktado (la sama metodo kiel [[pages.ts]]).
- `validateTalkPages()`: validigas la kongruigon kaj malsukcesigas la konstruon, se estas orfoj aŭ duoblaĵoj. La sama kontrolo estas farata en `check:content`, sed ĉi tie ĝi rigardas la realajn datumojn post trapaso tra Zod. Por ne trakti diskutojn por malnetaj artikoloj kiel orfojn, ĝi rigardas ĉiujn artikolojn inkluzive de malnetoj.
- `getTalkForArticle(stableId, locale)`: redonas la respondan publikigitan diskuteron.
- `getTalkSummary(stableId, locale)`: redonas la kunigon montratan sur la diskuta ligilo de la artikola paĝo. Se ne estas diskuto, ĉio estas 0.

## talk-render.ts
`renderTalkPost(body, locale, base)` transformas afiŝtekston en Markdown al sekura HTML. Ĝi pasas tra la sama vojo kiel artikolaj tekstoj (vikiligila rezolucio plus la [[Sanigilo]]), kaj ne aplikas sintaksan reliefigon al kodblokoj (afiŝoj estas supozataj mallongaj). Ĉar la Markdown ne estas ligita al dosiero, `locale` estas pasigata eksplicite al [[wikilink.ts]].

## Testoj
`tests/talk.test.ts` fiksas la kongruigon, kunigon, bildigon de afiŝoj kaj la diskutkontrolojn en check-content (vidu [[Testoj]]).
