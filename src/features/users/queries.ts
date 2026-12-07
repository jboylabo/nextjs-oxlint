import { connection } from "next/server";
import { db } from "@/shared/db";
import { usersTable } from "./schema";
import type { User } from "./schema";

export async function getUsers(): Promise<User[]> {
  await connection();
  return db.select().from(usersTable).orderBy(usersTable.id);
}
