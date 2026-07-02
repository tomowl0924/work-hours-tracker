import { and, asc, eq, gte, lte } from "drizzle-orm";
import { db } from "../db/index.js";
import { workEntries } from "../db/schema.js";

export type NewWorkEntry = {
  accountId: number;
  workDate: string; // "YYYY-MM-DD"
  startTime: string; // "HH:MM" または "HH:MM:SS"
  endTime: string;
  breakMinutes: number;
};

export type UpdateWorkEntry = {
  workDate: string;
  startTime: string;
  endTime: string;
  breakMinutes: number;
};

export type WorkEntry = {
  id: number;
  accountId: number;
  workDate: string;
  startTime: string;
  endTime: string;
  breakMinutes: number;
};

const workEntryColumns = {
  id: workEntries.id,
  accountId: workEntries.accountId,
  workDate: workEntries.workDate,
  startTime: workEntries.startTime,
  endTime: workEntries.endTime,
  breakMinutes: workEntries.breakMinutes,
};

// 純粋なデータアクセスのみ。
export const workEntryRepository = {
  async create(data: NewWorkEntry): Promise<WorkEntry> {
    const [entry] = await db
      .insert(workEntries)
      .values(data)
      .returning(workEntryColumns);

    if (!entry) {
      throw new Error("勤務記録の作成に失敗しました");
    }
    return entry;
  },

  // 所有者チェック用に accountId 込みで1件取得する
  async findById(id: number): Promise<WorkEntry | undefined> {
    const [entry] = await db
      .select(workEntryColumns)
      .from(workEntries)
      .where(eq(workEntries.id, id));
    return entry;
  },

  async update(id: number, data: UpdateWorkEntry): Promise<WorkEntry> {
    const [entry] = await db
      .update(workEntries)
      .set(data)
      .where(eq(workEntries.id, id))
      .returning(workEntryColumns);

    if (!entry) {
      throw new Error("勤務記録の更新に失敗しました");
    }
    return entry;
  },

  async delete(id: number): Promise<void> {
    await db.delete(workEntries).where(eq(workEntries.id, id));
  },

  // 指定アカウントの指定月（fromDate <= workDate <= toDate）の記録を日付昇順で取得する
  async findByAccountAndDateRange(
    accountId: number,
    fromDate: string,
    toDate: string,
  ): Promise<WorkEntry[]> {
    return db
      .select(workEntryColumns)
      .from(workEntries)
      .where(
        and(
          eq(workEntries.accountId, accountId),
          gte(workEntries.workDate, fromDate),
          lte(workEntries.workDate, toDate),
        ),
      )
      .orderBy(asc(workEntries.workDate), asc(workEntries.startTime));
  },
};
