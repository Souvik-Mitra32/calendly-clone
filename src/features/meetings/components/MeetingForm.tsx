"use client"

import { useMemo, useTransition } from "react"
import Link from "next/link"
import z from "zod"
import { Controller, useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { toZonedTime } from "date-fns-tz"
import { isSameDay } from "date-fns"

import { meetingFormSchema } from "../actions/schema"
import { createMeeting } from "../actions/action"

import { ChevronDownIcon } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Spinner } from "@/components/ui/spinner"
import { Calendar } from "@/components/ui/calendar"
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldSet,
} from "@/components/ui/field"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"

import {
  formatDate,
  formatTimeString,
  formatTimezoneOffset,
} from "@/lib/formatter"

export function MeetingForm({
  validTimes,
  eventId,
  clerkUserId,
}: {
  validTimes: Date[]
  eventId: string
  clerkUserId: string
}) {
  const [isSubmitting, startSubmitTransition] = useTransition()
  const defaultValues = {
    guestEmail: "",
    guestName: "",
    guestNotes: "",
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
  }

  const { handleSubmit, control, setError, formState, watch } = useForm<
    z.infer<typeof meetingFormSchema>
  >({
    resolver: zodResolver(meetingFormSchema),
    defaultValues,
  })

  const timezone = watch("timezone")
  const date = watch("date")
  const validTimesInTimezone = useMemo(() => {
    return validTimes.map((date) => toZonedTime(date, timezone))
  }, [validTimes, timezone])

  function onSubmit(data: unknown) {
    startSubmitTransition(async () => {
      const message = await createMeeting(clerkUserId, eventId, data)
      setError("root", { message })
    })
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <FieldSet>
        {formState.errors.root && (
          <FieldError errors={[formState.errors.root]} />
        )}

        <FieldGroup>
          <Controller
            control={control}
            name="timezone"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor={field.name}>Timezone</FieldLabel>
                <Select
                  onValueChange={field.onChange}
                  defaultValue={field.value}
                >
                  <SelectTrigger id={field.name} className="w-70">
                    <SelectValue placeholder="Select a timezone" />
                  </SelectTrigger>
                  <SelectContent>
                    {Intl.supportedValuesOf("timeZone").map((timezone) => (
                      <SelectItem key={timezone} value={timezone}>
                        {timezone}
                        {` (${formatTimezoneOffset(timezone)})`}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
            )}
          />

          <div className="grid sm:grid-cols-2 gap-4">
            <Controller
              control={control}
              name="date"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={field.name}>Date</FieldLabel>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        id="date"
                        className="w-48 justify-between font-normal"
                        aria-invalid={fieldState.invalid}
                      >
                        {field.value ? formatDate(field.value) : "Select date"}
                        <ChevronDownIcon />
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent
                      className="w-auto overflow-hidden p-0"
                      align="start"
                    >
                      <Calendar
                        mode="single"
                        captionLayout="dropdown"
                        selected={field.value}
                        onSelect={field.onChange}
                        disabled={(date) =>
                          !validTimesInTimezone.some((time) =>
                            isSameDay(date, time)
                          )
                        }
                        autoFocus
                      />
                    </PopoverContent>
                  </Popover>
                  {fieldState.invalid && (
                    <FieldError errors={[formState.errors.date]} />
                  )}
                </Field>
              )}
            />

            <Controller
              control={control}
              name="startTime"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={field.name}>Time</FieldLabel>
                  <Select
                    onValueChange={(value) =>
                      field.onChange(new Date(Date.parse(value)))
                    }
                    defaultValue={field.value?.toISOString()}
                    disabled={date == null || timezone == null}
                  >
                    <SelectTrigger
                      id={field.name}
                      aria-invalid={fieldState.invalid}
                      className="w-70"
                    >
                      <SelectValue
                        placeholder={
                          date == null || timezone == null
                            ? "Select a timezone/date first"
                            : "Select a meeting time"
                        }
                      />
                    </SelectTrigger>
                    <SelectContent>
                      {validTimesInTimezone
                        .filter((time) => isSameDay(date, time))
                        .map((time) => (
                          <SelectItem
                            key={time.toISOString()}
                            value={time.toISOString()}
                          >
                            {formatTimeString(time)}
                          </SelectItem>
                        ))}
                    </SelectContent>
                  </Select>
                  {fieldState.invalid && (
                    <FieldError errors={[formState.errors.startTime]} />
                  )}
                </Field>
              )}
            />
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <Controller
              control={control}
              name="guestName"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={field.name}>Name</FieldLabel>
                  <Input
                    {...field}
                    id={field.name}
                    aria-invalid={fieldState.invalid}
                    placeholder="Enter name"
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[formState.errors.guestName]} />
                  )}
                </Field>
              )}
            />

            <Controller
              control={control}
              name="guestEmail"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor={field.name}>Email</FieldLabel>
                  <Input
                    {...field}
                    type="email"
                    id={field.name}
                    aria-invalid={fieldState.invalid}
                    placeholder="Enter email"
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[formState.errors.guestEmail]} />
                  )}
                </Field>
              )}
            />
          </div>

          <Controller
            control={control}
            name="guestNotes"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor={field.name}>Notes</FieldLabel>
                <Textarea
                  {...field}
                  id={field.name}
                  aria-invalid={fieldState.invalid}
                  placeholder="Optional notes for the meeting"
                  className="resize-none"
                />
                {fieldState.invalid && (
                  <FieldError errors={[formState.errors.guestNotes]} />
                )}
              </Field>
            )}
          />

          <Field orientation="horizontal" className="justify-end">
            <Button
              type="submit"
              disabled={isSubmitting}
              className="order-last"
            >
              {isSubmitting && <Spinner />}
              {isSubmitting ? "Scheduling" : "Schedule"}
            </Button>

            <Button
              variant="outline"
              type="button"
              disabled={isSubmitting}
              asChild
            >
              <Link href={`/book/${clerkUserId}`}>Cancel</Link>
            </Button>
          </Field>
        </FieldGroup>
      </FieldSet>
    </form>
  )
}
