---
title: Talk library
description: Development notes on the matching, aggregation, and rendering logic for talk pages (editing discussions).
order: 14
aliases: [talk.ts, talk-collection.ts, talk-render.ts]
tags: [Development, Talk]
date: 2026-12-25
updated: 2026-12-25
stableId: 3a4ef268-ebf9-46f7-b39f-cc8450bfc9d7
---
The logic for talk pages (editing discussions) is split across three files. For how to write them as a user, see `docs/talk.md` in the repository; for the screens, see [[Talk pages]].

| File | Role |
|---|---|
| `@lib/talk.ts` | Pure functions for matching and aggregation. Does not depend on `astro:content` and can be read directly from tests |
| `@lib/talk-collection.ts` | Loading the `talk` collection and validating the matching with articles (at build time) |
| `@lib/talk-render.ts` | Rendering post bodies (Markdown strings inside the frontmatter) |

## Policy
- Talk pages are a place for ongoing discussion among editors, separate from reader comments (see the [[Comments library]]). They are kept as Markdown in the repository (the `talk` collection, see [[Collection loader]]) and do not depend on the forge or the hosting provider.
- Matching with articles is done by the frontmatter `stableId` (an immutable UUID) and does not depend on the slug or file path. Even if an article is renamed, the discussion follows it, and the talk URL tracks the article's current slug (`getTalkUrl()` in [[path.ts]]).
- Discussions are separated per locale. The locale of a talk file is determined by the directory it is placed in (`src/content/talk/<locale>/…`).

## talk.ts
- Types: `TalkPost` (`author` / `date` / `body`), `TalkTopic` (`title` / `resolved` / `posts`), `TalkEntryLike`, `TalkSummary` (number of topics, number unresolved, number of posts).
- `getTalkLocale(talkId)`: returns the first segment of the entry ID as the locale.
- `summarizeTopics(topics)`: aggregates a list of topics.
- `findTalkForArticle(talks, stableId, locale)`: finds the published talk corresponding to an article and locale. `draft: true` is treated as "not there yet". If there are multiple for the same locale and article, it throws an exception.
- `findTalkProblems(talks, articleStableIds)`: lists orphan talks (an `articleStableId` with no target article) and duplicates for the same locale and article (including drafts).
- `sortPosts(posts)`: sorts posts in ascending date order (posts on the same day keep their written order).

## talk-collection.ts
- `getTalkPages()`: obtains the `talk` collection. It is cached in production (the same method as [[pages.ts]]).
- `validateTalkPages()`: validates the matching and fails the build if there are orphans or duplicates. The same check is done in `check:content`, but here it looks at the actual data after passing through Zod. To avoid treating talks for draft articles as orphans, it looks at all articles including drafts.
- `getTalkForArticle(stableId, locale)`: returns the corresponding published talk entry.
- `getTalkSummary(stableId, locale)`: returns the aggregate shown on the discussion link of the article page. If there is no talk, everything is 0.

## talk-render.ts
`renderTalkPost(body, locale, base)` converts a post body in Markdown into safe HTML. It passes through the same path as article bodies (wikilink resolution plus the [[Sanitizer]]), and does not apply syntax highlighting to code blocks (posts are assumed to be short). Because the Markdown is not tied to a file, `locale` is passed explicitly to [[wikilink.ts]].

## Tests
`tests/talk.test.ts` pins down the matching, aggregation, post rendering, and the talk checks in check-content (see [[Tests]]).
