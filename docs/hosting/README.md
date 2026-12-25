# ホスティング（デプロイ）ガイド

snsn-wiki は純粋な静的サイトです。ビルド成果物 `dist/` を置けるホストであれば、どこでも公開できます。
ホスティング先は利用者が自由に選べます。このディレクトリには主要候補の手順書と設定テンプレートを用意しています。

最終確認日: 2026-12-25（手順は各ホストの公式ドキュメントに基づく。2026-12-21 に GitHub Pages と Cloudflare Workers で実機確認済み。その他の候補は実アカウントでのデプロイ確認が未実施）

## コア契約（全ホスト共通）

- ビルド: `npm ci && npm run build`、出力: `dist/`、Node `>=22.23.4`（`package.json` の engines）
- 配信先に依存する値は環境変数のみ:
  - `SITE_URL`（必須）: 公開URLのオリジン（例 `https://wiki.example.org`）。未設定だと `src/site.config.ts` のプレースホルダ `https://example.com` が使われ、canonical / OGP / sitemap が誤ります
  - `BASE_PATH`（既定 `/`）: サブパス配信する場合のみ（例 GitHub Pages プロジェクトページの `/<repo>`）
- サーバー処理はコアにありません（検索・リンクグラフはビルド時生成の静的JSON）。ホストのFunctionsを使うのはCMS認証プロキシ等の任意の追加物に限ります
- 実ドメイン・トークン等の利用者固有値はリポジトリにコミットせず、環境変数・Secretsで渡してください

## 候補と対応表

既定の推奨は **Cloudflare（新規は Workers Static Assets）** です。帯域・PRプレビュー・認証プロキシ同居のバランスが最も良いためです。
ただし以下のいずれでも公開でき、機能差は主に「周辺機能」に限られます。

| 観点 | Cloudflare Workers/Pages | GitHub Pages | Netlify | Vercel | Azure Static Web Apps |
|---|---|---|---|---|---|
| 手順書 | [cloudflare.md](cloudflare.md) | [github-pages.md](github-pages.md) | [netlify.md](netlify.md) | [vercel.md](vercel.md) | [azure-swa.md](azure-swa.md) |
| ベースパス | ルート | プロジェクトページは `/<repo>/` | ルート | ルート | ルート |
| PRプレビュー | 標準 | なし | 標準 | 標準 | 標準 |
| `public/_headers` | 効く | 効かない | 効く | 効かない（vercel.jsonで代替） | 効かない（configで代替） |
| アクセス制限 | Access（無料枠あり） | 不可 | 有料プラン | 有料プラン | 組み込み認証 |
| Sveltia認証 | 公式auth Worker同居可 | 外部Worker必須 | Netlify OAuthでプロキシ不要 | 自前実装 | 自前実装 |

その他の静的ホスト（Bunny、Surge、Firebase Hosting、S3+CloudFront等）でも、「ビルドして `dist/` を置き、`SITE_URL` を設定する」という汎用手順で公開できるはずですが、未検証のためテンプレートは同梱していません。

## テンプレートの使い方

`templates/<host>/` の設定ファイルは**有効化されていない状態**で同梱されています。
選んだホストの手順書に従い、リポジトリのルート（または指定場所）にコピーして `<...>` のプレースホルダを自分の値に置き換えてください。
全ホストの設定をルートに常時置くと、自動検出で意図せず有効化されるため避けています。

例外は `public/_headers` で、Cloudflare / Netlify 共通形式のため常時同梱しています。
GitHub Pages / Vercel / Azure では効きません（無害な静的ファイルとして配信されるだけです）。効いているつもりにならないよう注意してください。

## CMS（ブラウザ編集）について

Sveltia CMS でブラウザから編集する場合は [cms-auth.md](cms-auth.md) を参照してください。
サイト配信ホストとCMS認証経路は独立に選べます。

## プレビューと canonical

PRプレビューでも本番 `SITE_URL` で canonical / sitemap が生成されます（SEO上は正しい挙動です）。
プレビュー内のリンクは相対パスのため閲覧に問題はありません。
