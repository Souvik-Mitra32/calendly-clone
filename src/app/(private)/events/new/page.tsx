import { EventForm } from "@/features/events/components/EventForm"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export default function NewEventPage() {
  return (
    <Card className="max-w-md mx-auto">
      <CardHeader>
        <CardTitle>
          <h1 className="text-2xl font-semibold">New Event</h1>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <EventForm />
      </CardContent>
    </Card>
  )
}
