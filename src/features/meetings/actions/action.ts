"use server"

import { redirect } from "next/navigation"
import { fromZonedTime } from "date-fns-tz"

import { db } from "@/drizzle/db"
import { meetingFormSchema } from "./schema"
import { createCalendarEvent } from "@/features/google/action"

import { getValidTimesFromSchedule } from "../lib/getValidTimeFromSchedule"

export async function createMeeting(
  userId: string,
  eventId: string,
  unsafeData: unknown
) {
  const { success, data } = meetingFormSchema.safeParse(unsafeData)
  if (!success) return "Invalid inputs."

  const event = await db.query.EventTable.findFirst({
    where: (t, f) =>
      f.and(f.eq(t.clerkUserId, userId), f.eq(t.id, eventId), t.isActive),
  })

  if (!event) return "Event not found."

  const startInTimezone = fromZonedTime(data.startTime, data.timezone)

  const validTimes = getValidTimesFromSchedule([data.startTime], event)
  if (!validTimes) return "Event & Meeting time do not align."

  await createCalendarEvent({
    clerkUserId: userId,
    eventName: event.name,
    durationInMinutes: event.durationInMinutes,
    ...data,
    startTime: startInTimezone,
  })

  redirect(
    `/book/${userId}/${eventId}/success?startTime=${data.startTime.toISOString()}`
  )
}
