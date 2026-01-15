import { timestamp, uuid } from "drizzle-orm/pg-core"

export const id = uuid("id").primaryKey().defaultRandom()
export const createdAt = timestamp("createdAt", { withTimezone: true })
  .defaultNow()
  .notNull()
export const updatedAt = timestamp("updatedAt", { withTimezone: true })
  .defaultNow()
  .$onUpdate(() => new Date())
  .notNull()
