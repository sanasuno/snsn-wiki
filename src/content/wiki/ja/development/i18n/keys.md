---
title: 翻訳キー
description: 翻訳キーの開発メモです。
order: 2
aliases: [keys.ts, keys.custom.ts]
tags: [国際化, 翻訳]
date: 2026-10-22
updated: 2026-11-17
stableId: ded7f26f-8485-4e6e-8736-10c7ade1d069
---
`@i18n/keys.ts` および `@i18n/keys.custom.ts` は翻訳キーの定義ファイルです。
- `snsn-wiki` 本体のアップデートによってユーザー独自の翻訳を上書きしないよう、システム標準の翻訳キーは `keys.ts` に、ユーザー編集用の翻訳キーは `keys.custom.ts` に分離しています。

## keys.ts
### structuralKeys
システム標準の翻訳キー配列です。`as const` で型情報として保持しています。

### translationKeys
`structuralKeys` と `customKeys` を結合した、すべての翻訳キーの配列です。
```ts
export const translationKeys = [...structuralKeys, ...customKeys] as const;
```

### TranslationKey
翻訳キーの型です。翻訳ファイルの型チェックに使用します。
```ts
export type TranslationKey = typeof translationKeys[number];
```

## keys.custom.ts
### customKeys
ユーザーが独自に定義する翻訳キー配列です。`as const` で型情報として保持しています。
- `site.title` および `site.description` は必須です。

### CustomKey
ユーザー編集用翻訳キーの型です。ユーザー編集用翻訳ファイルの型チェックに使用します。
```ts
export type CustomKey = typeof customKeys[number];
```