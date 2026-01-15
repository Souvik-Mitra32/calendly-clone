import Link from "next/link"
import { auth } from "@clerk/nextjs/server"

import { db } from "@/drizzle/db"

import { CalendarPlus, CalendarRange } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { cn } from "@/lib/utils"
import { formatEventDescription } from "../lib/formatter"
import { CopyEventButton } from "./CopyEventButton"

export async function EventList() {
  const { userId, redirectToSignIn } = await auth()

  if (userId == null) return redirectToSignIn()

  const events = await db.query.EventTable.findMany({
    where: (t, f) => f.eq(t.clerkUserId, userId),
    orderBy: (t, f) => f.desc(t.createdAt),
  })

  return (
    <>
      {events.length ? (
        <div className="grid gap-4 grid-cols-[repeat(auto-fill,minmax(400px,1fr))]">
          {events.map((e) => (
            <EventCard key={e.id} {...e} />
          ))}
        </div>
      ) : (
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
      )}
    </>
  )
}

type EventCardProps = {
  id: string
  isActive: boolean
  name: string
  description: string | null
  durationInMinutes: number
  clerkUserId: string
}

function EventCard({
  id,
  isActive,
  name,
  description,
  durationInMinutes,
  clerkUserId,
}: EventCardProps) {
  return (
    <Card className={cn("flex flex-col", !isActive && "border-secondary/50")}>
      <CardHeader className={cn(!isActive && "opacity-50")}>
        <CardTitle>{name}</CardTitle>
        <CardDescription>
          {formatEventDescription(durationInMinutes)}
        </CardDescription>
      </CardHeader>
      {description != null && (
        <CardContent className={cn(!isActive && "opacity-50")}>
          {description}
        </CardContent>
      )}
      <CardFooter className="flex justify-end gap-2 mt-auto">
        {isActive && (
          <CopyEventButton
            variant="ghost"
            eventId={id}
            clerkUserId={clerkUserId}
          />
        )}
        <Button variant="outline" asChild>
          <Link href={`/events/${id}/edit`}>Edit</Link>
        </Button>
      </CardFooter>
    </Card>
  )
}
