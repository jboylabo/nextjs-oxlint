import type { Schedule } from "./schema";
import { updateSchedule } from "./actions";

const inputClass =
  "rounded-md border border-zinc-300 bg-transparent px-2 py-1 text-sm text-zinc-900 dark:border-zinc-700 dark:text-zinc-50";

const pad = (n: number) => String(n).padStart(2, "0");

function toDateTimeLocalValue(date: Date) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function UpdateScheduleForm({ schedule }: { schedule: Schedule }) {
  return (
    <details className="group relative">
      <summary className="cursor-pointer list-none rounded-md border border-zinc-300 px-3 py-1.5 text-sm text-zinc-700 transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800">
        編集
      </summary>
      <form
        action={updateSchedule}
        className="absolute right-0 z-10 mt-2 flex w-72 flex-col gap-2 rounded-md border border-zinc-200 bg-white p-3 shadow-lg dark:border-zinc-700 dark:bg-zinc-900"
      >
        <input type="hidden" name="id" value={schedule.id} />
        <input
          name="title"
          defaultValue={schedule.title}
          required
          className={inputClass}
        />
        <input
          name="startsAt"
          type="datetime-local"
          defaultValue={toDateTimeLocalValue(schedule.startsAt)}
          required
          className={inputClass}
        />
        <input
          name="memo"
          defaultValue={schedule.memo ?? ""}
          className={inputClass}
        />
        <button
          type="submit"
          className="rounded-md bg-zinc-900 px-3 py-1.5 text-sm font-medium text-white transition-colors hover:bg-zinc-700 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-300"
        >
          保存
        </button>
      </form>
    </details>
  );
}
