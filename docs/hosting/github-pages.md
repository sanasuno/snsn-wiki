# GitHub Pages へのデプロイ

最も単純な選択肢です。PRプレビュー・カスタムヘッダー・アクセス制限はありません。

最終確認日: 2026-12-21（サブパス配信ビルドはローカルで検証済み。実アカウントでのデプロイ確認は未実施）

## 手順

1. テンプレート `templates/github-pages/deploy.yml` を `.github/workflows/deploy.yml` としてコピーする
2. `SITE_URL` / `BASE_PATH` のプレースホルダを置き換える
   - プロジェクトページ: `SITE_URL=https://<owner>.github.io`、`BASE_PATH=/<repo>`
   - 独自ドメイン: `SITE_URL=https://<your-domain>`、`BASE_PATH=/`（あわせて `public/CNAME` にドメインを書く）
3. リポジトリの Settings → Pages → Source を「GitHub Actions」に設定する
4. `main` へのpushでデプロイされる

## 注意

- `public/_headers` は効きません。セキュリティヘッダーは付けられません
- サイトは常時公開で、アクセス制限はできません
- Sveltia CMS の認証には外部の認証プロキシ（Cloudflare Worker等）が必須です。[cms-auth.md](cms-auth.md) を参照
