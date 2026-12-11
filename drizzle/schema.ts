import { index, int, mysqlEnum, mysqlTable, text, timestamp, varchar, longtext } from "drizzle-orm/mysql-core";

export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export const strategies = mysqlTable("strategies", {
  id: varchar("id", { length: 36 }).primaryKey(),
  userId: int("userId").notNull().references(() => users.id, { onDelete: "cascade" }),
  name: varchar("name", { length: 180 }).notNull(),
  market: varchar("market", { length: 30 }).notNull(),
  symbol: varchar("symbol", { length: 40 }).notNull(),
  timeframe: varchar("timeframe", { length: 10 }).notNull(),
  status: varchar("status", { length: 40 }).notNull().default("Draft"),
  data: longtext("data").notNull(),
  revision: int("revision").notNull().default(1),
  priority: varchar("priority", { length: 20 }).notNull().default("Normal"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
}, (t) => [index("strategies_user_updated_idx").on(t.userId, t.updatedAt), index("strategies_status_idx").on(t.status)]);

export const strategyRules = mysqlTable("strategy_rules", {
  id: varchar("id", { length: 36 }).primaryKey(),
  strategyId: varchar("strategyId", { length: 36 }).notNull().references(() => strategies.id, { onDelete: "cascade" }),
  version: int("version").notNull(),
  rules: longtext("rules").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, (t) => [index("rules_strategy_version_idx").on(t.strategyId, t.version)]);

export const strategyVersions = mysqlTable("strategy_versions", {
  id: varchar("id", { length: 36 }).primaryKey(),
  strategyId: varchar("strategyId", { length: 36 }).notNull().references(() => strategies.id, { onDelete: "cascade" }),
  version: int("version").notNull(),
  snapshot: longtext("snapshot").notNull(),
  createdBy: int("createdBy").notNull().references(() => users.id, { onDelete: "restrict" }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, (t) => [index("versions_strategy_idx").on(t.strategyId)]);

export const strategyReviews = mysqlTable("strategy_reviews", {
  id: varchar("id", { length: 36 }).primaryKey(),
  strategyId: varchar("strategyId", { length: 36 }).notNull().references(() => strategies.id, { onDelete: "cascade" }),
  adminId: int("adminId").notNull().references(() => users.id, { onDelete: "restrict" }),
  decision: varchar("decision", { length: 40 }).notNull(),
  comment: text("comment").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, (t) => [index("reviews_strategy_idx").on(t.strategyId)]);

export const clarificationRequests = mysqlTable("clarification_requests", {
  id: varchar("id", { length: 36 }).primaryKey(),
  strategyId: varchar("strategyId", { length: 36 }).notNull().references(() => strategies.id, { onDelete: "cascade" }),
  adminId: int("adminId").notNull().references(() => users.id, { onDelete: "restrict" }),
  question: text("question").notNull(),
  answer: text("answer"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  answeredAt: timestamp("answeredAt"),
}, (t) => [index("clarifications_strategy_idx").on(t.strategyId)]);

export const adminNotes = mysqlTable("admin_notes", {
  id: varchar("id", { length: 36 }).primaryKey(),
  strategyId: varchar("strategyId", { length: 36 }).notNull().references(() => strategies.id, { onDelete: "cascade" }),
  adminId: int("adminId").notNull().references(() => users.id, { onDelete: "restrict" }),
  note: text("note").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, (t) => [index("notes_strategy_idx").on(t.strategyId)]);

export const deliverables = mysqlTable("deliverables", {
  id: varchar("id", { length: 36 }).primaryKey(),
  strategyId: varchar("strategyId", { length: 36 }).notNull().references(() => strategies.id, { onDelete: "cascade" }),
  uploadedBy: int("uploadedBy").notNull().references(() => users.id, { onDelete: "restrict" }),
  filename: varchar("filename", { length: 255 }).notNull(),
  contentType: varchar("contentType", { length: 120 }).notNull(),
  objectKey: varchar("objectKey", { length: 512 }).notNull(),
  isBacktestReport: int("isBacktestReport").notNull().default(0),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, (t) => [index("deliverables_strategy_idx").on(t.strategyId)]);

export const strategyActivityLogs = mysqlTable("strategy_activity_logs", {
  id: varchar("id", { length: 36 }).primaryKey(),
  strategyId: varchar("strategyId", { length: 36 }).notNull().references(() => strategies.id, { onDelete: "cascade" }),
  actorId: int("actorId").notNull().references(() => users.id, { onDelete: "restrict" }),
  action: varchar("action", { length: 80 }).notNull(),
  details: text("details"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
}, (t) => [index("activity_strategy_idx").on(t.strategyId, t.createdAt)]);

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;
export type Strategy = typeof strategies.$inferSelect;
