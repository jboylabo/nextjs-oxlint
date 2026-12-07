import { getUsers } from "./queries";
import { UserCard } from "./user-card";
import { UpdateUserForm } from "./update-user-form";
import { DeleteUserButton } from "./delete-user-button";

export async function UserList() {
  const users = await getUsers();

  if (users.length === 0) {
    return (
      <p className="text-sm text-zinc-500 dark:text-zinc-400">
        ユーザーがまだ登録されていません。
      </p>
    );
  }

  return (
    <ul className="flex flex-col divide-y divide-zinc-200 rounded-lg border border-zinc-200 dark:divide-zinc-800 dark:border-zinc-800">
      {users.map((user) => (
        <li
          key={user.id}
          className="flex items-center justify-between gap-4 px-4 py-3"
        >
          <UserCard user={user} />
          <div className="flex shrink-0 items-center gap-2">
            <UpdateUserForm user={user} />
            <DeleteUserButton id={user.id} />
          </div>
        </li>
      ))}
    </ul>
  );
}
