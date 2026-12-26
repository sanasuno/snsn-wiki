---
title: lightboxスクリプト
description: 記事内画像の拡大表示（lightbox）スクリプトの開発メモです。
order: 14
aliases: [lightbox.ts]
tags: [レイアウト]
date: 2026-12-26
updated: 2026-12-26
stableId: 27f88f57-ab61-4329-9cb1-5ddd7d56f0b4
---
`@scripts/lightbox.ts` は、記事内画像をクリックで拡大表示する lightbox です。[[メインスクリプト]] から呼ばれます。外部ライブラリは使わず、ネイティブの `<dialog>` 要素（`showModal()`）で実装しています。

## 仕様
- 対象は `.article-content` 内の画像です。リンクで包まれた画像はリンク先への遷移を優先し、対象外にします。
- 画像は `button.lightbox-trigger` で包んでボタン化します（`aria-haspopup="dialog"`、ラベルは「画像を拡大表示: alt文」形式）。キーボードでは Tab で到達し、Enter / Space で開けます。
- 拡大表示は `<dialog class="lightbox">` を JS で組み立てて `showModal()` で開きます。閉じる操作は Esc（標準動作）・背景クリック・閉じるボタン（×）です。閉じるとフォーカスは開いたボタンへ戻ります（標準動作）。
- ページ内に画像が複数ある場合は、前後ボタン（‹ / ›）と ← / → キーで移動できます（端では反対側へ回ります）。「現在位置 / 総数」のカウンタも表示します。画像が1枚だけの場合は前後ボタンとカウンタを出しません。
- キャプションは画像の `title`、無ければ `alt` を表示します。どちらも無ければ出しません。
- 開いている間は背面スクロールを止めます（`body.lightbox-open`）。
- ラベル文言は [[メインレイアウト]] が `html` 要素の `data-lightbox-*-label` で渡します（翻訳キー `lightbox.open` / `lightbox.close` / `lightbox.prev` / `lightbox.next`）。
- 見た目は [[メインコンテンツ CSS]] の `.lightbox` 系クラスで、テーマ変数を使うためライト/ダーク両対応です。背景（`::backdrop`）は両テーマ共通の半透明黒です。
- JS 無効時はボタン化も dialog 生成も行われず、画像は通常表示のままです。

## テスト
`tests/lightbox.test.ts` が前後移動の循環とキャプション選択の純関数を固定しています（[[テスト]]）。DOM 操作自体はビルド検証と実ブラウザ確認の担当です。
