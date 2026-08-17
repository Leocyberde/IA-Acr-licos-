import { pgEnum } from "drizzle-orm/pg-core";

export const userRoleEnum = pgEnum("user_role", ["admin", "employee"]);

export const customerStatusEnum = pgEnum("customer_status", [
  "active",
  "inactive",
]);

export const quoteStatusEnum = pgEnum("quote_status", [
  "draft",
  "priced",
  "finalized",
  "accepted",
  "rejected",
  "cancelled",
]);

export const paymentStatusEnum = pgEnum("payment_status", [
  "not_applicable",
  "pending",
  "paid",
  "late",
  "partially_paid",
]);

export const urgencyLevelEnum = pgEnum("urgency_level", [
  "low",
  "normal",
  "high",
  "urgent",
]);

export const decisionTypeEnum = pgEnum("decision_type", [
  "accepted",
  "adjusted",
]);

export const modelKindEnum = pgEnum("model_kind", [
  "pricing",
  "comment_classification",
]);

export const modelStatusEnum = pgEnum("model_status", [
  "candidate",
  "promoted",
  "retired",
  "rejected",
]);