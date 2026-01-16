import { Suspense } from "react"
import { auth } from "@clerk/nextjs/server"

import { db } from "@/drizzle/db"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ScheduleForm } from "@/features/schedules/components/ScheduleForm"

export default function SchedulePage() {
  return (
    <Card className="max-w-md mx-auto">
      <CardHeader>
        <CardTitle>
          <h1 className="text-2xl font-semibold">Schedule</h1>
        </CardTitle>
      </CardHeader>

      <CardContent>
        <Suspense>
          <ScheduleFormWrapper />
        </Suspense>
      </CardContent>
    </Card>
  )
}

async function ScheduleFormWrapper() {
  const { userId, redirectToSignIn } = await auth()
  if (userId == null) return redirectToSignIn()

  const schedule = await db.query.ScheduleTable.findFirst({
    columns: { timezone: true },
    where: (t, f) => f.eq(t.clerkUserId, userId),
    with: {
      availabilities: {
        columns: { dayOfWeek: true, startTime: true, endTime: true },
      },
    },
  })

  return <ScheduleForm schedule={schedule} />
}
