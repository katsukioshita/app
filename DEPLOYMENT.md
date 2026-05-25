# Deployment Handoff

## 今回の方針

まず社長のGitHubに公開し、友人にクローンしてもらう。
友人側で管理しているドメイン/サーバーへアップロードして運用する。

## GitHubへ上げる前に確認すること

- `data/boards.json` をGitに含めない
- `.env` をGitに含めない
- `npm run check` が通る
- `npm run smoke` が通る
- 友人に渡すリポジトリURLを決める

## 友人に渡す情報

```text
Repository:
<GitHub repository URL>

Local start:
npm install
npm run dev

Production start:
HOST=0.0.0.0 PORT=4173 npm start

Health check:
npm run check
```

## ドメイン公開の考え方

友人側の環境でNode.jsアプリを起動し、そのアプリにドメインを向けます。

よくある構成:

- VPS + Nginx reverse proxy
- Render/Railway/Fly.ioなどのNode.js対応ホスティング
- 友人の既存サーバー上でNode.jsプロセス管理

Vercelへそのまま置く場合は注意が必要です。
現在のアプリは常時起動のNode.jsサーバー + ローカルJSON保存なので、Vercelのserverless運用にはそのまま向きません。

## 本番化する前の推奨対応

- ローカルJSON保存をPostgres/Supabase/Neonへ移行
- 共有URLにパスコードを追加
- ボード削除機能を追加
- 利用規約/プライバシーポリシーを追加
- OGP取得を入れる場合はrobots.txtとdenylistを尊重
