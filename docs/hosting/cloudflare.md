# Cloudflare Workers / Pages へのデプロイ

既定の推奨先です。新規構築では Pages ではなく **Workers（Static Assets）** から始めるのが将来の移行を避けられます（Pages も継続提供されています）。

最終確認日: 2026-12-25（2026-12-21 に Workers Static Assets で実機確認済み: Git連携ビルド・配信・`public/_headers` の有効性・Sveltia `/admin`。Pages 形式は未確認）

## Workers（Static Assets）

1. テンプレート `templates/cloudflare/wrangler.toml` をリポジトリのルートに `wrangler.toml` としてコピーし、`<your-project-name>` と `<your-domain>` を置き換える
2. Cloudflare ダッシュボードで Workers & Pages → Git連携でリポジトリを接続する
3. ビルド設定: build command `npm run build`、環境変数 `NODE_VERSION=22`、`SITE_URL=https://<your-domain>`
4. `main` へのpushで本番、PRでプレビューが自動生成されることを確認する

`BASE_PATH` はルート配信のため不要です。`public/_headers` はそのまま効きます（実機確認済み）。

注意: Workers Builds の PR プレビューは、ブランチ名に `%` を含む場合に失敗することがあります（2026-12-21 に CMS の下書きブランチで確認）。その場合はプレビューなしで本番ビルドの結果を確認してください。

## Pages（Git連携）

1. Workers & Pages → Pages → Git連携でリポジトリを接続する
2. ビルドコマンド `npm run build`、出力ディレクトリ `dist`
3. 環境変数 `NODE_VERSION=22`、`SITE_URL=https://<project>.pages.dev`（独自ドメインの場合はそのドメイン）

## 独自ドメイン

カスタムドメインを追加し、`SITE_URL` を実ドメインに更新してください。HTTPSは自動発行されます。

## アクセス制限（任意）

Cloudflare Access（Zero Trust無料枠）でプレビューURLや `/admin` にログインを掛けられます。プレビューURLはデフォルト公開のため、保護を推奨します。
