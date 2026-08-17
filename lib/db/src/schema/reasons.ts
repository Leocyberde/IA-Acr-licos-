import { createInsertSchema } from "drizzle-zod";
import {
  boolean,
  index,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import { z } from "zod/v4";
import { pricingDecisionsTable } from "./decisions";

export const priceReasonsTable = pgTable(
  "price_reasons",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    code: text("code").notNull(),
    label: text("label").notNull(),
    description: text("description"),
    isActive: boolean("is_active").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [uniqueIndex("price_reasons_code_idx").on(table.code)],
);

export const decisionReasonLinksTable = pgTable(
  "decision_reason_links",
  {
    decisionId: uuid("decision_id")
      .notNull()
      .references(() => pricingDecisionsTable.id, { onDelete: "cascade" }),
    reasonId: uuid("reason_id")
      .notNull()
      .references(() => priceReasonsTable.id, { onDelete: "restrict" }),
  },
  (table) => [
    uniqueIndex("decision_reason_link_unique_idx").on(
      table.decisionId,
      table.reasonId,
    ),
    index("decision_reason_links_reason_idx").on(table.reasonId),
  ],
);

export const insertPriceReasonSchema = createInsertSchema(priceReasonsTable).omit(
  {
    id: true,
    createdAt: true,
  },
);

export const insertDecisionReasonLinkSchema = createInsertSchema(
  decisionReasonLinksTable,
);

export type InsertPriceReason = z.infer<typeof insertPriceReasonSchema>;
export type PriceReason = typeof priceReasonsTable.$inferSelect;
export type InsertDecisionReasonLink = z.infer<
  typeof insertDecisionReasonLinkSchema
>;