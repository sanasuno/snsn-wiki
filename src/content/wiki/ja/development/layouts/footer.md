---
title: フッター
description: フッターの開発メモです。
order: 8
aliases: [Footer.astro, footer.nav.ts]
tags: [レイアウト]
date: 2026-12-07
updated: 2026-12-07
stableId: aadf9b11-4cad-47a5-b9e5-d81bd36fb135
---
`@layouts/Footer.astro` は、フッターのレイアウトコンポーネントです。

## インポート
```ts
import { t, type Locale } from '@lib/i18n';
import { getLocalePathUrl } from '@lib/path';
import { footerNavItems } from '@layouts/footer.nav';
import { siteConfig } from '@/site.config';
```

## フッターナビゲーション
`@layouts/footer.nav.ts` に記述したアイテムをリンクとして配置します。

```ts
export type FooterNavItem = {
    path: string;
    i18nKey: TranslationKey;
    icon: string;
};

export const footerNavItems: FooterNavItem[] = [
    /*
    {
        path: '/privacy',
        i18nKey: 'privacy.title',
        icon: 'fas fa-shield-alt'
    },
    {
        path: '/terms',
        i18nKey: 'terms.title',
        icon: 'fas fa-file-contract'
    }
    */
];
```
- 現在、アイテムは未設定です（プライバシー・利用規約の例がコメントアウトされています）。アイテムを追加すると、アイコン付きリンクが表示されます。
- リンク先は <code>[[path.ts#getLocalePathUrl|getLocalePathUrl()]]</code> でロケール付き URL にします。表示名は `i18nKey` の翻訳です。

```astro
<div class="site-footer-links">
    {footerNavItems.map((item) => (
        <a href={getLocalePathUrl(locale, item.path)}>
            <i class={item.icon} aria-hidden="true"></i>
            {t(item.i18nKey, locale)}
        </a>
    ))}
</div>
```

## クレジット
```ts
const startYear = siteConfig.startYear;
const year = new Date().getFullYear();
```
```astro
<div class="site-footer-credit">
    © {startYear === year ? startYear : `${startYear} - ${year}`} {t('site.title', locale)}.
</div>
```
- 開始年は [[site.config.ts]] の `startYear` を使います。現在の年と同じ場合は開始年だけを、異なる場合は `開始年 - 現在の年` の形式で表示します。
