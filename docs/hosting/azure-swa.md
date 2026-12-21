# Azure Static Web Apps へのデプロイ

PRプレビューと組み込み認証（`/admin` 保護等）が無料枠で使えます。アカウント作成時にカード登録が必要です。

最終確認日: 2026-12-21（実アカウントでのデプロイ確認は未実施）

## 手順

1. Azure ポータルで Static Web Apps リソースを作成し、デプロイトークンを取得する
2. トークンを GitHub リポジトリの Secrets に `AZURE_STATIC_WEB_APPS_API_TOKEN` として登録する
3. テンプレート `templates/azure/azure-static-web-apps.yml` を `.github/workflows/azure-static-web-apps.yml` としてコピーし、`SITE_URL` のプレースホルダを置き換える
4. `main` へのpushで本番、PRでプレビュー環境が生成されることを確認する

ワークフローはビルド後に `templates/azure/staticwebapp.config.json` を `dist/` へコピーしてからアップロードします（ヘッダー・`/admin` の認証ルールを含む）。
存在しないパスには `responseOverrides` で `404.html` が 404 ステータスのまま返ります（SPA 用の `navigationFallback` は使いません。付けると存在しないアセットにも 200 で HTML が返る soft-404 になります）。
`/admin` の認証ルールを使う場合は、Azure ポータルで認証プロバイダ（Microsoft Entra ID 等）を有効化してください。未設定のままでは誰もログインできず `/admin` に入れません。CMS を使わない場合は `/admin` のルールを削除して構いません。
`public/_headers` は効きません。`BASE_PATH` はルート配信のため不要です。
