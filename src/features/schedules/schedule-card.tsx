import type { Schedule } from "./schema";

const dateFormatter = new Intl.DateTimeFormat("ja-JP", {
  dateStyle: "medium",
  timeStyle: "short",
});

export function ScheduleCard({ schedule }: { schedule: Schedule }) {
  return (
    <div className="flex min-w-0 flex-col">
      <span className="truncate font-medium text-zinc-900 dark:text-zinc-50">
        {schedule.title}
        <span className="ml-2 text-sm font-normal text-zinc-500 dark:text-zinc-400">
          #{schedule.id}
        </span>
      </span>
      <span className="truncate text-sm text-zinc-500 dark:text-zinc-400">
        {dateFormatter.format(schedule.startsAt)}
        {schedule.memo ? ` · ${schedule.memo}` : ""}
      </span>
    </div>
  );
}
