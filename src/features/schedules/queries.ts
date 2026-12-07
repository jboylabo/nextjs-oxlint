import { connection } from "next/server";
import { db } from "@/shared/db";
import { schedulesTable } from "./schema";
import type { Schedule } from "./schema";

export async function getSchedules(): Promise<Schedule[]> {
  await connection();
  return db.select().from(schedulesTable).orderBy(schedulesTable.startsAt);
}
