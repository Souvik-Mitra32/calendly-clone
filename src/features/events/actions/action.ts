"use server"

import { redirect } from "next/navigation"
import { auth } from "@clerk/nextjs/server"

import { db } from "@/drizzle/db"
import { EventTable } from "@/drizzle/schema"
import { eventFormSchema } from "./schema"
import { and, eq } from "drizzle-orm"

export async function createEvent(unsafeData: unknown) {
  const { userId } = await auth()
  const { success, data } = eventFormSchema.safeParse(unsafeData)

  if (!success || userId == null) return "Invalid user/inputs."

  const { rowCount } = await db
    .insert(EventTable)
    .values({ ...data, clerkUserId: userId })

  if (rowCount === 0) return "Unable to create event."

  redirect("/events")
}

export async function updateEvent(id: string, unsafeData: unknown) {
  const { userId } = await auth()
  const { success, data } = eventFormSchema.safeParse(unsafeData)

  if (!success || userId == null) return "Invalid user/inputs."

  const { rowCount } = await db
    .update(EventTable)
    .set(data)
    .where(and(eq(EventTable.clerkUserId, userId), eq(EventTable.id, id)))

  if (rowCount === 0) return "Unable to update event"

  redirect("/events")
}

export async function deleteEvent(id: string) {
  const { userId } = await auth()
  if (userId == null) return "Invalid user."

  const { rowCount } = await db
    .delete(EventTable)
    .where(and(eq(EventTable.clerkUserId, userId), eq(EventTable.id, id)))

  if (rowCount === 0) return "Unable to delete event"

  redirect("/events")
}
