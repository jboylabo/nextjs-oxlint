import { createSchedule } from "./actions";

const inputClass =
  "rounded-md border border-zinc-300 bg-transparent px-3 py-1.5 text-sm text-zinc-900 dark:border-zinc-700 dark:text-zinc-50";

export function CreateScheduleForm() {
  return (
    <form action={createSchedule} className="flex flex-wrap items-end gap-3">
      <label className="flex flex-col gap-1 text-sm text-zinc-600 dark:text-zinc-400">
        タイトル
        <input name="title" required className={inputClass} />
      </label>
      <label className="flex flex-col gap-1 text-sm text-zinc-600 dark:text-zinc-400">
        日時
        <input
          name="startsAt"
          type="datetime-local"
          required
          className={inputClass}
        />
      </label>
      <label className="flex flex-col gap-1 text-sm text-zinc-600 dark:text-zinc-400">
        メモ
        <input name="memo" className={inputClass} />
      </label>
      <button
        type="submit"
        className="rounded-md bg-zinc-900 px-4 py-1.5 text-sm font-medium text-white transition-colors hover:bg-zinc-700 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-300"
      >
        追加
      </button>
    </form>
  );
}
