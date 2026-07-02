import {
  workEntryRepository,
  type WorkEntry,
} from "../infrastructure/repositories/workEntry.js";
import { EntryNotFoundError, InvalidEntryError } from "../errors.js";

export type EntryInput = {
  workDate: string; // "YYYY-MM-DD"
  startTime: string; // "HH:MM"
  endTime: string; // "HH:MM"
  breakMinutes: number;
};

export type EntryView = {
  id: number;
  workDate: string;
  startTime: string;
  endTime: string;
  breakMinutes: number;
  durationMinutes: number;
};

export type MonthlyEntries = {
  entries: EntryView[];
  totalMinutes: number;
};

// "HH:MM" または "HH:MM:SS" を真夜中からの分数に変換する
function timeToMinutes(time: string): number {
  const [hours, minutes] = time.split(":").map(Number);
  return (hours ?? 0) * 60 + (minutes ?? 0);
}

// 実働時間（分）= 終了時刻 - 開始時刻 - 休憩時間。日をまたぐ勤務は扱わない。
function calcDurationMinutes(input: {
  startTime: string;
  endTime: string;
  breakMinutes: number;
}): number {
  return (
    timeToMinutes(input.endTime) - timeToMinutes(input.startTime) - input.breakMinutes
  );
}

function assertValidEntry(input: EntryInput): void {
  const rawMinutes = timeToMinutes(input.endTime) - timeToMinutes(input.startTime);
  if (rawMinutes <= 0) {
    throw new InvalidEntryError("終了時刻は開始時刻より後にしてください");
  }
  if (input.breakMinutes < 0) {
    throw new InvalidEntryError("休憩時間は0以上にしてください");
  }
  if (input.breakMinutes >= rawMinutes) {
    throw new InvalidEntryError("休憩時間が勤務時間を超えています");
  }
}

// 指定した年月の最初の日・最後の日（"YYYY-MM-DD"）を求める
function getMonthDateRange(year: number, month: number): { fromDate: string; toDate: string } {
  const pad = (n: number) => String(n).padStart(2, "0");
  const lastDay = new Date(year, month, 0).getDate(); // month は1始まりなのでこれで月末日になる
  return {
    fromDate: `${year}-${pad(month)}-01`,
    toDate: `${year}-${pad(month)}-${pad(lastDay)}`,
  };
}

// 所有者チェック。存在しない／他アカウントの記録は同じエラーにする
// （どの記録IDが存在するかを他アカウントに漏らさないため）。
async function getOwnedEntry(id: number, accountId: number): Promise<WorkEntry> {
  const entry = await workEntryRepository.findById(id);
  if (!entry || entry.accountId !== accountId) {
    throw new EntryNotFoundError();
  }
  return entry;
}

function toEntryView(entry: WorkEntry): EntryView {
  return {
    id: entry.id,
    workDate: entry.workDate,
    startTime: entry.startTime,
    endTime: entry.endTime,
    breakMinutes: entry.breakMinutes,
    durationMinutes: calcDurationMinutes(entry),
  };
}

export const workEntryService = {
  async create(accountId: number, input: EntryInput): Promise<EntryView> {
    assertValidEntry(input);
    const entry = await workEntryRepository.create({ accountId, ...input });
    return toEntryView(entry);
  },

  async update(id: number, accountId: number, input: EntryInput): Promise<EntryView> {
    await getOwnedEntry(id, accountId);
    assertValidEntry(input);
    const entry = await workEntryRepository.update(id, input);
    return toEntryView(entry);
  },

  async delete(id: number, accountId: number): Promise<void> {
    await getOwnedEntry(id, accountId);
    await workEntryRepository.delete(id);
  },

  // 指定年月の記録一覧と合計実働分数
  async listByMonth(
    accountId: number,
    year: number,
    month: number,
  ): Promise<MonthlyEntries> {
    const { fromDate, toDate } = getMonthDateRange(year, month);
    const entries = await workEntryRepository.findByAccountAndDateRange(
      accountId,
      fromDate,
      toDate,
    );
    const views = entries.map(toEntryView);
    const totalMinutes = views.reduce((sum, e) => sum + e.durationMinutes, 0);
    return { entries: views, totalMinutes };
  },
};
