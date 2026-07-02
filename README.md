# work-hours-tracker

インターン先の勤務時間を記録するアプリ。出勤・退勤時刻と休憩時間をその都度記録し、月末に月の合計勤務時間を確認できる。

## 構成

monorepo（pnpm workspace）。`memory-game`と同じ技術構成。

- `frontend/` — Next.js（TypeScript / App Router / Tailwind CSS）
- `backend/` — Fastify（TypeScript / ESM）
- ローカル開発は Docker の PostgreSQL を使用
- スキーマは Drizzle で宣言的に管理

### 開発

```bash
pnpm install        # ルートで一括インストール
pnpm dev             # DB・backendをDockerで起動 + frontend開発サーバー起動
```

- フロントエンド: http://localhost:3001
- バックエンド: http://localhost:3004
- pgAdmin: http://localhost:8081（ログイン: `admin@example.com` / `admin`）

## データベース

```bash
docker compose up -d            # PostgreSQL 起動（localhost:5433、空のDB）
pnpm --filter backend db:push   # schema.ts の内容を DB に反映
docker compose down             # 停止（データは残る）
docker compose down -v          # 停止 + データ削除
```

- 接続情報（既定）: `postgres://postgres:postgres@localhost:5433/work_hours_tracker`
- DB の中身を GUI で見たいときは `pnpm --filter backend db:studio`（Drizzle Studio）

### テーブル（`backend/src/infrastructure/db/schema.ts`）

- `accounts` … アカウント（`name` / `email`(unique) / `passwordHash`）
- `work_entries` … 勤務記録（`workDate` / `startTime` / `endTime` / `breakMinutes`）。実働時間は保存せず読み取り時に計算する。

## ステータス

- [x] リポジトリ作成（memory-gameから構成を流用）
- [x] 認証（サインアップ・ログイン）
- [x] 勤務記録のCRUD・月次集計
- [ ] 本番デプロイ
