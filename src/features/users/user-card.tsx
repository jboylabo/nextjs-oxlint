import type { User } from "./schema";

export function UserCard({ user }: { user: User }) {
  return (
    <div className="flex min-w-0 flex-col">
      <span className="truncate font-medium text-zinc-900 dark:text-zinc-50">
        {user.name}
        <span className="ml-2 text-sm font-normal text-zinc-500 dark:text-zinc-400">
          #{user.id} · {user.age}歳
        </span>
      </span>
      <span className="truncate text-sm text-zinc-500 dark:text-zinc-400">
        {user.email}
      </span>
    </div>
  );
}
