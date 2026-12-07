"use server";

import { eq } from "drizzle-orm";
import { refresh } from "next/cache";
import { db } from "@/shared/db";
import { schedulesTable } from "./schema";
import type { NewSchedule } from "./schema";

export async function createSchedule(formData: FormData) {
  const title = String(formData.get("title") ?? "").trim();
  const memo = String(formData.get("memo") ?? "").trim();
  const startsAt = new Date(String(formData.get("startsAt") ?? ""));

  if (!title || Number.isNaN(startsAt.getTime())) {
    throw new Error("Invalid input");
  }

  const schedule: NewSchedule = { title, memo: memo || null, startsAt };
  await db.insert(schedulesTable).values(schedule);

  refresh();
}

export async function updateSchedule(formData: FormData) {
  const id = Number(formData.get("id"));
  const title = String(formData.get("title") ?? "").trim();
  const memo = String(formData.get("memo") ?? "").trim();
  const startsAt = new Date(String(formData.get("startsAt") ?? ""));

  if (!Number.isInteger(id) || !title || Number.isNaN(startsAt.getTime())) {
    throw new Error("Invalid input");
  }

  await db
    .update(schedulesTable)
    .set({ title, memo: memo || null, startsAt })
    .where(eq(schedulesTable.id, id));

  refresh();
}

export async function deleteSchedule(formData: FormData) {
  const id = Number(formData.get("id"));

  if (!Number.isInteger(id)) {
    throw new Error("Invalid id");
  }

  await db.delete(schedulesTable).where(eq(schedulesTable.id, id));

  refresh();
}
