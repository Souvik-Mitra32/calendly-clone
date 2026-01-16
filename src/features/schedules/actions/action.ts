"use server"

import { auth } from "@clerk/nextjs/server"
import { eq } from "drizzle-orm"
import { BatchItem } from "drizzle-orm/batch"

import { db } from "@/drizzle/db"
import { scheduleFormSchema } from "./schema"
import { ScheduleAvailabilityTable, ScheduleTable } from "@/drizzle/schema"

export async function saveSchedule(unsafeData: unknown) {
  const { userId } = await auth()
  const { success, data } = scheduleFormSchema.safeParse(unsafeData)
  if (!success || userId == null)
    return { success: false, message: "Invalid user/inputs." }

  const { timezone, availabilities } = data

  const [{ id: scheduleId }] = await db
    .insert(ScheduleTable)
    .values({ timezone, clerkUserId: userId })
    .onConflictDoUpdate({
      target: ScheduleTable.clerkUserId,
      set: { timezone },
    })
    .returning({ id: ScheduleTable.id })

  const statements: [BatchItem<"pg">] = [
    db
      .delete(ScheduleAvailabilityTable)
      .where(eq(ScheduleAvailabilityTable.scheduleId, scheduleId)),
  ]

  if (availabilities.length)
    statements.push(
      db
        .insert(ScheduleAvailabilityTable)
        .values(availabilities.map((a) => ({ ...a, scheduleId })))
    )

  await db.batch(statements)

  return { success: true, message: "Schedule saved." }
}
