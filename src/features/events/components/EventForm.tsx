"use client"

import { TransitionStartFunction, useTransition } from "react"
import Link from "next/link"
import { Controller, useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"

import { EventTable } from "@/drizzle/schema"
import { EventFormSchema, eventFormSchema } from "../actions/schema"
import { createEvent, deleteEvent, updateEvent } from "../actions/action"

import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { Spinner } from "@/components/ui/spinner"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldSet,
} from "@/components/ui/field"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"

export function EventForm({
  event,
}: {
  event?: Pick<
    typeof EventTable.$inferSelect,
    "id" | "name" | "description" | "isActive" | "durationInMinutes"
  >
}) {
  const [isSubmitting, startSubmitTransition] = useTransition()
  const [isDeleting, startDeleteTransition] = useTransition()

  const defaultValues = event
    ? {
        ...event,
        description: event.description ?? undefined,
      }
    : {
        name: "",
        description: "",
        isActive: true,
        durationInMinutes: 30,
      }

  const { handleSubmit, control, setError, formState } = useForm({
    resolver: zodResolver(eventFormSchema),
    defaultValues,
  })

  function onSubmit(data: unknown) {
    startSubmitTransition(async () => {
      const action = event ? updateEvent(event.id, data) : createEvent(data)
      const message = await action
      setError("root", { message })
    })
  }

  function handleDelete() {
    if (event) {
      startDeleteTransition(async () => {
        const message = await deleteEvent(event.id)
        setError("root", { message })
      })
    }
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
            name="name"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor={field.name}>Event Name</FieldLabel>
                <Input
                  {...field}
                  id={field.name}
                  aria-invalid={fieldState.invalid}
                  disabled={isSubmitting || isDeleting}
                  autoComplete="off"
                  autoFocus
                />
                {fieldState.error ? (
                  <FieldError errors={[fieldState.error]} />
                ) : (
                  <FieldDescription>
                    The name users will see when booking
                  </FieldDescription>
                )}
              </Field>
            )}
          />

          <Controller
            control={control}
            name="durationInMinutes"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor={field.name}>Duration</FieldLabel>
                <Input
                  {...field}
                  type="number"
                  value={field.value as string}
                  onChange={(e) => field.onChange(Number(e.target.value))}
                  id={field.name}
                  aria-invalid={fieldState.invalid}
                  disabled={isSubmitting || isDeleting}
                />

                {fieldState.error ? (
                  <FieldError errors={[fieldState.error]} />
                ) : (
                  <FieldDescription>In minutes</FieldDescription>
                )}
              </Field>
            )}
          />

          <Controller
            control={control}
            name="description"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor={field.name}>Description</FieldLabel>
                <Textarea
                  {...field}
                  id={field.name}
                  aria-invalid={fieldState.invalid}
                  disabled={isSubmitting || isDeleting}
                  className="resize-none h-32"
                />
                {fieldState.error ? (
                  <FieldError errors={[fieldState.error]} />
                ) : (
                  <FieldDescription>
                    Optional description of the event
                  </FieldDescription>
                )}
              </Field>
            )}
          />

          <Controller
            control={control}
            name="isActive"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <div className="flex items-center space-x-2">
                  <Switch
                    id={field.name}
                    checked={field.value}
                    onCheckedChange={field.onChange}
                    disabled={isSubmitting || isDeleting}
                  />
                  <Label htmlFor={field.name}>Active</Label>
                </div>
                {fieldState.error ? (
                  <FieldError errors={[fieldState.error]} />
                ) : (
                  <FieldDescription>
                    Inactive events will not be visible for users to book
                  </FieldDescription>
                )}
              </Field>
            )}
          />

          <Field orientation="horizontal" className="justify-end">
            <Button
              type="submit"
              disabled={isSubmitting || isDeleting}
              className="order-last"
            >
              {isSubmitting && <Spinner />}
              {event
                ? isSubmitting
                  ? "Saving"
                  : "Save"
                : isSubmitting
                ? "Creating"
                : "Create"}
            </Button>

            <Button
              variant="outline"
              type="button"
              disabled={isSubmitting || isDeleting}
              asChild
            >
              <Link href="/events">Cancel</Link>
            </Button>

            {event && (
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button
                    variant="destructiveGhost"
                    className="order-first"
                    disabled={isSubmitting || isDeleting}
                  >
                    {isDeleting ? "Deleting" : "Delete"}
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                    <AlertDialogDescription>
                      This action cannot be undone. This will permanently delete
                      your event.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction
                      variant="destructive"
                      onClick={handleDelete}
                      disabled={isSubmitting || isDeleting}
                    >
                      {isDeleting && <Spinner />}
                      {isDeleting ? "Deleting" : "Delete"}
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            )}
          </Field>
        </FieldGroup>
      </FieldSet>
    </form>
  )
}
