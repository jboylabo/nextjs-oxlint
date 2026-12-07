import { getSchedules } from "./queries";
import { ScheduleCard } from "./schedule-card";
import { UpdateScheduleForm } from "./update-schedule-form";
import { DeleteScheduleButton } from "./delete-schedule-button";

export async function ScheduleList() {
  const schedules = await getSchedules();

  if (schedules.length === 0) {
    return (
      <p className="text-sm text-zinc-500 dark:text-zinc-400">
        予定がまだ登録されていません。
      </p>
    );
  }

  return (
    <ul className="flex flex-col divide-y divide-zinc-200 rounded-lg border border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
      {schedules.map((schedule) => (
        <li
          key={schedule.id}
          className="flex items-center justify-between gap-4 px-4 py-3"
        >
          <ScheduleCard schedule={schedule} />
          <div className="flex shrink-0 items-center gap-2">
            <UpdateScheduleForm schedule={schedule} />
            <DeleteScheduleButton id={schedule.id} />
          </div>
        </li>
      ))}
    </ul>
  );
}
