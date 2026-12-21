# Vercel へのデプロイ

Astro の自動検出が効くため設定は最小限です。無料の Hobby プランは非商用限定です（広告等を付ける場合は有料プランが必要です）。

最終確認日: 2026-12-21（実アカウントでのデプロイ確認は未実施）

## 手順

1. テンプレート `templates/vercel/vercel.json` をリポジトリのルートに `vercel.json` としてコピーする（ヘッダー設定を含む。無くても自動検出でデプロイ自体は可能）
2. Vercel ダッシュボードで Git連携によりリポジトリを接続する
3. 環境変数 `SITE_URL=https://<your-domain>` を設定する（Node バージョンは `package.json` の engines が参照される）
4. `main` へのpushで本番、PRでプレビューが生成されることを確認する

`BASE_PATH` はルート配信のため不要です。`public/_headers` は効かないため、ヘッダーは `vercel.json` 側で設定します（テンプレートに同等の内容を含めています）。
