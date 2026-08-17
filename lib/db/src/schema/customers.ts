import { createInsertSchema } from "drizzle-zod";
import {
  date,
  index,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";
import { z } from "zod/v4";
import { customerStatusEnum } from "./enums";

export const customersTable = pgTable(
  "customers",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    legalName: text("legal_name").notNull(),
    tradeName: text("trade_name"),
    taxId: text("tax_id"),
    email: text("email"),
    phone: text("phone"),
    relationshipStartedOn: date("relationship_started_on", {
      mode: "string",
    }),
    status: customerStatusEnum("status").notNull().default("active"),
    commercialNotes: text("commercial_notes"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (table) => [
    index("customers_status_idx").on(table.status),
    index("customers_legal_name_idx").on(table.legalName),
    index("customers_tax_id_idx").on(table.taxId),
  ],
);

export const insertCustomerSchema = createInsertSchema(customersTable).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertCustomer = z.infer<typeof insertCustomerSchema>;
export type Customer = typeof customersTable.$inferSelect;