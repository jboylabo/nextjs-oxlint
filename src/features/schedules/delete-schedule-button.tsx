import { deleteSchedule } from "./actions";

export function DeleteScheduleButton({ id }: { id: number }) {
  return (
    <form action={deleteSchedule}>
      <input type="hidden" name="id" value={id} />
      <button
        type="submit"
        className="rounded-md border border-red-300 px-3 py-1.5 text-sm text-red-600 transition-colors hover:bg-red-50 dark:border-red-900 dark:text-red-400 dark:hover:bg-red-950"
      >
        削除
      </button>
    </form>
  );
}
