import { notFound } from "next/navigation"
import Link from "next/link"
import { auth, clerkClient } from "@clerk/nextjs/server"
import { CalendarPlus, CalendarRange } from "lucide-react"

import { db } from "@/drizzle/db"
import { EventTable } from "@/drizzle/schema"

import { EventCard } from "./EventCard"
import { Button } from "@/components/ui/button"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"

export async function EventList({
  params,
}: {
  params?: Promise<{ clerkUserId: string }>
}) {
  let events: (typeof EventTable.$inferSelect)[] = []
  let userName: string | null = null

  if (params) {
    const [{ clerkUserId }, client] = await Promise.all([params, clerkClient()])

    const userPromise = client.users.getUser(clerkUserId)
    const eventsPromise = db.query.EventTable.findMany({
      where: (t, f) => f.and(f.eq(t.clerkUserId, clerkUserId), t.isActive),
      orderBy: (t, f) => f.asc(f.sql`lower(${t.name})`),
    })

    const [{ fullName }, publicEvents] = await Promise.all([
      userPromise,
      eventsPromise,
    ])

    if (!publicEvents.length) return notFound()

    events = publicEvents
    userName = fullName
  } else {
    const { userId, redirectToSignIn } = await auth()

    if (userId == null) return redirectToSignIn()

    events = await db.query.EventTable.findMany({
      where: (t, f) => f.eq(t.clerkUserId, userId),
      orderBy: (t, f) => f.desc(t.createdAt),
    })
  }

  return (
    <>
      {params && (
        <>
          <div className="text-4xl md:text-5xl font-semibold mb-4 text-center">
            {userName}
          </div>

          <div className="text-muted-foreground mb-6 max-w-sm mx-auto text-center">
            Welcome to my scheduling page. Please follow the instructions to add
            an event to my calendar.
          </div>
        </>
      )}

      {events.length ? (
        <div className="grid gap-4 grid-cols-[repeat(auto-fill,minmax(250px,1fr))]">
          {events.map((e) => (
            <EventCard key={e.id} {...e} isPublic={params ? true : false} />
          ))}
        </div>
      ) : (
        <EmptyEvents />
      )}
    </>
  )
}

export function EmptyEvents() {
  return (
    <Empty className="border border-dashed">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <CalendarRange />
        </EmptyMedia>
        <EmptyTitle>Not Events</EmptyTitle>
        <EmptyDescription>
          you do not have any events yet. Create your first event to get
          started.
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button asChild>
          <Link href="/events/new">
            <CalendarPlus />
            New Event
          </Link>
        </Button>
      </EmptyContent>
    </Empty>
  )
}
