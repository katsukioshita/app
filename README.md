# 候補比較・投票ボード

友人同士で候補URLを共有し、比較・投票・コメントで決めるための小さなWebアプリです。

宿泊先、お店、観光・遊び、その他の候補選びに使えます。

## Requirements

- Node.js 20+
- npm

外部npm依存はありません。

## Local Setup

```bash
npm install
npm run dev
```

ブラウザで開く:

```text
http://127.0.0.1:4173
```

## Scripts

```bash
npm run dev      # ローカル開発サーバー
npm start        # 本番/検証用サーバー起動
npm run check    # server.js の構文チェック
npm run smoke    # APIの主動線テスト
```

## Deployment

Node.jsサーバーとして起動してください。

```bash
HOST=0.0.0.0 PORT=4173 npm start
```

公開先サービスが `PORT` を自動で指定する場合は、その値が使われます。

## Data Storage

現在はMVP用にローカルJSONへ保存しています。

```text
data/boards.json
```

注意:

- `data/*.json` は `.gitignore` 済みです。
- GitHubにはテスト用ボード、共有URL、参加者トークンを載せないでください。
- 単一サーバーでの友人向けβ運用なら動きます。
- Vercel、Render、Railwayなどの永続ディスクがない/不安定な環境では、データが消える可能性があります。
- 本番公開する場合は、Supabase、Neon、PostgresなどへのDB化を推奨します。

## Friend Handoff

友人に共有する時は、以下を伝えてください。

```text
git clone <repository-url>
cd <repository-name>
npm install
npm run check
HOST=0.0.0.0 PORT=4173 npm start
```

独自ドメインを使う場合は、友人側のサーバー/ホスティングサービスでこのNode.jsアプリを起動し、ドメインのDNSをその公開先に向けます。

## Important Notes

- 共有URLを知っている人はボードを閲覧できます。
- 個人情報、予約番号、決済情報は入力しない運用にしてください。
- 価格、空き状況、営業時間などは変動するため、決定前にリンク先の公式情報を確認してください。
