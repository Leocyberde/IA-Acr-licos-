import { createInsertSchema } from "drizzle-zod";
import { sql } from "drizzle-orm";
import {
  check,
  index,
  numeric,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";
import { z } from "zod/v4";
import { decisionTypeEnum } from "./enums";
import { pricingPredictionsTable } from "./predictions";
import { quotesTable } from "./quotes";
import { usersTable } from "./users";

export const pricingDecisionsTable = pgTable(
  "pricing_decisions",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    quoteId: uuid("quote_id")
      .notNull()
      .unique()
      .references(() => quotesTable.id, { onDelete: "restrict" }),
    predictionId: uuid("prediction_id").references(
      () => pricingPredictionsTable.id,
      { onDelete: "set null" },
    ),
    decidedByUserId: uuid("decided_by_user_id")
      .notNull()
      .references(() => usersTable.id, { onDelete: "restrict" }),
    decisionType: decisionTypeEnum("decision_type").notNull(),
    suggestedTotal: numeric("suggested_total", {
      precision: 14,
      scale: 2,
    }).notNull(),
    finalTotal: numeric("final_total", {
      precision: 14,
      scale: 2,
    }).notNull(),
    differenceTotal: numeric("difference_total", {
      precision: 14,
      scale: 2,
    }).notNull(),
    ownerComment: text("owner_comment"),
    decidedAt: timestamp("decided_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("pricing_decisions_user_idx").on(table.decidedByUserId),
    index("pricing_decisions_date_idx").on(table.decidedAt),
    check(
      "pricing_decisions_non_negative_prices_check",
      sql`suggested_total >= 0 AND final_total >= 0`,
    ),
  ],
);

export const insertPricingDecisionSchema = createInsertSchema(
  pricingDecisionsTable,
).omit({
  id: true,
  decidedAt: true,
});

export type InsertPricingDecision = z.infer<
  typeof insertPricingDecisionSchema
>;
export type PricingDecision = typeof pricingDecisionsTable.$inferSelect;