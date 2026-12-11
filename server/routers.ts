import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { adminProcedure, protectedProcedure, publicProcedure, router } from "./_core/trpc";
import { getDb } from "./db";
import { adminNotes, clarificationRequests, deliverables, strategies, strategyActivityLogs, strategyReviews, strategyRules, strategyVersions, users } from "../drizzle/schema";
import { getPrivateObjectUrl, uploadPrivateObject } from "./privateStorage";
import { and, desc, eq, sql } from "drizzle-orm";
import { TRPCError } from "@trpc/server";
import { getMissingStrategyFields, getRiskValidationWarnings } from "@shared/strategyRules";
import { z } from "zod";

const statusValues = ["Draft", "Submitted", "Under Review", "Needs Clarification", "Approved for Coding", "Coding", "Testing", "Ready for Delivery", "Completed"] as const;
const strategyInput = z.object({
  name: z.string().trim().min(2).max(180), language: z.string().default("العربية"), market: z.enum(["Forex", "Crypto", "Stocks", "Futures", "Other"]),
  symbol: z.string().trim().min(1).max(40), timeframe: z.enum(["M1", "M5", "M15", "M30", "H1", "H4", "D1", "W1"]), description: z.string().max(6000).default(""), writtenRules: z.string().max(8000).default(""),
  buyConditions: z.string().max(5000).default(""), sellConditions: z.string().max(5000).default(""), indicators: z.string().max(3000).default(""), candleConditions: z.string().max(3000).default(""), priceAction: z.string().max(3000).default(""), session: z.string().max(500).default(""), newsFilter: z.string().max(500).default(""), multiplePositions: z.boolean().default(false), confirmation: z.string().max(800).default(""),
  stopLoss: z.string().max(600).default(""), takeProfit: z.string().max(600).default(""), exitOpposite: z.boolean().default(false), breakEven: z.string().max(300).default(""), exitAfterTime: z.string().max(300).default(""), partialClose: z.string().max(500).default(""), closeBeforeSession: z.boolean().default(false),
  riskPerTrade: z.string().max(80).default(""), lotMethod: z.enum(["Fixed lot", "Risk based"]).default("Risk based"), maxPositions: z.string().max(20).default(""), dailyLoss: z.string().max(80).default(""), maxDrawdown: z.string().max(80).default(""), maxConsecutiveLosses: z.string().max(20).default(""), tradingDays: z.array(z.string()).default([]),
});
const strategyId = z.string().uuid();
const missingRequired = (d: z.infer<typeof strategyInput>) => getMissingStrategyFields(d);
const normalize = (raw: string): z.infer<typeof strategyInput> => strategyInput.parse(JSON.parse(raw));
const id = () => crypto.randomUUID();

