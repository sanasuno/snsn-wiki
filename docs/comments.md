# コメント機能（任意）

snsn-wiki のコメントは本体の必須機能ではなく、任意の接続部品である。
既定は無効で、設定しなければコメント欄も外部 script も一切出力されない。

| 方式 | 向いている場合 | 公式サポート |
|---|---|---|
| `none`（既定） | コメント不要 | あり |
| `giscus` | GitHub を使う場合 | あり |
| `custom` | GitHub 以外でコメントが要る場合 | 接続口のみ（中身は各自の責任） |

編集者同士の恒常的な議論（トークページ）はコメントとは別物であり、
[talk.md](talk.md) の対象である。読者コメントを無効にしても、
編集議論の置き場はトークページとして残る。

## stableId（不変ページID）

記事とコメントスレッドの対応付けには、frontmatter の `stableId`
（UUID）を使う。URL や slug を使わないため、ファイルのリネームや
配信パス変更でスレッドが分断されない。スレッドはロケールごとに分かれる
（対応付けキーは `<stableId>:<locale>`）。

- 付与: `npm run assign-stable-ids`（無いファイルにだけ付与し、既存値は
  上書きしない冪等スクリプト）。Sveltia CMS 経由の新規作成では UUID 欄が
  自動生成する。手書きしないこと。
- 一度付いた `stableId` は変更・削除しない。変えるとコメント欄だけが
  空の新規スレッドに静かに切り替わる。PR 時は CI の差分不変性検査が
  変更・削除を落とし、同一ロケール内の重複・形式不正・廃止ID再利用は
  `npm run check:content` が落とす。
- 翻訳版を作るときは、ファイルを複製して `stableId` をそのまま持っていく
  （ロケール間の同一 `stableId` は正しい共有として許容される）。
- 記事をコピーして新規ページを作る場合は、`stableId` 行を消してから
  `npm run assign-stable-ids` で新しい値を付けること（重複は検査で落ちる）。
- ページ削除・意図的な付け替えは [stable-id-changes.md](stable-id-changes.md)
  台帳に記録する。台帳への追記は管理者レビューを必須にすること
  （`.github/CODEOWNERS`）。
- コメント有効（`giscus` / `custom`）なのに `stableId` が無いページが
  あるとビルドが落ちる。コメント無効の間は未付与でもよいが、一度付いた
  値は無効に戻しても不変として扱われる。

なお `pageId` という名前は、コード内でパス由来のページID
（Astro の `entry.id`）を指す既存用語のため使っていない。

## giscus を使う場合（GitHub）

前提: リポジトリが GitHub 上にあり、Discussions が有効であること。
配信ホストは GitHub Pages でなくてもよい（Cloudflare 等でも動く）。

1. GitHub リポジトリで Discussions を有効化し、コメント用カテゴリを
   作る（形式は「Announcement」推奨。投稿は giscus 経由に限られる）。
2. [giscus アプリ](https://github.com/apps/giscus) をリポジトリに導入する。
3. [giscus 設定画面](https://giscus.app/ja) でリポジトリとカテゴリを選び、
   発行される `repoId` / `categoryId` を取得する。
4. `src/site.config.ts` の `comments` を書き換える。

   ```ts
   comments: {
       provider: 'giscus',
       repo: 'owner/name',
       repoId: 'R_...',
       category: 'Comments',
       categoryId: 'DIC_...',
       reactionsEnabled: true,
   },
   ```

   必須値が欠けているとビルドエラーになる（黙って空欄にはならない）。
5. `npm run assign-stable-ids` で全記事に `stableId` があることを確認し、
   ビルドして記事末尾にコメント欄が出ることを確認する。

運用上の注意:

- 投稿には GitHub アカウントが必要で、コメントは Discussions に即時公開
  される（事前承認は無い）。モデレーション（削除・ロック・ブロック・
  interaction limits）は GitHub 側で行う。
- Discussions 側でカテゴリ内のタイトルを変更しないこと。対応付けが外れる。
- コメントは Discussions に蓄積され、フォージ移行時に持ち出せない。
  蓄積を始めると GitHub から離れにくくなる点を、有効化前に理解すること。
- テーマはサイトのライト/ダークに追随する（giscus のプリセット配色。
  サイト独自配色とは完全には一致しない）。UI言語はロケールごとに切り替わり、
  giscus に無い言語（eo）は英語になる。
- CSP を導入している場合は許可先を追加すること:
  `script-src https://giscus.app`、`frame-src https://giscus.app`。
  ヘッダーの置き場所はホストごとに違うため、
  [hosting/README.md](hosting/README.md) の各手順書も参照。

## custom を使う場合（各自用意）

GitHub 以外の基盤（Waline / Twikoo / Remark42 等）を使う場合は、
`src/site.config.ts` で `comments: { provider: 'custom' }` とし、
`src/components/comments/CustomComments.astro` に埋め込みを書く。
props で `stableId` / `term` / `locale` / `theme` / `title` が渡る。
ページ識別子には URL ではなく `stableId`（ロケール分離するなら `term`）
を使うこと。テーマ変更は CustomEvent `snsn:theme-change`
（`detail: { theme: 'light' | 'dark' }`）で通知される。

警告:

- 埋め込み script はページ上で任意コードを実行できる。信頼できる
  サービスだけを接続すること。
- 第三者の追跡・広告が入りうる（例: Disqus 無料枠）。本体の
  「追跡なし」前提は custom 接続で崩れうる。
- 投稿データの保存先、削除基準、事前承認の有無、スパム対策は
  各自の責任である。本体は custom の中身を保証しない。
- CSP を導入している場合は、接続先に応じた許可を各自で追加すること。
