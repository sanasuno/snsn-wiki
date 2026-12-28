/**
 * @i18n/keys.custom.ts
 * カスタム翻訳キー定義ファイル
 */

export const customKeys = [
    'site.title', // 必須
    'site.description', // 必須

    'category.guide',
    'category.development',
    'category.development.css',
    'category.development.graph',
    'category.development.i18n',
    'category.development.layouts',
    'category.development.lib',
    'category.development.pages',
    'category.development.scripts',
    // ここにカスタムキーを追加
] as const;

export type CustomKey = typeof customKeys[number];