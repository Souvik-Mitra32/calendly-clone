import Link from "next/link"

import { EventTable } from "@/drizzle/schema"

import { CopyEventButton } from "./CopyEventButton"
import { Button } from "@/components/ui/button"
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

type EventCardProps = typeof EventTable.$inferSelect & {
  isPublic?: boolean
}

export function EventCard({
  id,
  isActive,
  name,
  description,
  durationInMinutes,
  clerkUserId,
  isPublic = false,
}: EventCardProps) {
  return (
    <Card className={cn("flex flex-col", !isActive && "border-secondary/50")}>
      <CardHeader className={cn(!isActive && "opacity-50")}>
        <CardTitle>{name}</CardTitle>
        <CardDescription>
          {formatEventDescription(durationInMinutes)}
        </CardDescription>
      </CardHeader>
      {!isPublic && description != null && (
        <CardContent className={cn(!isActive && "opacity-50")}>
          {description}
        </CardContent>
      )}
      <CardFooter className="flex justify-end gap-2 mt-auto">
        {!isPublic && isActive && (
          <CopyEventButton
            variant="ghost"
            eventId={id}
            clerkUserId={clerkUserId}
          />
        )}
        <Button variant={isPublic ? "default" : "outline"} asChild>
          <Link
            href={
              isPublic ? `/book/${clerkUserId}/${id}` : `/events/${id}/edit`
            }
          >
            {isPublic ? "Select" : "Edit"}
          </Link>
        </Button>
      </CardFooter>
    </Card>
  )
}
