import { createInsertSchema } from "drizzle-zod";
import {
  date,
  index,
  numeric,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";
import { z } from "zod/v4";
import { customersTable } from "./customers";
import { paymentStatusEnum, quoteStatusEnum } from "./enums";
import { productsTable } from "./products";
import { projectsTable } from "./projects";
import { usersTable } from "./users";

export const quotesTable = pgTable(
  "quotes",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    quoteNumber: text("quote_number").notNull().unique(),
    customerId: uuid("customer_id")
      .notNull()
      .references(() => customersTable.id, { onDelete: "restrict" }),
    projectId: uuid("project_id")
      .notNull()
      .references(() => projectsTable.id, { onDelete: "restrict" }),
    createdByUserId: uuid("created_by_user_id")
      .notNull()
      .references(() => usersTable.id, { onDelete: "restrict" }),
    status: quoteStatusEnum("status").notNull().default("draft"),
    paymentStatus: paymentStatusEnum("payment_status")
      .notNull()
      .default("not_applicable"),
    paymentDueOn: date("payment_due_on", { mode: "string" }),
    paidOn: date("paid_on", { mode: "string" }),
    currency: text("currency").notNull().default("BRL"),
    customerNote: text("customer_note"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (table) => [
    index("quotes_customer_created_idx").on(table.customerId, table.createdAt),
    index("quotes_project_idx").on(table.projectId),
    index("quotes_status_idx").on(table.status),
    index("quotes_payment_status_idx").on(table.paymentStatus),
  ],
);

export const quoteItemsTable = pgTable(
  "quote_items",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    quoteId: uuid("quote_id")
      .notNull()
      .references(() => quotesTable.id, { onDelete: "cascade" }),
    productId: uuid("product_id").references(() => productsTable.id, {
      onDelete: "set null",
    }),
    description: text("description").notNull(),
    quantity: numeric("quantity", { precision: 12, scale: 3 }).notNull(),
    material: text("material"),
    thicknessMm: numeric("thickness_mm", { precision: 8, scale: 2 }),
    widthMm: numeric("width_mm", { precision: 10, scale: 2 }),
    heightMm: numeric("height_mm", { precision: 10, scale: 2 }),
    depthMm: numeric("depth_mm", { precision: 10, scale: 2 }),
    finish: text("finish"),
    complexity: text("complexity"),
    unitCost: numeric("unit_cost", { precision: 14, scale: 2 }),
    suggestedUnitPrice: numeric("suggested_unit_price", {
      precision: 14,
      scale: 2,
    }),
    finalUnitPrice: numeric("final_unit_price", {
      precision: 14,
      scale: 2,
    }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (table) => [index("quote_items_quote_idx").on(table.quoteId)],
);

export const insertQuoteSchema = createInsertSchema(quotesTable).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertQuoteItemSchema = createInsertSchema(quoteItemsTable).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertQuote = z.infer<typeof insertQuoteSchema>;
export type Quote = typeof quotesTable.$inferSelect;
export type InsertQuoteItem = z.infer<typeof insertQuoteItemSchema>;
export type QuoteItem = typeof quoteItemsTable.$inferSelect;