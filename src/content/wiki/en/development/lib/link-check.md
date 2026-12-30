---
title: Broken link check
description: Development notes on the broken link check (@lib/link-check and check:links).
order: 29
aliases: [link-check.ts, check-links]
tags: [CI, check]
date: 2026-12-29
updated: 2026-12-29
stableId: d528a2b4-5868-4018-94b7-effb45edf15a
---
Checks that every wikilink in every article points to an existing article. Resolution uses the same `extractAllWikiLinks` from [[Wikilinks]] and `buildCache` from [[Slug map]] as rendering, so `[[...]]` inside code blocks or inline code and escaped `\[[...]]` are excluded.

## Running
```sh
npm run check:links
```
It also runs in CI and fails when a broken link is not in the allowlist.

## Allowlist
Intentional links to unwritten articles (such as documentation examples) go in `src/data/link-allowlist.json`. `from` is the article ID (slug with locale) and `to` is the link target as written.

```json
{
    "allow": [
        { "from": "ja/guide/syntax", "to": "ページ名", "note": "syntax example" }
    ]
}
```

## Example
An allowlisted link still renders as a missing-article link, like any other link to an unwritten article:

[[Example of a nonexistent article]]

## Operation
- When you create the article and the link starts resolving, remove the allowlist entry. Leftover entries fail the check as stale.
- Unknown keys, duplicates, and empty `from` / `to` in the allowlist are errors.
- The check logic (allowlist validation, matching, report formatting) is pure functions in `@lib/link-check.ts`; the entry point is `scripts/check-links.mjs`.
