---
title: Base prefixing (prefix-base)
description: prefix-base
order: 28
aliases: [prefix-base.ts]
tags: [lib]
date: 2026-12-29
updated: 2026-12-29
stableId: bc716ddb-69f5-4345-a776-59a6e31d9211
---
`@lib/prefix-base.ts` は本文中のルート相対URL（`/ja/wiki/...` 等）にデプロイ先のbaseパスを補うhastプラグインです。外部URL・プロトコル相対・相対URL・付与済みURLはそのままにします。

## 使用例
[利用ガイド](/ja/wiki/guide/) のようにルート相対で書いたリンクにもbaseが付きます。
