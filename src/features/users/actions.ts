"use server";

import { eq } from "drizzle-orm";
import { refresh } from "next/cache";
import { db } from "@/shared/db";
import { usersTable } from "./schema";
import type { NewUser } from "./schema";

export async function createUser(formData: FormData) {
  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();
  const age = Number(formData.get("age"));

  if (!name || !email || !Number.isInteger(age)) {
    throw new Error("Invalid input");
  }

  const user: NewUser = { name, age, email };
  await db.insert(usersTable).values(user);

  refresh();
}

export async function updateUser(formData: FormData) {
  const id = Number(formData.get("id"));
  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();
  const age = Number(formData.get("age"));

  if (!Number.isInteger(id) || !name || !email || !Number.isInteger(age)) {
    throw new Error("Invalid input");
  }

  await db
    .update(usersTable)
    .set({ name, age, email })
    .where(eq(usersTable.id, id));

  refresh();
}

export async function deleteUser(formData: FormData) {
  const id = Number(formData.get("id"));

  if (!Number.isInteger(id)) {
    throw new Error("Invalid id");
  }

  await db.delete(usersTable).where(eq(usersTable.id, id));

  refresh();
}
