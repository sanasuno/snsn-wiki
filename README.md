# snsn-wiki

`snsn-wiki` は、Astro をベースに構築されたパーソナル多言語 Wiki システムです。
「Markdownで書けて、静的出力できる、個人サイト用にカスタムしたMediaWiki」をコンセプトに、ウィキリンクやカテゴリ・タグ、リンクグラフなどを提供します。

---

## 主な機能

- **ウィキリンク (WikiLink)**: `[[ページ名]]`、`[[ページ名|表示名]]`、`[[ページ名#見出し]]` でページ間をリンクできます。ファイル名・タイトル・別名から解決し、リンク先が存在しない場合は色分け表示されます。
- **多言語対応 (i18n)**: ロケール別ルーティング（ja / en / eo）と、記事がないロケールでのフォールバック表示（canonical・hreflang 付き）を提供します。
- **カテゴリとタグ**: ページの配置パスからカテゴリを導出し、カテゴリ別・タグ別の一覧ページを生成します。
- **リンクグラフ**: ウィキリンク関係をグラフ表示するページと、各ページのサブパネルに表示する近傍グラフ（ミニグラフ）があります。グラフデータは静的 JSON API として生成されます。
- **全文検索**: ビルド時に生成する検索インデックス JSON をクライアントで読み、タイトル・別名（aliases）・タグ・本文・コードブロックの中身を部分一致で検索できます。ヘッダーのドロップダウンと検索ページ（`/<locale>/search/`）があります。
- **ページ一覧**: 全ページの一覧（`/<locale>/pages/`）で、タグによる絞り込み（AND / OR）とタイトル・作成日・更新日での並び替えができます。
- **OGP画像の自動生成**: ページごとに OGP 画像（1200×630 PNG）を生成します。サイトマップと robots.txt も生成されます。
- **コメント（任意、既定オフ）**: GitHub 利用時は giscus を設定だけで接続でき、それ以外は各自の埋め込み（custom）か無効を選べます。対応付けは frontmatter の不変ID `stableId` で行い、誤編集はCI検査が落とします。手順は [`docs/comments.md`](docs/comments.md) を参照してください。
- **トークページ（編集議論）**: 記事ごとに編集者同士の議論をリポジトリ内Markdownで持てます。読者コメントとは別で、配信ホストやフォージに依存しません。対応付けは `stableId` で行い、解決済み話題は折りたたんで表示されます。表示有無は `src/site.config.ts` の `talkPage` で切り替えられます（既定は表示）。手順は [`docs/talk.md`](docs/talk.md) を参照してください。
- **テーマとレイアウト**: ライト/ダークテーマと、PostCSS トークンで寸法を管理するレスポンシブレイアウト（サイドバー・本文・サブパネル）。
- **コードブロック**: シンタックスハイライト（ライト/ダーク二重テーマ）に加え、言語名の表示とコピーボタンが付きます。言語指定なしの場合は言語名を表示しません。
- **記事内記法**: infobox（JSONデータ表示）、キー表示 `:kbd[...]`、コントローラーボタン `:ps[×]`、記事の取り込み `::include{slug="..."}`、キーワード色付け `:color[...]`、タブ `::::tabs`、カラム `::::columns` が使えます。利用法はサイト内の利用ガイド（`src/content/wiki/ja/guide/`）を参照してください。
- **画像の拡大表示（lightbox）**: 記事内画像をクリックすると拡大表示され、前後移動とキーボード操作（Esc・←/→）に対応します。リンクで包まれた画像は対象外です。

---

## プロジェクトのディレクトリ構造

