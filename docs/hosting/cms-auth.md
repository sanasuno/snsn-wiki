# Sveltia CMS の認証経路

ブラウザから編集できる Sveltia CMS を使う場合の設定です。**サイト配信ホストとCMS認証経路は独立に選べます。**
配信先がどこでも、認証だけを別の場所に置く構成が可能です。

最終確認日: 2026-12-25（2026-12-21 に実機確認済み: PAT ログイン、下書き保存→PR→公開の Editorial Workflow 一巡、および下記 Additions 経由のログイン・下書き保存。公式 `sveltia-cms-auth` と Netlify OAuth は未確認）

## 前提

- 設定テンプレート: `templates/sveltia/config.yml` → `public/admin/config.yml`、`templates/sveltia/index.html` → `public/admin/index.html` としてコピーし、`<owner>/<repo>`、`<your-domain>`、認証プロキシURLを置き換える
- 既存ページの大半がサブフォルダ内にあるため、テンプレートには nested 設定（`subfolders: false` + `meta.path`）を含めています。これが無いとサブフォルダ内のページが CMS に表示されません
- 新規ページのファイル名はタイトルから生成されます（日本語タイトルなら日本語ファイル名）。既存の英字ファイル名に揃えたい場合は作成時に Slug パネルで英字スラッグを入力してください
- 本文フィールドは生テキスト編集に固定しています。本文は通常Markdown（`.md`）ですが、ウィキリンク等の独自記法をリッチテキストで編集すると書き換わる恐れがあるためです
- `publish_mode: editorial_workflow` により、編集は下書き → レビュー（PR）→ 公開 の流れになります

## 認証経路の選択肢（推奨順）

1. **Netlify の OAuth プロバイダ**（Netlify 配信時のみ）: 認証プロキシ不要。Sveltia CMS は Netlify Identity / Git Gateway には非対応（対応予定なし）のため、そちらは使いません。GitHub で OAuth App を登録（Authorization callback URL は `https://api.netlify.com/auth/done`）し、Netlify ダッシュボードの Project configuration → Security → OAuth で GitHub プロバイダに Client ID/Secret を登録したうえで、`config.yml` の `base_url` 行を削除します（既定の `base_url` が Netlify の OAuth エンドポイントを指します）。編集者にはリポジトリへの Write 以上の GitHub 権限が必要です
2. **Cloudflare Workers に公式 `sveltia-cms-auth` を単体デプロイ**（既定の推奨経路）: 配信ホストがどこでも使えます。GitHub App として登録してリポジトリにインストールし、Client ID/Secret と `ALLOWED_DOMAINS` は Worker 側の環境変数に置きます（リポジトリに書かない）。`config.yml` の `base_url` に Worker のURLを指定します
3. **Azure / Vercel の Functions へ移植**（上級者向け・未検証）: 一社完結できますが自前実装になるため、セキュリティ保守は自己責任です

実機確認では、公式 `sveltia-cms-auth` の代替として Sveltia CMS Additions（認証・管理機能付きの Worker）を Cloudflare Workers にデプロイする経路も確認済みです。管理者アカウントと GitHub 接続をウィザードで設定し、許可ドメインに配信ドメインを登録します。管理用シークレットはリポジトリやチャットに書かず、デプロイ先の環境変数等で管理してください。新規記事の UUID 自動生成・画像アップロード・トーク編集は未確認です。

## 注意

- GitHub アカウントを持たない編集者を受け入れる構成（Open Authoring 等）も、ログイン自体は上記の認証経路を通ります
- `/admin` 自体へのアクセス制限はホスト側機能（Cloudflare Access、Azure 組み込み認証等）で追加できます
- トークン・Client Secret 等の秘密情報を `config.yml` やリポジトリに書かないでください
