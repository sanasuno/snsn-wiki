---
title: Loka konservado
description: Disvolvigaj notoj pri la skripto por loka konservado.
order: 5
aliases: [local-storage.ts]
tags: [Disvolvigo]
date: 2026-12-07
stableId: c1ff5714-250e-49df-964e-d277dbb16ae1
---
`@scripts/local-storage.ts` estas utilaĵo por operacioj kun localStorage. Ĝi forglutas esceptojn, por ke valoroj estu sekure legeblaj kaj skribeblaj.

## setLocalStorage()
Funkcio, kiu agordas valoron en la loka konservado.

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
- Redonas `true` je sukceso kaj `false` je malsukceso.

## getLocalStorage()
Funkcio, kiu akiras valoron el la loka konservado.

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
- Redonas `null`, se la valoro ne ekzistas aŭ je malsukceso.

## Uzataj ŝlosiloj
- `theme` : Temo ([[Tema skripto]])
- `locale` : Elektita lokalo ([[Lingvoŝanĝa skripto]])
- `snsn-graph-colormode` : Kolorreĝimo de la grafiko ([[Grafika paĝa skripto]])
