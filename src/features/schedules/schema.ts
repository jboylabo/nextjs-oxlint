import { integer, pgTable, timestamp, varchar } from "drizzle-orm/pg-core";

export const schedulesTable = pgTable("schedules", {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  title: varchar({ length: 255 }).notNull(),
  memo: varchar({ length: 500 }),
  startsAt: timestamp("starts_at", { withTimezone: true }).notNull(),
});

export type Schedule = typeof schedulesTable.$inferSelect;
export type NewSchedule = typeof schedulesTable.$inferInsert;
