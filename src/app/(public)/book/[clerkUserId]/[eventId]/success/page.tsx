import { notFound } from "next/navigation"
import { clerkClient } from "@clerk/nextjs/server"

import { db } from "@/drizzle/db"
import { formatDateTime } from "@/lib/formatter"

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

export default async function SuccessPage({
  params,
  searchParams,
}: {
  params: Promise<{ clerkUserId: string; eventId: string }>
  searchParams: Promise<{ startTime: string }>
}) {
  const [{ clerkUserId, eventId }, { startTime }] = await Promise.all([
    params,
    searchParams,
  ])

  const event = await db.query.EventTable.findFirst({
    where: (t, f) =>
      f.and(f.eq(t.clerkUserId, clerkUserId), f.eq(t.id, eventId), t.isActive),
  })

  if (event == null) notFound()

  const calendarUser = await (await clerkClient()).users.getUser(clerkUserId)
  const startTimeDate = new Date(startTime)

  return (
    <Card className="max-w-xl mx-auto">
      <CardHeader>
        <CardTitle>
          <h1 className="text-2xl font-semibold text-center">
            Successfully Booked {event.name} with {calendarUser.fullName}
          </h1>
        </CardTitle>
        <CardDescription>{formatDateTime(startTimeDate)}</CardDescription>
      </CardHeader>
      <CardContent>
        You should receive an email confirmation shortly. You can safely close
        this page now.
      </CardContent>
    </Card>
  )
}
