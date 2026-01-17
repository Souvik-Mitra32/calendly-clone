import { Suspense } from "react"

import { EventList } from "@/features/events/components/EventList"

type Props = {
  params: Promise<{ clerkUserId: string }>
}

export default function PublicEventsPage(props: Props) {
  return (
    <Suspense>
      <EventList {...props} />
    </Suspense>
  )
}
