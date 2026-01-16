import { Suspense } from "react"
import Link from "next/link"

import { CalendarPlus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { EventList } from "@/features/events/components/EventList"

export default function EventsPage() {
  return (
    <>
      <div className="flex gap-2 items-baseline">
        <h1 className="text-3xl font-semibold mb-6">Events</h1>
        <Button asChild>
          <Link href="/events/new">
            <CalendarPlus />
            New Event
          </Link>
        </Button>
      </div>

      <Suspense>
        <EventList />
      </Suspense>
    </>
  )
}