async function addActivity(db: NonNullable<Awaited<ReturnType<typeof getDb>>>, strategyIdValue: string, actorId: number, action: string, details?: string) {
  await db.insert(strategyActivityLogs).values({ id: id(), strategyId: strategyIdValue, actorId, action, details: details ?? null });
}
async function ownedStrategy(db: NonNullable<Awaited<ReturnType<typeof getDb>>>, strategyIdValue: string, userId: number) {
  const [row] = await db.select().from(strategies).where(and(eq(strategies.id, strategyIdValue), eq(strategies.userId, userId))).limit(1);
  if (!row) throw new TRPCError({ code: "NOT_FOUND", message: "الاستراتيجية غير موجودة أو لا تملك صلاحية الوصول إليها." });
  return row;
}

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),
  strategies: router({
    mine: protectedProcedure.query(async ({ ctx }) => {
      const db = await getDb(); if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "قاعدة البيانات غير متاحة" });
      return db.select().from(strategies).where(eq(strategies.userId, ctx.user.id)).orderBy(desc(strategies.updatedAt)).limit(100);
    }),
    get: protectedProcedure.input(z.object({ id: strategyId })).query(async ({ ctx, input }) => {
      const db = await getDb(); if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
      const [row] = await db.select().from(strategies).where(and(eq(strategies.id, input.id), eq(strategies.userId, ctx.user.id))).limit(1);
      if (!row) throw new TRPCError({ code: "NOT_FOUND" });
      const [activity, reviews, clarifications] = await Promise.all([
        db.select().from(strategyActivityLogs).where(eq(strategyActivityLogs.strategyId, row.id)).orderBy(desc(strategyActivityLogs.createdAt)).limit(50),
        db.select().from(strategyReviews).where(eq(strategyReviews.strategyId, row.id)).orderBy(desc(strategyReviews.createdAt)).limit(30),
        db.select().from(clarificationRequests).where(eq(clarificationRequests.strategyId, row.id)).orderBy(desc(clarificationRequests.createdAt)).limit(30),
      ]);
      return { ...row, data: normalize(row.data), activity, reviews, clarifications };
    }),
    save: protectedProcedure.input(z.object({ id: strategyId.optional(), data: strategyInput, submit: z.boolean().default(false) })).mutation(async ({ ctx, input }) => {
      const db = await getDb(); if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR", message: "قاعدة البيانات غير متاحة" });
      if (input.submit && missingRequired(input.data).length) throw new TRPCError({ code: "BAD_REQUEST", message: "أكمل الحقول المطلوبة قبل الإرسال." });
      if (input.submit && getRiskValidationWarnings(input.data).length) throw new TRPCError({ code: "BAD_REQUEST", message: `تحقق من قيم المخاطر: ${getRiskValidationWarnings(input.data).join(" ")}` });
      const nowStatus = input.submit ? "Submitted" : "Draft";
      if (input.id) {
        const existing = await ownedStrategy(db, input.id, ctx.user.id);
        if (existing.status !== "Draft" && existing.status !== "Needs Clarification") throw new TRPCError({ code: "FORBIDDEN", message: "لا يمكن تعديل مواصفة قيد المراجعة أو المعتمدة. اطلب فتح مراجعة جديدة." });
        await db.update(strategies).set({ name: input.data.name, market: input.data.market, symbol: input.data.symbol, timeframe: input.data.timeframe, data: JSON.stringify(input.data), status: nowStatus, revision: existing.revision + 1 }).where(eq(strategies.id, input.id));
        const [saved] = await db.select().from(strategies).where(eq(strategies.id, input.id)).limit(1);
        await db.insert(strategyVersions).values({ id: id(), strategyId: input.id, version: saved.revision, snapshot: JSON.stringify(input.data), createdBy: ctx.user.id });
        await db.insert(strategyRules).values({ id: id(), strategyId: input.id, version: saved.revision, rules: JSON.stringify(input.data) });
        await addActivity(db, input.id, ctx.user.id, input.submit ? "Submitted" : "Draft updated");
        return saved;
      }
      const newId = id();
      await db.insert(strategies).values({ id: newId, userId: ctx.user.id, name: input.data.name, market: input.data.market, symbol: input.data.symbol, timeframe: input.data.timeframe, status: nowStatus, data: JSON.stringify(input.data), revision: 1 });
      await db.insert(strategyVersions).values({ id: id(), strategyId: newId, version: 1, snapshot: JSON.stringify(input.data), createdBy: ctx.user.id });
      await db.insert(strategyRules).values({ id: id(), strategyId: newId, version: 1, rules: JSON.stringify(input.data) });
      await addActivity(db, newId, ctx.user.id, input.submit ? "Submitted" : "Draft created");
      const [saved] = await db.select().from(strategies).where(eq(strategies.id, newId)).limit(1);
      return saved;
    }),
    removeDraft: protectedProcedure.input(z.object({ id: strategyId })).mutation(async ({ ctx, input }) => {
      const db = await getDb(); if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
      const row = await ownedStrategy(db, input.id, ctx.user.id); if (row.status !== "Draft") throw new TRPCError({ code: "FORBIDDEN", message: "يمكن حذف المسودات فقط." });
      await db.delete(strategies).where(eq(strategies.id, input.id)); return { success: true };
    }),
    deliverables: protectedProcedure.input(z.object({ id: strategyId })).query(async ({ ctx, input }) => { const db = await getDb(); if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" }); await ownedStrategy(db, input.id, ctx.user.id); return db.select({ id: deliverables.id, filename: deliverables.filename, contentType: deliverables.contentType, isBacktestReport: deliverables.isBacktestReport, createdAt: deliverables.createdAt }).from(deliverables).where(eq(deliverables.strategyId, input.id)).orderBy(desc(deliverables.createdAt)).limit(50); }),
    download: protectedProcedure.input(z.object({ deliverableId: strategyId })).mutation(async ({ ctx, input }) => { const db = await getDb(); if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" }); const [file] = await db.select().from(deliverables).where(eq(deliverables.id, input.deliverableId)).limit(1); if (!file) throw new TRPCError({ code: "NOT_FOUND" }); await ownedStrategy(db, file.strategyId, ctx.user.id); const url = await getPrivateObjectUrl(file.objectKey); return { url }; }),
    respond: protectedProcedure.input(z.object({ id: strategyId, answer: z.string().trim().min(2).max(3000) })).mutation(async ({ ctx, input }) => {
      const db = await getDb(); if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" }); await ownedStrategy(db, input.id, ctx.user.id);
      const [req] = await db.select().from(clarificationRequests).where(and(eq(clarificationRequests.strategyId, input.id), sql`${clarificationRequests.answer} IS NULL`)).orderBy(desc(clarificationRequests.createdAt)).limit(1);
      if (!req) throw new TRPCError({ code: "NOT_FOUND", message: "لا يوجد طلب توضيح مفتوح." });
      await db.update(clarificationRequests).set({ answer: input.answer, answeredAt: new Date() }).where(eq(clarificationRequests.id, req.id));
      await db.update(strategies).set({ status: "Submitted" }).where(eq(strategies.id, input.id)); await addActivity(db, input.id, ctx.user.id, "Clarification answered"); return { success: true };
    }),
  }),
  admin: router({
    upload: adminProcedure.input(z.object({ id: strategyId, filename: z.string().trim().min(1).max(255), contentType: z.enum(["text/x-mql", "application/octet-stream", "application/pdf", "text/html", "text/plain", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"]), base64: z.string().min(4).max(7_000_000), isBacktestReport: z.boolean().default(false) })).mutation(async ({ ctx, input }) => {
      const db = await getDb(); if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" }); const [strategy] = await db.select().from(strategies).where(eq(strategies.id, input.id)).limit(1); if (!strategy) throw new TRPCError({ code: "NOT_FOUND" });
      const ext = input.filename.toLowerCase().split(".").pop(); const allowed: Record<string,string> = { mq5:"text/x-mql", ex5:"application/octet-stream", pdf:"application/pdf", html:"text/html", txt:"text/plain", docx:"application/vnd.openxmlformats-officedocument.wordprocessingml.document" };
      if (!ext || allowed[ext] !== input.contentType) throw new TRPCError({ code: "BAD_REQUEST", message: "نوع الملف لا يطابق امتداده أو غير مسموح." });
      const bytes = Buffer.from(input.base64, "base64"); if (!bytes.length || bytes.length > 5 * 1024 * 1024) throw new TRPCError({ code: "PAYLOAD_TOO_LARGE", message: "الحد الأقصى لحجم الملف 5 ميغابايت." });
      if (input.isBacktestReport && !["pdf", "html"].includes(ext)) throw new TRPCError({ code: "BAD_REQUEST", message: "تقرير الاختبار يجب أن يكون PDF أو HTML." });
      const safeExt = ext; const objectKey = `private/${input.id}/${id()}.${safeExt}`;
      try { await uploadPrivateObject(objectKey, bytes, input.contentType); } catch (error) { throw new TRPCError({ code: "BAD_GATEWAY", message: error instanceof Error ? error.message : "تعذر رفع الملف." }); }
      const fileId = id(); await db.insert(deliverables).values({ id: fileId, strategyId: input.id, uploadedBy: ctx.user.id, filename: input.filename, contentType: input.contentType, objectKey, isBacktestReport: input.isBacktestReport ? 1 : 0 });
      await addActivity(db, input.id, ctx.user.id, input.isBacktestReport ? "Actual backtest report uploaded" : "Deliverable uploaded", input.filename);
      return { id: fileId, filename: input.filename };
    }),
    summary: adminProcedure.query(async () => {
      const db = await getDb(); if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
      const [all, queue, coding, testing, completed, totalUsers] = await Promise.all([
        db.select({ n: sql<number>`count(*)` }).from(strategies),
        db.select({ n: sql<number>`count(*)` }).from(strategies).where(sql`${strategies.status} IN ('Submitted','Under Review','Needs Clarification')`),
        db.select({ n: sql<number>`count(*)` }).from(strategies).where(eq(strategies.status, "Coding")),
        db.select({ n: sql<number>`count(*)` }).from(strategies).where(eq(strategies.status, "Testing")),
        db.select({ n: sql<number>`count(*)` }).from(strategies).where(eq(strategies.status, "Completed")),
        db.select({ n: sql<number>`count(*)` }).from(users),
      ]); return { total: Number(all[0]?.n ?? 0), queue: Number(queue[0]?.n ?? 0), coding: Number(coding[0]?.n ?? 0), testing: Number(testing[0]?.n ?? 0), completed: Number(completed[0]?.n ?? 0), users: Number(totalUsers[0]?.n ?? 0) };
    }),
    queue: adminProcedure.query(async () => { const db = await getDb(); if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" }); return db.select({ strategy: strategies, userName: users.name, email: users.email }).from(strategies).leftJoin(users, eq(strategies.userId, users.id)).orderBy(desc(strategies.updatedAt)).limit(100); }),
    get: adminProcedure.input(z.object({ id: strategyId })).query(async ({ input }) => { const db = await getDb(); if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" }); const [row] = await db.select({ strategy: strategies, userName: users.name, email: users.email }).from(strategies).leftJoin(users, eq(strategies.userId, users.id)).where(eq(strategies.id, input.id)).limit(1); if (!row) throw new TRPCError({ code: "NOT_FOUND" }); const [notes, activity] = await Promise.all([db.select().from(adminNotes).where(eq(adminNotes.strategyId, input.id)).orderBy(desc(adminNotes.createdAt)).limit(50), db.select().from(strategyActivityLogs).where(eq(strategyActivityLogs.strategyId, input.id)).orderBy(desc(strategyActivityLogs.createdAt)).limit(50)]); return { ...row, data: normalize(row.strategy.data), notes, activity }; }),
    changeStatus: adminProcedure.input(z.object({ id: strategyId, status: z.enum(statusValues) })).mutation(async ({ ctx, input }) => { const db = await getDb(); if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" }); const [row] = await db.select().from(strategies).where(eq(strategies.id, input.id)).limit(1); if (!row) throw new TRPCError({ code: "NOT_FOUND" }); if (input.status === "Approved for Coding" && missingRequired(normalize(row.data)).length) throw new TRPCError({ code: "BAD_REQUEST", message: "لا يمكن اعتماد مواصفات ناقصة." }); await db.update(strategies).set({ status: input.status }).where(eq(strategies.id, input.id)); await db.insert(strategyReviews).values({ id: id(), strategyId: input.id, adminId: ctx.user.id, decision: input.status, comment: `الحالة: ${input.status}` }); await addActivity(db, input.id, ctx.user.id, "Status changed", input.status); return { success: true }; }),
    note: adminProcedure.input(z.object({ id: strategyId, note: z.string().trim().min(2).max(3000) })).mutation(async ({ ctx, input }) => { const db = await getDb(); if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" }); await db.insert(adminNotes).values({ id: id(), strategyId: input.id, adminId: ctx.user.id, note: input.note }); await addActivity(db, input.id, ctx.user.id, "Admin note added"); return { success: true }; }),
    clarify: adminProcedure.input(z.object({ id: strategyId, question: z.string().trim().min(2).max(3000) })).mutation(async ({ ctx, input }) => { const db = await getDb(); if (!db) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" }); await db.insert(clarificationRequests).values({ id: id(), strategyId: input.id, adminId: ctx.user.id, question: input.question }); await db.update(strategies).set({ status: "Needs Clarification" }).where(eq(strategies.id, input.id)); await addActivity(db, input.id, ctx.user.id, "Clarification requested"); return { success: true }; }),
  }),
});

export type AppRouter = typeof appRouter;
