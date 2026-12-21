---
title: tsconfig.json
description: tsconfig.json の開発メモです。
order: 2
tags: [開発, 設定, TypeScript]
date: 2026-11-16
stableId: 1b2bcb74-ebf8-4876-bb72-d617a506001e
---
`tsconfig.json` は TypeScript 設定ファイルです。

## extends
継承する設定を指定します。
```json
"extends": "astro/tsconfigs/strict",
```
- `astro/tsconfigs/strict` は TypeScript の厳密な型チェックを有効にします。

## include
TypeScript の型チェック対象となるファイルを指定します。
```json
"include": [".astro/types.d.ts", "**/*"],
```
- `.astro/types.d.ts` は Astro が生成する型定義ファイルです。
- `**/*` はプロジェクト内のすべてのファイルを対象とします。

## exclude
型チェック対象から除外するファイルを指定します。
```json
"exclude": ["dist"],
```
- `dist` は Astro のビルド成果物が出力されるディレクトリです。

## compilerOptions
TypeScript コンパイラの設定です。

### paths
インポートに使用するパスエイリアスを指定します。
```json
"paths": {
    "@/*": ["./src/*"],
    "@assets/*": ["./src/assets/*"],
    "@components/*": ["./src/components/*"],
    "@content/*": ["./src/content/*"],
    "@data/*": ["./src/data/*"],
    "@graph/*": ["./src/graph/*"],
    "@i18n/*": ["./src/i18n/*"],
    "@layouts/*": ["./src/layouts/*"],
    "@lib/*": ["./src/lib/*"],
    "@pages/*": ["./src/pages/*"],
    "@scripts/*": ["./src/scripts/*"],
    "@styles/*": ["./src/styles/*"],
    "@typeDefs/*": ["./src/types/*"]
}
```
- [[astro.config.ts]] およびそのインポート先ではエイリアスが使用できません。相対パスで記述する必要があります。