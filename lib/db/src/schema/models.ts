import { createInsertSchema } from "drizzle-zod";
import {
  index,
  jsonb,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import { z } from "zod/v4";
import { modelKindEnum, modelStatusEnum } from "./enums";
import { usersTable } from "./users";

export const mlModelsTable = pgTable(
  "ml_models",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    kind: modelKindEnum("kind").notNull(),
    version: text("version").notNull(),
    status: modelStatusEnum("status").notNull().default("candidate"),
    artifactPath: text("artifact_path"),
    featureDefinition: jsonb("feature_definition"),
    metrics: jsonb("metrics"),
    trainedAt: timestamp("trained_at", { withTimezone: true }),
    promotedAt: timestamp("promoted_at", { withTimezone: true }),
    createdByUserId: uuid("created_by_user_id").references(() => usersTable.id, {
      onDelete: "set null",
    }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    uniqueIndex("ml_models_kind_version_idx").on(table.kind, table.version),
    index("ml_models_kind_status_idx").on(table.kind, table.status),
  ],
);

export const insertMlModelSchema = createInsertSchema(mlModelsTable).omit({
  id: true,
  createdAt: true,
});

export type InsertMlModel = z.infer<typeof insertMlModelSchema>;
export type MlModel = typeof mlModelsTable.$inferSelect;