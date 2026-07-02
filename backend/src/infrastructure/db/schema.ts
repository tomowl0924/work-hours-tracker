import { sql } from "drizzle-orm";
import {
  bigint,
  check,
  date,
  integer,
  pgTable,
  text,
  time,
  timestamp,
} from "drizzle-orm/pg-core";

// ============================================================
// work-hours-tracker スキーマ（あるべき完成形をここに宣言する）
// ここを書き換えて `pnpm db:push` すると、ツールが差分を計算して
// DB に当てる（既存データは消えない）。
// ============================================================

// accounts: ユーザーアカウント
// パスワードは平文では保存せず、ハッシュ化した値を passwordHash に入れる。
export const accounts = pgTable("accounts", {
  id: bigint("id", { mode: "number" }).primaryKey().generatedAlwaysAsIdentity(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

// work_entries: 1回の勤務記録（出勤〜退勤）。
// 実働時間は保存せず、読み取り時に (endTime - startTime - breakMinutes) で計算する。
// startTime/endTime は日付を持たない時刻型（time）にして、日をまたぐ勤務は扱わない
// （タイムゾーン変換や日付結合による誤差の心配が一切なくなる）。
export const workEntries = pgTable(
  "work_entries",
  {
    id: bigint("id", { mode: "number" })
      .primaryKey()
      .generatedAlwaysAsIdentity(),
    // オーナー（記録したアカウント）。アカウント削除時は記録も削除。
    accountId: bigint("account_id", { mode: "number" })
      .notNull()
      .references(() => accounts.id, { onDelete: "cascade" }),
    // 勤務した日（月次集計の絞り込みに使う）
    workDate: date("work_date").notNull(),
    startTime: time("start_time").notNull(),
    endTime: time("end_time").notNull(),
    breakMinutes: integer("break_minutes").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    check("work_entries_time_check", sql`${table.endTime} > ${table.startTime}`),
    check("work_entries_break_minutes_check", sql`${table.breakMinutes} >= 0`),
  ],
);

// 今後のテーブルもこのファイルに追記していく
