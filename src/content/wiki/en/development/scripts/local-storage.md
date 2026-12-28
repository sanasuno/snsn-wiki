---
title: Local storage
description: Development notes on the local storage handling script.
order: 5
aliases: [local-storage.ts]
tags: [Development]
date: 2026-12-07
stableId: c1ff5714-250e-49df-964e-d277dbb16ae1
---
`@scripts/local-storage.ts` is a utility for localStorage operations. It swallows exceptions so values can be read and written safely.

## setLocalStorage()
A function that sets a value in local storage.

```ts
export function setLocalStorage(key: string, value: string): boolean {
    try {
        localStorage.setItem(key, value);
        return true;
    } catch (error) {
        console.error(`Failed to set localStorage key: ${key}`, error);
        return false;
    }
}
```
- Returns `true` on success and `false` on failure.

## getLocalStorage()
A function that gets a value from local storage.

```ts
export function getLocalStorage(key: string): string | null {
    try {
        return localStorage.getItem(key);
    } catch (error) {
        console.error(`Failed to get localStorage key: ${key}`, error);
        return null;
    }
}
```
- Returns `null` if the value does not exist or on failure.

## Keys used
- `theme` : Theme ([[Theme script]])
- `locale` : Selected locale ([[Language switch script]])
- `snsn-graph-colormode` : Graph color mode ([[Graph page script]])
