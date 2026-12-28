/**
 * @i18n/ja.ts
 * 日本語翻訳ファイル
 */

import { jaCustom } from './ja.custom';
import type { TranslationKey } from './keys';

export const ja = {
    'lang.name': '日本語',
    'lang.locale': 'ja-JP',
    'og.locale': 'ja_JP',

    'header.skip': 'メインコンテンツへ移動',
    'header.sidebar.toggle': 'サイドバー切り替え',
    'header.menu.toggle': '検索とメニュー切り替え',
    'header.theme.toggle': 'テーマ切り替え',
    'header.language.select': '言語選択',
    'header.nav.title': 'ナビゲーション',
    'header.nav.home': 'ホーム',
    'header.nav.category': 'カテゴリ',
    'header.nav.tag': 'タグ',
    'header.nav.graph': 'グラフ',

    'search.title': '検索',
    'search.description': '検索ページです。',
    'search.placeholder': '検索',
    'search.clear': 'クリア',
    'search.label': 'ウィキ内を検索',
    'search.loading': '検索中…',
    'search.error': '検索インデックスを読み込めませんでした。',
    'search.noResults': '一致するページがありません。',
    'search.resultsCount': '{count} 件のページが見つかりました。',
    'search.resultsCountOne': '{count} 件のページが見つかりました。',
    'search.resultsCountPaged': '{count} 件のページが見つかりました。{start} ~ {end} 件目を表示しています。',
    'search.pagination': '検索結果のページ',
    'search.pagination.prev': '前へ',
    'search.pagination.next': '次へ',
    'search.pagination.page': '{page}ページ目',
    'search.viewAll': 'すべての結果を見る',

    'sidebar.nav.title': 'サイドバー',
    'sidebar.quickLinks': 'クイックリンク',
    'sidebar.home': 'ホーム',
    'sidebar.category': 'カテゴリ',
    'sidebar.tag': 'タグ',
    'sidebar.graph': 'グラフ',
    'sidebar.pages': 'ページ',
    'sidebar.recent': '最近の更新',

    'fallback.notice': 'このページには現在日本語訳がありません。',
    'fallback.badge': '未翻訳',

    'breadcrumb.label': 'パンくずリスト',

    'meta.nocategory': 'カテゴリなし',

    'meta.created': '作成日',
    'meta.updated': '更新日',

    'comments.title': 'コメント',
    'comments.giscus.notice': '投稿にはGitHubアカウントが必要です。コメントはGitHub Discussionsに公開されます。',

    'talk.title': '編集議論',
    'talk.notice': 'このページは記事の改善について編集者同士で議論するための場所です。読者向けのコメント欄ではありません。投稿は記事編集と同じ経路（CMS／プルリクエスト）で行います。',
    'talk.backToArticle': '記事に戻る',
    'talk.link': '編集議論',
    'talk.link.unresolved': '編集議論（未解決{count}件）',
    'talk.link.none': '編集議論（話題なし）',
    'talk.empty': 'まだ話題がありません。',
    'talk.create': '議論を始めるには、次のファイルを新規作成してください。CMSの「編集議論」コレクションからも作成できます。',
    'talk.resolved': '解決済み',
    'talk.posts': '{count}件の投稿',

    'code.copy': 'コピー',
    'code.copied': 'コピーしました',
    'code.copyFailed': 'コピーに失敗しました',

    'lightbox.open': '画像を拡大表示',
    'lightbox.close': '閉じる',
    'lightbox.prev': '前の画像',
    'lightbox.next': '次の画像',
    
    'subpanel.open': '目次を開く',
    'subpanel.close': '目次を閉じる',

    'graph.title': 'グラフ',
    'graph.description': 'グラフページです。',
    'graph.loading': '読み込み中',
    'graph.empty': '表示するデータがありません',
    'graph.error': 'グラフを読み込めませんでした',
    'graph.control.zoomIn': 'ズームイン',
    'graph.control.zoomOut': 'ズームアウト',
    'graph.control.fit': 'フィット',
    'graph.control.color': 'カラーモード',
    'graph.mini.title': 'グラフ',
    'graph.mini.empty': '表示するデータがありません',
    'graph.mini.error': 'グラフを読み込めませんでした',
    'graph.legend.page': 'ページ',
    'graph.legend.current': '現在',
    'graph.legend.missing': '欠落',

    'toc.title': '目次',
    
    'homepage.title': 'ホーム',
    'homepage.description': 'ホームページです。',
    'homepage.recent': '最近の更新',

    'count.pages': 'ページ',
    'count.categories': 'カテゴリ',
    'count.tags': 'タグ',

    'category-page.title': 'カテゴリ',
    'category-page.description': 'カテゴリページです。',
    'category-page.direct-pages': '直下ページ',

    'tagpage.title': 'タグ',
    'tagpage.description': 'タグページです.',
    
    'pages.title': 'ページ一覧',
    'pages.description': 'ページ一覧です。',
    'pages.filterByTag': 'タグで絞り込み',
    'pages.clearFilters': 'フィルターをクリア',
    'pages.sort': '並び替え',
    'pages.sort.title': 'タイトル',
    'pages.sort.created': '作成日',
    'pages.sort.updated': '更新日',
    'pages.sort.asc': '昇順',
    'pages.sort.desc': '降順',

    '404.title': '404',
    '404.description': 'ページが見つかりません',
    
    ...jaCustom
} satisfies Record<TranslationKey, string>;