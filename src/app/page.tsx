import { Suspense } from "react";
import { CreateUserForm } from "@/features/users/create-user-form";
import { UserList } from "@/features/users/user-list";
import { UserListSkeleton } from "@/features/users/user-list-skeleton";
import { CreateScheduleForm } from "@/features/schedules/create-schedule-form";
import { ScheduleList } from "@/features/schedules/schedule-list";
import { ScheduleListSkeleton } from "@/features/schedules/schedule-list-skeleton";

export default function Page() {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-8 px-6 py-16">
      <h1 className="text-2xl font-semibold text-zinc-900 dark:text-zinc-50">
        Users
      </h1>
      <CreateUserForm />
      <Suspense fallback={<UserListSkeleton />}>
        <UserList />
      </Suspense>
      <h2 className="text-2xl font-semibold text-zinc-900 dark:text-zinc-50">
        予定
      </h2>
      <CreateScheduleForm />
      <Suspense fallback={<ScheduleListSkeleton />}>
        <ScheduleList />
      </Suspense>
    </main>
  );
}
