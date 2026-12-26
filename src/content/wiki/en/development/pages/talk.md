---
title: Talk pages
description: Development notes on talk page (editing discussion) routing.
order: 13
tags: [Routing, Talk]
date: 2026-12-25
updated: 2026-12-25
stableId: c3bd341e-002f-42c8-938f-7c077b8ba0c0
---
`./src/pages/[locale]/talk/[...slug].astro` is the dynamic routing page for talk pages (editing discussions). It is generated for each article, and for articles without a talk file it shows an empty state (creation guidance). Matching is done by the article's `stableId`, so the URL follows the article's current slug. See the [[Talk library]] for the logic and `docs/talk.md` in the repository for how to write them.

## getStaticPaths()
- If `talkPage` in [[site.config.ts]] is `false`, it returns an empty array and no talk pages are generated.
- First, it validates the matching (orphans and duplicates) with `validateTalkPages()`.
- It resolves all articles with `resolveWikiPages()` from [[pages.ts]], and skips articles without a `stableId` because they cannot be matched.
- For each article, it passes as props the talk in that locale and the list of locales where a talk exists (`talkLocales`, for alternate links).

## Display
- It passes `type="talk"`, `noindex={true}`, and `showSubpanel={false}` to the [[Main layout]]. The OGP image points to the same URL as the corresponding wiki page.
- The talk file body is displayed as a preamble (such as the premises and conclusion summary of the discussion).
- Unresolved topics are shown as-is, and resolved topics are shown folded with `<details>`. Posts are in ascending date order, and bodies are rendered with `renderTalkPost()`.
- If there are no topics, creation guidance (file path and template) is shown as the empty state. The convention is to place the file with the same name as the article, but the authoritative matching key is `articleStableId`.
- Talk pages are `noindex` and are not included in the sitemap, site search, recent updates, or sidebar ([[Route list]]). They are intended to be reached only from the discussion link on the article page ([[Main content]]).
- The appearance is handled by `@styles/talk.css`, loaded only on this page.
