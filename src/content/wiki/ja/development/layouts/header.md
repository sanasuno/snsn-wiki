---
title: ヘッダー
description: ヘッダーの開発記録です。
order: 2
tags: [開発記録]
date: 2026-10-20
updated: 2026-12-17
stableId: b4b396d8-1fda-48ac-9609-e1f9b46fad71
---
`@layouts/Header.astro` は、ヘッダーのレイアウトコンポーネントです。

## Props
```ts
interface Props {
    locale: Locale;
    links?: {locale: Locale, href: string }[];
}
const { locale, links = [] }: Props = Astro.props;
```
- `locale` : ページのロケール
- `links` : 言語切り替えメニューに使うロケール別 URL。[[MainLayout.astro]] から `switchLinks`（なければ `alternateLinks`）が渡されます。

## スキップリンク
キーボード操作時用の、メインコンテンツへのスキップリンクを先頭に置きます。

```astro
<a href="#main-content" class="skip-link">
    {t('header.skip', locale)}
</a>
<header class="site-header">
    /* ここにヘッダー内容を記述 */
</header>
```

```css
.skip-link {
    position: absolute;
    left: 8px;
    top: -100px;
    z-index: calc(var(--z-header) + 1);
    padding: 8px 12px;
    background-color: var(--color-bg);
    color: var(--color-accent-text);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-sm);
}

.skip-link:focus {
    top: 8px;
}
```

`.site-header` クラスにヘッダーのスタイルを記述します。
`position: sticky;` を指定して、スクロール時にヘッダーが追従するようにします。

```css
.site-header {
    position: sticky;
    top: 0;
    z-index: var(--z-header);
    height: var(--header-height);
    display: flex;
    align-items: center;
    gap: 16px;
    padding: 0 20px;
    background-color: var(--color-bg);
    border-bottom: 1px solid var(--color-border);
}

@media (--sidebar-collapsed) {
    .site-header {
        gap: 8px;
        padding: 0 12px;
    }
}

/* キーボードフォーカス */
.site-header :is(a, button):focus-visible {
    outline: 2px solid var(--color-accent);
    outline-offset: 2px;
}

/* ヘッダー内容その縮小防止 */
.site-header > :not(.header-site-title) {
    flex-shrink: 0;
}
```

## サイドバー切り替え
### サイドバー切り替えボタン
サイドバー切り替え用のボタンを配置します。
`--sidebar-collapsed`（[[PostCSS]] のカスタムメディアクエリ）の場合のみ表示されます。

```astro
<header class="site-header">
    <button type="button" class="sidebar-toggle" id="sidebar-toggle" aria-label={t('header.sidebar.toggle', locale)} aria-expanded="false" aria-controls="sidebar">
        <i class="fas fa-bars" aria-hidden="true"></i>
    </button>
</header>
```

```css
.sidebar-toggle {
    display: none;
    background: none;
    border: none;
    cursor: pointer;
    min-width: 40px;
    min-height: 40px;
    align-items: center;
    justify-content: center;
    color: var(--color-text-muted);
    font-size: 1.1rem;
}

@media (--sidebar-collapsed) {
    .sidebar-toggle {
        display: flex;
    }
}

.sidebar-toggle:hover {
    color: var(--color-text);
}
```

### サイドバー切り替えスクリプト
動作は [[サイドバースクリプト]] の `sidebarToggle()` が担当します。ボタンクリックでの開閉と `aria-expanded`・アイコン（`fa-bars` / `fa-xmark`）の更新、外側クリック・Escape キー・ブレークポイント超過でのクローズ、サブパネルとの排他制御（`drawer:open` イベント）を行います。

## トップリンク
トップページへのリンクを記述します。
サイトタイトルは翻訳関数で記述し、ロケール別トップにリンクします。

