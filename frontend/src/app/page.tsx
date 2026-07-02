import Link from "next/link";
import { serverGet } from "@/lib/server-api";
import { EntryList } from "@/components/entry-list";
import type { Entry } from "@/lib/actions/entry";

function shiftMonth(year: number, month: number, delta: number) {
  const total = year * 12 + (month - 1) + delta;
  return { year: Math.floor(total / 12), month: (total % 12) + 1 };
}

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ year?: string; month?: string }>;
}) {
  const { year: yearParam, month: monthParam } = await searchParams;

  const now = new Date();
  const year = Number(yearParam) || now.getFullYear();
  const month = Number(monthParam) || now.getMonth() + 1;

  // 未ログインのガードは middleware が担当（ここはログイン済み前提）
  const res = await serverGet<{ entries: Entry[]; totalMinutes: number }>(
    `/entries?year=${year}&month=${month}`,
  );
  const entries = res?.entries ?? [];
  const totalMinutes = res?.totalMinutes ?? 0;
  const totalHours = Math.floor(totalMinutes / 60);
  const totalRemainMinutes = totalMinutes % 60;

  const prev = shiftMonth(year, month, -1);
  const next = shiftMonth(year, month, 1);

  return (
    <main className="flex flex-1 flex-col items-center gap-6 p-8">
      <div className="flex items-center gap-4">
        <Link
          href={`/?year=${prev.year}&month=${prev.month}`}
          className="rounded-full border border-black/15 px-3 py-1 text-sm transition-colors hover:bg-black/[.04] dark:border-white/20 dark:hover:bg-white/[.06]"
        >
          ← 前月
        </Link>
        <h1 className="text-2xl font-bold tracking-tight">
          {year}年{month}月
        </h1>
        <Link
          href={`/?year=${next.year}&month=${next.month}`}
          className="rounded-full border border-black/15 px-3 py-1 text-sm transition-colors hover:bg-black/[.04] dark:border-white/20 dark:hover:bg-white/[.06]"
        >
          翌月 →
        </Link>
      </div>

      <p className="text-lg font-semibold">
        月合計: {totalHours}時間{totalRemainMinutes}分
      </p>

      <EntryList entries={entries} />
    </main>
  );
}
