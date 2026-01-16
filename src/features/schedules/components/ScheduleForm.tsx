"use client"

import { Fragment, useTransition } from "react"
import { Controller, useFieldArray, useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Plus, X } from "lucide-react"
import { toast } from "sonner"

import { ScheduleFormSchema, scheduleFormSchema } from "../actions/schema"
import { saveSchedule } from "../actions/action"

import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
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

import { DAYS_OF_WEEK_IN_ORDER } from "@/data/constants"
import { timeToInt } from "@/lib/utils"
import { formatTimezoneOffset } from "@/lib/formatter"

export function ScheduleForm({
  schedule,
}: {
  schedule?: {
    timezone: string
    availabilities: {
      dayOfWeek: (typeof DAYS_OF_WEEK_IN_ORDER)[number]
      startTime: string
      endTime: string
    }[]
  }
}) {
  const [isSubmitting, startSubmitTransition] = useTransition()

  const defaultValues = {
    timezone:
      schedule?.timezone ?? Intl.DateTimeFormat().resolvedOptions().timeZone,
    availabilities: schedule?.availabilities.toSorted(
      (a, b) => timeToInt(a.startTime) - timeToInt(b.startTime)
    ),
  }

  const { handleSubmit, control, setError, formState } =
    useForm<ScheduleFormSchema>({
      resolver: zodResolver(scheduleFormSchema),
      defaultValues,
    })

  const {
    append: addAvailability,
    remove: removeAvailability,
    fields: availabilityFields,
  } = useFieldArray({ control, name: "availabilities" })

  const groupedAvailabilityFields = Object.groupBy(
    availabilityFields.map((field, index) => ({ ...field, index })),
    (availability) => availability.dayOfWeek
  )

  function onSubmit(data: unknown) {
    startSubmitTransition(async () => {
      const { success, message } = await saveSchedule(data)
      if (success) {
        toast.success(message)
      } else {
        setError("root", { message })
        toast.error(message)
      }
    })
  }

  function AvailabilityFieldErrorMessage({
    fieldIndex,
    fieldLabel,
  }: {
    fieldIndex: number
    fieldLabel?: "startTime" | "endTime"
  }) {
    let errors
    switch (fieldLabel) {
      case "startTime":
        errors = formState.errors.availabilities?.at?.(fieldIndex)?.startTime
        break
      case "endTime":
        errors = formState.errors.availabilities?.at?.(fieldIndex)?.endTime
        break

      default:
        errors = formState.errors.availabilities?.at?.(fieldIndex)?.root
        break
    }

    return errors && <FieldError errors={[errors]} />
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <FieldSet>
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

          <div className="grid grid-cols-[auto_1fr] gap-y-6 gap-x-4">
            {DAYS_OF_WEEK_IN_ORDER.map((dayOfWeek) => (
              <Fragment key={dayOfWeek}>
                <div className="capitalize text-sm font-semibold">
                  {dayOfWeek.substring(0, 3)}
                </div>

                <div className="flex flex-wrap gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="icon-sm"
                    onClick={() => {
                      addAvailability({
                        dayOfWeek,
                        startTime: "09:00",
                        endTime: "17:00",
                      })
                    }}
                  >
                    <Plus />
                  </Button>

                  {groupedAvailabilityFields[dayOfWeek]?.map(
                    (availabilityField, labelIndex) => (
                      <div
                        className="flex flex-col gap-1"
                        key={availabilityField.index}
                      >
                        <div className="flex gap-2 items-center">
                          <Controller
                            control={control}
                            name={`availabilities.${availabilityField.index}.startTime`}
                            render={({ field, fieldState }) => (
                              <Field data-invalid={fieldState.invalid}>
                                <Input
                                  {...field}
                                  aria-label={`${dayOfWeek} start time ${
                                    labelIndex + 1
                                  }`}
                                />
                              </Field>
                            )}
                          />
                          -
                          <Controller
                            control={control}
                            name={`availabilities.${availabilityField.index}.endTime`}
                            render={({ field, fieldState }) => (
                              <Field data-invalid={fieldState.invalid}>
                                <Input
                                  {...field}
                                  aria-label={`${dayOfWeek} end time ${
                                    labelIndex + 1
                                  }`}
                                />
                              </Field>
                            )}
                          />
                          <Button
                            type="button"
                            variant="destructiveGhost"
                            size="icon-sm"
                            onClick={() => {
                              removeAvailability(availabilityField.index)
                            }}
                          >
                            <X />
                          </Button>
                        </div>

                        <AvailabilityFieldErrorMessage
                          fieldIndex={availabilityField.index}
                        />
                        <AvailabilityFieldErrorMessage
                          fieldIndex={availabilityField.index}
                          fieldLabel="startTime"
                        />
                        <AvailabilityFieldErrorMessage
                          fieldIndex={availabilityField.index}
                          fieldLabel="endTime"
                        />
                      </div>
                    )
                  )}
                </div>
              </Fragment>
            ))}
          </div>

          <Field orientation="horizontal" className="justify-end">
            <Button
              type="submit"
              disabled={isSubmitting}
              className="order-last"
            >
              {isSubmitting && <Spinner />}
              {isSubmitting ? "Saving" : "Save"}
            </Button>
          </Field>
        </FieldGroup>
      </FieldSet>
    </form>
  )
}
