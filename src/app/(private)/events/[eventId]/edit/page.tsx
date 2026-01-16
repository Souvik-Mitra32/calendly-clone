import { Suspense } from "react"
import { notFound } from "next/navigation"
import { auth } from "@clerk/nextjs/server"

import { db } from "@/drizzle/db"

import { EventForm } from "@/features/events/components/EventForm"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

type Props = {
  params: Promise<{ eventId: string }>
}

export default function EditEventPage(props: Props) {
  return (
    <Card className="max-w-md mx-auto">
      <CardHeader>
        <CardTitle>
          <h1 className="text-2xl font-semibold">Edit Event</h1>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Suspense>
          <EditEventForm {...props} />
        </Suspense>
      </CardContent>
    </Card>
  )
}

async function EditEventForm({ params }: Props) {
  const [{ userId, redirectToSignIn }, { eventId }] = await Promise.all([
    auth(),
    params,
  ])
  if (userId == null) return redirectToSignIn()

  const event = await db.query.EventTable.findFirst({
    columns: {
      id: true,
      name: true,
      description: true,
      durationInMinutes: true,
      isActive: true,
    },
    where: (t, f) => f.and(f.eq(t.clerkUserId, userId), f.eq(t.id, eventId)),
  })

  if (!event) return notFound()

  return <EventForm event={event} />
}
