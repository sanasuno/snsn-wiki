/**
 * @i18n/ja.custom.ts
 * 日本語カスタム翻訳ファイル
 */
import type { CustomKey } from './keys.custom';
export const jaCustom = {
    // サイト設定
    'site.title': 'snsn-wiki',
    'site.description': 'Astro製個人用ナレッジベースサイト',

    'category.guide': '利用ガイド',
    'category.development': '開発',
    'category.development.css': 'CSS',
    'category.development.graph': 'グラフ',
    'category.development.i18n': '国際化',
    'category.development.layouts': 'レイアウト',
    'category.development.lib': 'ライブラリ',
    'category.development.pages': 'ページ',
    'category.development.scripts': 'スクリプト',
    // ここに日本語のカスタム翻訳を追加
} satisfies Record<CustomKey, string>;