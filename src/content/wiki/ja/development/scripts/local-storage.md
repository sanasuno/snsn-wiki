---
title: ローカルストレージ
description: ローカルストレージ操作スクリプトの開発メモです。
order: 5
aliases: [local-storage.ts]
tags: [開発]
date: 2026-12-07
stableId: c1ff5714-250e-49df-964e-d277dbb16ae1
---
`@scripts/local-storage.ts` は、localStorage 操作用のユーティリティです。例外を握りつぶして安全に読み書きできるようにします。

## setLocalStorage()
ローカルストレージに値を設定する関数です。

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
- 成功した場合は `true`、失敗した場合は `false` を返します。

## getLocalStorage()
ローカルストレージから値を取得する関数です。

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
- 値が存在しない場合と失敗した場合は `null` を返します。

## 使用キー
- `theme` : テーマ（[[テーマスクリプト]]）
- `locale` : 選択ロケール（[[言語切り替えスクリプト]]）
- `snsn-graph-colormode` : グラフのカラーモード（[[グラフページスクリプト]]）
