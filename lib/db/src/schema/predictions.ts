import { createInsertSchema } from "drizzle-zod";
import {
  index,
  jsonb,
  numeric,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";
import { z } from "zod/v4";
import { mlModelsTable } from "./models";
import { quotesTable } from "./quotes";

export const pricingPredictionsTable = pgTable(
  "pricing_predictions",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    quoteId: uuid("quote_id")
      .notNull()
      .references(() => quotesTable.id, { onDelete: "cascade" }),
    modelId: uuid("model_id")
      .notNull()
      .references(() => mlModelsTable.id, { onDelete: "restrict" }),
    suggestedTotal: numeric("suggested_total", {
      precision: 14,
      scale: 2,
    }).notNull(),
    lowerBound: numeric("lower_bound", { precision: 14, scale: 2 }),
    upperBound: numeric("upper_bound", { precision: 14, scale: 2 }),
    confidenceScore: numeric("confidence_score", {
      precision: 6,
      scale: 5,
    }),
    confidenceMethod: text("confidence_method"),
    relevantFeatures: jsonb("relevant_features"),
    inputSnapshot: jsonb("input_snapshot"),
    generatedAt: timestamp("generated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("pricing_predictions_quote_idx").on(table.quoteId),
    index("pricing_predictions_model_idx").on(table.modelId),
  ],
);

export const insertPricingPredictionSchema = createInsertSchema(
  pricingPredictionsTable,
).omit({
  id: true,
  generatedAt: true,
});

export type InsertPricingPrediction = z.infer<
  typeof insertPricingPredictionSchema
>;
export type PricingPrediction = typeof pricingPredictionsTable.$inferSelect;