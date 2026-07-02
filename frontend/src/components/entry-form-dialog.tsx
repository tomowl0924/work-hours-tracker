"use client";

import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { createEntry, updateEntry, type Entry } from "@/lib/actions/entry";

const entrySchema = z.object({
  workDate: z.string().min(1, "日付を入力してください"),
  startTime: z.string().min(1, "開始時刻を入力してください"),
  endTime: z.string().min(1, "終了時刻を入力してください"),
  breakMinutes: z.coerce
    .number()
    .int("整数で入力してください")
    .min(0, "0以上で入力してください"),
});

// breakMinutes は z.coerce.number() のため、フォーム入力時点(input)と
// バリデーション後(output)で型が異なる。RHFの3つ目の型引数に output を渡す。
type EntryFormInput = z.input<typeof entrySchema>;
type EntryFormOutput = z.output<typeof entrySchema>;

type Props =
  | { mode: "create"; entry?: undefined; onClose: () => void }
  | { mode: "edit"; entry: Entry; onClose: () => void };

export function EntryFormDialog({ mode, entry, onClose }: Props) {
  const router = useRouter();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<EntryFormInput, unknown, EntryFormOutput>({
    resolver: zodResolver(entrySchema),
    defaultValues: entry
      ? {
          workDate: entry.workDate,
          startTime: entry.startTime,
          endTime: entry.endTime,
          breakMinutes: entry.breakMinutes,
        }
      : { workDate: "", startTime: "", endTime: "", breakMinutes: 0 },
  });

  const onSubmit = async (values: EntryFormOutput) => {
    const result =
      mode === "create" ? await createEntry(values) : await updateEntry(entry.id, values);

    if (!result.ok) {
      toast.error(result.error);
      return;
    }

    toast.success(mode === "create" ? "記録を追加しました" : "記録を更新しました");
    onClose();
    router.refresh();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={mode === "create" ? "記録を追加" : "記録を編集"}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
    >
      <form
        onClick={(e) => e.stopPropagation()}
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        className="flex w-full max-w-md flex-col gap-4 rounded-2xl border border-black/10 bg-white p-6 text-left shadow-xl dark:border-white/10 dark:bg-zinc-900 sm:p-8"
      >
        <h2 className="text-lg font-semibold">
          {mode === "create" ? "記録を追加" : "記録を編集"}
        </h2>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="workDate" className="text-sm font-medium">
            日付
          </label>
          <input
            id="workDate"
            type="date"
            aria-invalid={!!errors.workDate}
            {...register("workDate")}
            className="rounded-lg border border-black/15 bg-transparent px-3 py-2 text-sm outline-none focus:border-foreground dark:border-white/20"
          />
          {errors.workDate && (
            <p role="alert" className="text-xs text-red-600 dark:text-red-400">
              {errors.workDate.message}
            </p>
          )}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="startTime" className="text-sm font-medium">
              開始時刻
            </label>
            <input
              id="startTime"
              type="time"
              aria-invalid={!!errors.startTime}
              {...register("startTime")}
              className="rounded-lg border border-black/15 bg-transparent px-3 py-2 text-sm outline-none focus:border-foreground dark:border-white/20"
            />
            {errors.startTime && (
              <p role="alert" className="text-xs text-red-600 dark:text-red-400">
                {errors.startTime.message}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="endTime" className="text-sm font-medium">
              終了時刻
            </label>
            <input
              id="endTime"
              type="time"
              aria-invalid={!!errors.endTime}
              {...register("endTime")}
              className="rounded-lg border border-black/15 bg-transparent px-3 py-2 text-sm outline-none focus:border-foreground dark:border-white/20"
            />
            {errors.endTime && (
              <p role="alert" className="text-xs text-red-600 dark:text-red-400">
                {errors.endTime.message}
              </p>
            )}
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="breakMinutes" className="text-sm font-medium">
            休憩時間（分）
          </label>
          <input
            id="breakMinutes"
            type="number"
            min={0}
            aria-invalid={!!errors.breakMinutes}
            {...register("breakMinutes")}
            className="rounded-lg border border-black/15 bg-transparent px-3 py-2 text-sm outline-none focus:border-foreground dark:border-white/20"
          />
          {errors.breakMinutes && (
            <p role="alert" className="text-xs text-red-600 dark:text-red-400">
              {errors.breakMinutes.message}
            </p>
          )}
        </div>

        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-black/15 px-5 py-2.5 text-sm font-medium transition-colors hover:bg-black/[.04] dark:border-white/20 dark:hover:bg-white/[.06]"
          >
            キャンセル
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="rounded-full bg-foreground px-5 py-2.5 text-sm font-medium text-background transition-opacity hover:opacity-90 disabled:opacity-50"
          >
            {isSubmitting ? "保存中…" : "保存"}
          </button>
        </div>
      </form>
    </div>
  );
}