```astro
<header class="site-header">
    <a href={localeBaseUrl} class="header-site-title">
        {t('site.title', locale)}
    </a>
</header>
```
- `localeBaseUrl` は <code>[[path.ts#getLocalePathUrl|getLocalePathUrl()]]</code> で取得します。

```css
.header-site-title {
    font-size: 1.1rem;
    font-weight: 700;
    color: var(--color-accent-text);
    text-decoration: none;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    min-width: 0;
    flex: 0 1 auto;
}
```

## ヘッダーナビゲーション
`@layouts/header.nav.ts` 内に記述したアイテムをナビゲーションとして配置します。

### ナビゲーション型定義
ナビゲーションアイテムの型を定義します。
ナビゲーション先のパス、表示用の翻訳キー、およびアイコン（Font Awesomeクラス）、一致判定の仕様（true で完全一致）を指定します。

```ts
export type HeaderNavItem = {
    path: string;
    i18nKey: TranslationKey;
    icon?: string;
    exact?: boolean;
}
```

### ナビゲーションアイテム設定
ナビゲーションアイテムを記述します。

```ts
export const headerNavItems: HeaderNavItem[] = [
    { path: '/', i18nKey: 'header.nav.home', icon: 'fas fa-house', exact: true },
    { path: '/category', i18nKey: 'header.nav.category', icon: 'fas fa-folder' },
    { path: '/tag', i18nKey: 'header.nav.tag', icon: 'fas fa-tags' },
    { path: '/pages', i18nKey: 'pages.title', icon: 'fas fa-list' },
    { path: '/graph', i18nKey: 'header.nav.graph', icon: 'fas fa-diagram-project' }
]
```

### ナビゲーション表示

ナビゲーションアイテムを読み込み、ループして表示します。

```astro
---
const currentPath = getCurrentPath(Astro.url);
const navItems = headerNavItems.map((item) => ({
    ...item,
    href: getLocalePathUrl(locale, item.path),
    active: isPathActive(item.path, currentPath, item.exact),
}));
---
<header class="site-header">
    <nav class="header-nav" aria-label={t('header.nav.title', locale)}>
        {navItems.map((item) => (
            <a href={item.href} class:list={['header-nav-link', { active: item.active, 'has-icon': !!item.icon }]} aria-current={item.active ? "page" : undefined}>
                {item.icon && <i class={item.icon} aria-hidden="true"></i>}
                <span class="header-nav-label">
                    {t(item.i18nKey, locale)}
                </span>
            </a>
        ))}
    </nav>
</header>
```
1. 各アイテムの `href` を <code>[[path.ts#getLocalePathUrl|getLocalePathUrl()]]</code> でロケール付き URL にします。
2. 現在ページかどうかを <code>[[path.ts#isPathActive|isPathActive()]]</code> で判定し、`active` クラスと `aria-current` を付けます。

```css
.header-nav {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-left: auto;
    flex-shrink: 0;
}

.header-nav a {
    position: relative;
    display: flex;
    align-items: center;
    padding: 6px 10px;
    border-radius: var(--radius-sm);
    font-size: 0.875rem;
    color: var(--color-text-muted);
    text-decoration: none;
    transition: var(--transition);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
}

@media (--sidebar-collapsed) {
    .header-nav {
        display: none;
    }
}

.header-nav a:hover {
    background-color: var(--color-bg-hover);
    color: var(--color-text);
}

.header-nav a.active {
    background-color: var(--color-bg-accent);
    color: var(--color-accent-text);
}

.header-nav-link.has-icon .header-nav-label {
    margin-left: 4px;
}

@media (--header-compact) {
    .header-nav-link.has-icon .header-nav-label {
        position: absolute;
        width: 1px;
        height: 1px;
        margin: -1px;
        overflow: hidden;
        clip-path: inset(50%);
        white-space: nowrap;
    }
}
```

## ヘッダー検索
サイトタイトルとナビゲーションの間に検索フォーム（`#header-search`、`role="search"`）を置きます。送信先はそのロケールの [[検索ページ]] で、入力欄の `name="q"` が初期クエリになります。JavaScript が無効でも Enter で検索ページへ遷移できます。

- 入力欄は `role="combobox"` で、`aria-expanded` / `aria-controls` / `aria-autocomplete="list"` を付けます。候補は `role="listbox"` のドロップダウン（初期状態は `hidden`）に表示します。
- ロケール、無結果文言、「すべての結果を見る」文言は `data-locale` / `data-no-results` / `data-view-all` 属性でスクリプトへ渡します。
- 動作（インデックスの遅延読み込み、上位8件のドロップダウン、上下キー選択、IME変換中のキー無視）は [[検索スクリプト]] の `setupHeaderSearch()` が担当します。検索の仕様は [[検索ライブラリ]] を参照してください。

## テーマ切り替え
### ヘッダー検索
サイトタイトルとナビゲーションの間に検索フォーム（`#header-search`、`role="search"`）を置きます。送信先はそのロケールの [[検索ページ]] で、入力欄の `name="q"` が初期クエリになります。JavaScript が無効でも Enter で検索ページへ遷移できます。

- 入力欄は `role="combobox"` で、`aria-expanded` / `aria-controls` / `aria-autocomplete="list"` を付けます。候補は `role="listbox"` のドロップダウン（初期状態は `hidden`）に表示します。
- ロケール、無結果文言、「すべての結果を見る」文言は `data-locale` / `data-no-results` / `data-view-all` 属性でスクリプトへ渡します。
- 動作（インデックスの遅延読み込み、上位8件のドロップダウン、上下キー選択、IME変換中のキー無視）は [[検索スクリプト]] の `setupHeaderSearch()` が担当します。検索の仕様は [[検索ライブラリ]] を参照してください。

## テーマ切り替えボタン
テーマ切り替え用のボタンを配置します。

```astro
<header class="site-header">
    <button type="button" class="theme-toggle" id="theme-toggle" aria-label={t('header.theme.toggle', locale)}>
        <i class="fas fa-moon theme-icon-light" aria-hidden="true"></i>
        <i class="fas fa-sun theme-icon-dark" aria-hidden="true"></i>
    </button>
</header>
```

```css
.theme-toggle {
    background: none;
    border: 1px solid var(--color-border);
    border-radius: var(--radius-sm);
    display: flex;
    align-items: center;
    padding: 0 9px;
    height: 36px;
    gap: 5px;
    white-space: nowrap;
    font-size: 1rem;
    cursor: pointer;
    color: var(--color-text-muted);
    transition: var(--transition);
}

@media (--sidebar-collapsed) {
    .theme-toggle {
        margin-left: auto;
    }
}

.theme-toggle:hover {
    background-color: var(--color-bg-hover);
    color: var(--color-text);
    border-color: var(--color-border-hover);
}
```

現在のテーマに合わせて、テーマ切り替えボタンのアイコンも切り替えます。

```css
.theme-toggle .theme-icon-light {
    display: inline;
}

.theme-toggle .theme-icon-dark {
    display: none;
}

:root[data-theme="dark"] .theme-toggle .theme-icon-light {
    display: none;
}

:root[data-theme="dark"] .theme-toggle .theme-icon-dark {
    display: inline;
}
```

### テーマ初期化
`MainLayout.astro` 内に、インラインスクリプトでテーマ初期化処理を記述します。
テーマの初期値は、ユーザーが保存したテーマ（`localStorage`）を優先し、存在しない場合はブラウザの設定（`prefers-color-scheme`）から決定します。

```astro
<script is:inline>
    (function() {
        let savedTheme = null;
        try { savedTheme = localStorage.getItem('theme'); } catch (e) {}
        if (savedTheme) {
            document.documentElement.setAttribute('data-theme', savedTheme);
        } else {
            const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
            document.documentElement.setAttribute('data-theme', prefersDark ? 'dark' : 'light');
        }
    })();
</script>
```
- 描画前に実行されるため、テーマ切り替え時のちらつき（FOUC）が起きません。

### テーマ制御スクリプト
ボタンの動作は [[テーマスクリプト]] の `themeToggle()` が担当します。クリックで `data-theme` を切り替え、[[ローカルストレージ]] の `setLocalStorage()` で保存します。

## 言語切り替え
対応しているロケールが2つ以上存在する場合、言語切り替え用のドロップダウンを設置します。`<details>` 要素で開閉し、各言語への直接リンクを並べます。

```astro
---
const showLanguageSwitcher: boolean = locales.length > 1;
---
{ showLanguageSwitcher && (
    <details class="language-switcher">
        <summary title={t('header.language.select', locale)}>
            <i class="fas fa-language" aria-hidden="true"></i>
            <span lang={locale}>
                {t('lang.name', locale)}
            </span>
            <i class="fas fa-chevron-down language-switcher-arrow" aria-hidden="true"></i>
        </summary>
        <ul class="language-switcher-menu">
            {locales.map((loc) => {
                const href = links.find((l) => l.locale === loc)?.href;
                return href && (
                    <li>
                        <a href={href} hreflang={loc} lang={loc} aria-current={loc === locale ? 'true' : undefined} aria-label={t(`lang.name`, loc)}>
                            {t('lang.name', loc)}
                        </a>
                    </li>
                )
            })}
        </ul>
    </details>
)}
```
1. `summary` には現在のロケール名を表示します。
2. メニューの各項目は `links` から該当ロケールの URL を引いてリンクにします。URL がないロケールは表示しません。
3. 現在のロケールには `aria-current="true"` を付けます。

```css
.language-switcher {
    position: relative;
    display: flex;
    align-items: center;
    background: none;
    border: 1px solid var(--color-border);
    border-radius: var(--radius-sm);
    gap: 5px;
    padding: 0 9px;
    height: 36px;
    color: var(--color-text-muted);
    font-size: 1rem;
    transition: var(--transition);
}

.language-switcher:hover {
    color: var(--color-text);
}

.language-switcher > summary {
    display: flex;
    align-items: center;
    gap: 5px;
    height: 34px;
    list-style: none;
    cursor: pointer;
    font-weight: 700;
}
.language-switcher > summary::-webkit-details-marker {
    display: none;
}

.language-switcher:has(> summary:focus-visible) {
    outline: 2px solid var(--color-accent);
    outline-offset: 2px;
}

.language-switcher-menu {
    position: absolute;
    right: 0;
    top: calc(100% + 4px);
    min-width: 100%;
    list-style: none;
    padding: 4px;
    background: var(--color-bg);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-sm);
    box-shadow: var(--shadow-lg);
    z-index: var(--z-drawer);
}
.language-switcher-menu a {
    display: block;
    padding: 6px 10px;
    border-radius: var(--radius-sm);
    color: var(--color-text);
    text-decoration: none;
    white-space: nowrap;
}
.language-switcher-menu a:hover,
.language-switcher-menu a[aria-current] {
    background-color: var(--color-bg-accent);
}

.language-switcher-arrow {
    font-size: 0.6rem;
}
```

### 言語切り替えスクリプト
動作は [[言語切り替えスクリプト]] の `languageSwitch()` が担当します。言語リンクのクリックで選択ロケールを localStorage に保存し、メニュー外クリックと Escape キーでメニューを閉じます（Escape 時は `summary` にフォーカスを戻します）。遷移自体は通常のリンク遷移です。
