# GitHub Pages へのデプロイ

最も単純な選択肢です。PRプレビュー・カスタムヘッダー・アクセス制限はありません。

最終確認日: 2026-12-25（2026-12-21 にユーザーページ形式（`BASE_PATH=/`、テスト記事構成）で実機確認済み: CI・Deploy・giscus・Sveltia `/admin`。プロジェクトページのサブパス配信はローカル検証のみ）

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

## 既存の ci.yml との関係

どちらか一方ではなく、**両方使います**。役割が違います。

- `.github/workflows/ci.yml`（既存）: 検証専用。`main` へのpushとPRで check・check:content・test・build と、ルート／サブパス両配信のビルドマトリクスを回します。権限は `contents: read` のみで、公開はしません。GitHub Pages 以外のホストでもそのまま使えます。
- `.github/workflows/deploy.yml`（テンプレートをコピー）: 公開専用。`main` へのpush（と手動実行）で `SITE_URL` / `BASE_PATH` を付けた本番ビルドを作り、Pagesへデプロイします。こちらだけに `pages: write` と `id-token: write` 権限と `github-pages` environment が付きます。

注意点が2つあります。

- 2つのワークフローは並行して走るため、**deploy は ci の成功を待たずに公開します**。テンプレートには最低限として `npm run check:content`（コンテンツ欠落・危険構文の検査）を含めてありますが、test や型チェックが落ちていても公開されえます。防ぎたい場合は、PR経由のマージに寄せてブランチ保護で ci の `verify`（と `hosting-matrix`）を必須チェックにするか、deploy.yml の build ジョブに `npm run check` / `npm test` のステップを足してください。
- `main` へのpushではビルドが複数回走ります（ci の verify 1回＋マトリクス2回＋deploy 1回）。各18秒程度なので実害は小さいですが、気になる場合はマトリクスをPR時のみに絞る手もあります。

ci.yml にデプロイジョブを統合する形も可能ですが、ci.yml が GitHub Pages 専用になり、ホスティング非依存の前提が崩れるため推奨しません。
