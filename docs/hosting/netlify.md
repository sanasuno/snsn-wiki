# Netlify へのデプロイ

Sveltia CMS の GitHub ログインを認証プロキシなしで使える候補です。一方、新規アカウントのクレジット制では本番デプロイ回数に上限があるため、頻繁な公開には注意してください。

最終確認日: 2026-12-21（実アカウントでのデプロイ確認は未実施）

## 手順

1. テンプレート `templates/netlify/netlify.toml` をリポジトリのルートに `netlify.toml` としてコピーし、`SITE_URL` のプレースホルダを置き換える
2. Netlify ダッシュボードで Git連携によりリポジトリを接続する（ビルド設定は `netlify.toml` から読まれる）
3. `main` へのpushで本番、PRでプレビューが生成されることを確認する

`BASE_PATH` はルート配信のため不要です。`public/_headers` はそのまま効きます。存在しないパスは `dist/404.html` が自動で返ります。

## CMS認証

Netlify の OAuth プロバイダ経由で GitHub ログインできるため、認証プロキシは不要です (Sveltia CMS は Netlify Identity / Git Gateway には非対応です)。GitHub OAuth App の登録と Netlify 側へのプロバイダ設定が必要です。手順は [cms-auth.md](cms-auth.md) を参照してください。
