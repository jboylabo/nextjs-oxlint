export function ScheduleListSkeleton() {
  return (
    <div className="flex flex-col divide-y divide-zinc-200 rounded-lg border border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          className="flex animate-pulse items-center justify-between gap-4 px-4 py-3"
        >
          <div className="flex flex-col gap-1.5">
            <div className="h-4 w-32 rounded bg-zinc-200 dark:bg-zinc-800" />
            <div className="h-3 w-48 rounded bg-zinc-200 dark:bg-zinc-800" />
          </div>
          <div className="h-8 w-24 rounded bg-zinc-200 dark:bg-zinc-800" />
        </div>
      ))}
    </div>
  );
}