```text
/
├── .github/workflows/ci.yml    # CI（check + check:content + test + build + ホスティングマトリクス等）
├── docs/                       # コメント・トーク・stableId・ホスティングの手順書
├── public/                     # 静的アセット（ファビコン、_headers 等）
├── scripts/                    # コンテンツ検査・stableId 付与等のスクリプト
├── src/
│   ├── assets/fonts/           # OGP画像生成用フォント
│   ├── components/             # 記事内記法のコンポーネント（Infobox / Kbd / Tabs 等）と comments/（任意コメント欄）
│   ├── content/wiki/           # Wikiのコンテンツ（ロケール別 ja / en / eo。記事がないロケールはフォールバック表示）
│   ├── content/talk/           # トークページ（編集議論）のコンテンツ
│   ├── data/                   # 記事内記法のデータJSON（infobox・キーワード色付け等）
│   ├── content.config.ts       # コンテンツコレクション定義（フロントマターのスキーマ）
│   ├── graph/                  # グラフデータ生成と配色
│   ├── i18n/                   # 翻訳キー・翻訳ファイル・ロケール設定
│   ├── layouts/                # レイアウトコンポーネントとナビゲーション設定
│   ├── layout.tokens.json      # レイアウト寸法トークン（PostCSSで展開）
│   ├── lib/                    # スラッグ解決、WikiLink解析、ルーティング、OGP生成などの主要ロジック
│   ├── pages/                  # ルーティング（wiki / talk / pages / search / category / tag / graph / og / api / 404 / robots）
│   ├── scripts/                # クライアントサイドの動作スクリプト（テーマ、サイドバー、目次、グラフ描画等）
│   ├── site.config.ts          # サイト基本設定（URL、ベースパス、開始年、トーク表示、コメント）
│   └── styles/                 # グローバルCSS、テーマ変数
├── astro.config.ts             # Astro全体の統合設定
├── postcss.config.cjs          # PostCSS設定（カスタムメディアと寸法変数の注入）
├── tests/                      # node:test によるユニットテスト
├── package.json
└── tsconfig.json               # パスエイリアス設定
```

開発メモは `src/content/wiki/ja/development/` 配下にファイル単位で置かれています（サイト上でも閲覧できます）。利用者向けの解説は `src/content/wiki/ja/guide/`（利用ガイド）です。いずれも ja / en / eo の3ロケールで揃えています。

---

## 実行コマンド

すべてのコマンドはプロジェクトのルートディレクトリから実行します。Node.js `>=22.23.4` が必要です（`.nvmrc` に `22.23.4` を固定しています）。

| コマンド | 説明 |
| :--- | :--- |
| `npm ci` | 依存パッケージのインストール（lockfile 固定） |
| `npm run dev` | ローカル開発サーバーの起動 (`http://localhost:4321`) |
| `npm run build` | 本番用静的サイトのビルド (`dist/` ディレクトリに出力されます) |
| `npm run preview` | ビルドされた静的ファイルをローカルでプレビュー起動 |
| `npm run check` | TypeScript の型チェックを実行 |
| `npm run check:content` | コンテンツ検査（危険構文・stableId・トーク対応付け。`build` の前にも自動実行） |
| `npm test` | ユニットテストを実行 |
| `npm run assign-stable-ids` | `stableId` が無い記事に UUID を付与（既存値は上書きしない） |
| `npm run check:stable-id` | `stableId` の差分不変性検査（引数にマージベース等の ref） |

---

## 環境変数

| 変数 | 説明 |
| :--- | :--- |
| `SITE_URL` | サイトのオリジン。未設定時は `src/site.config.ts` の `url` |
| `BASE_PATH` | 配信パス。未設定時は `siteConfig.basePath` |

コミット前に `npm run check`、`npm test`、`npm run build` を通してください。ルーティング衝突や親ページ欠落はビルドでのみ検出されます。

---

## デプロイ

静的サイトとして、任意の静的ホストに公開できます。ビルド成果物 `dist/` を配信し、環境変数 `SITE_URL`（公開URLのオリジン）を設定してください。
Cloudflare / GitHub Pages / Netlify / Vercel / Azure Static Web Apps 向けの手順書と設定テンプレートを [`docs/hosting/`](docs/hosting/README.md) に用意しています。

---

## ライセンス

MIT
