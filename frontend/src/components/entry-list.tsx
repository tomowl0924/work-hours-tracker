"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { deleteEntry, type Entry } from "@/lib/actions/entry";
import { EntryFormDialog } from "./entry-form-dialog";

function formatDuration(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return `${hours}時間${mins}分`;
}

type DialogState = { mode: "create" } | { mode: "edit"; entry: Entry } | null;

export function EntryList({ entries }: { entries: Entry[] }) {
  const router = useRouter();
  const [dialogState, setDialogState] = useState<DialogState>(null);

  const handleDelete = async (id: number) => {
    if (!window.confirm("この記録を削除しますか？")) return;

    const result = await deleteEntry(id);
    if (!result.ok) {
      toast.error(result.error);
      return;
    }

    toast.success("削除しました");
    router.refresh();
  };

  return (
    <div className="flex w-full max-w-2xl flex-col gap-4">
      <button
        type="button"
        onClick={() => setDialogState({ mode: "create" })}
        className="self-end rounded-full bg-foreground px-4 py-1.5 text-xs font-medium text-background transition-opacity hover:opacity-90"
      >
        記録を追加
      </button>

      {entries.length === 0 ? (
        <p className="text-center text-sm text-black/60 dark:text-white/60">
          まだ記録がありません。
        </p>
      ) : (
        <ul className="flex flex-col gap-2">
          {entries.map((entry) => (
            <li
              key={entry.id}
              className="flex items-center justify-between gap-3 rounded-lg border border-black/10 px-4 py-3 dark:border-white/10"
            >
              <div className="flex flex-col gap-0.5">
                <span className="text-sm font-medium">{entry.workDate}</span>
                <span className="text-xs text-black/60 dark:text-white/60">
                  {entry.startTime}〜{entry.endTime}（休憩{entry.breakMinutes}分）
                </span>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-sm font-medium">
                  {formatDuration(entry.durationMinutes)}
                </span>
                <button
                  type="button"
                  onClick={() => setDialogState({ mode: "edit", entry })}
                  className="text-xs text-black/60 underline underline-offset-2 hover:text-black dark:text-white/60 dark:hover:text-white"
                >
                  編集
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(entry.id)}
                  className="text-xs text-red-600 underline underline-offset-2 hover:text-red-700 dark:text-red-400"
                >
                  削除
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {dialogState?.mode === "create" && (
        <EntryFormDialog mode="create" onClose={() => setDialogState(null)} />
      )}
      {dialogState?.mode === "edit" && (
        <EntryFormDialog
          mode="edit"
          entry={dialogState.entry}
          onClose={() => setDialogState(null)}
        />
      )}
    </div>
  );
}
