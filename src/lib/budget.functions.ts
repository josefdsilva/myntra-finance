import { createServerFn } from "@tanstack/react-start";
import { differenceInCalendarMonths } from "date-fns";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { snapshotJustClosedCycle } from "@/lib/cycle-metrics.functions";
import { impliedAnnualRate } from "@/lib/amortization";
import { CADENCES, monthlyEquivalent } from "@/lib/cadence";
import { z } from "zod";

const expenseInput = z.object({
  household_id: z.string().uuid(),
  amount: z.number().positive().max(1_000_000),
  category: z.string().min(1).max(50),
  merchant: z.string().max(120).optional().nullable(),
  occurred_at: z
    .string()
    .optional()
    .transform((v) => {
      if (!v) return undefined;
      const d = new Date(v);
      return isNaN(d.getTime()) ? undefined : d.toISOString();
    }),
  note: z.string().max(500).optional().nullable(),
  source: z.enum(["manual", "ai_memo", "ai_voice", "ai_photo", "statement", "share"]).default("manual"),
  source_meta: z.record(z.unknown()).optional(),
  kind: z.enum(["expense", "income"]).default("expense"),
  is_salary: z.boolean().optional().default(false),
  labels: z.array(z.string().min(1).max(40)).max(20).optional().default([]),
  intent: z.enum(["essential", "important", "nice_to_have", "treat"]).optional().nullable(),
});


function normalizeLabels(labels: string[] | undefined | null): string[] {
  if (!labels?.length) return [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const raw of labels) {
    const s = String(raw ?? "").trim().toLowerCase();
    if (!s) continue;
    if (seen.has(s)) continue;
    seen.add(s);
    out.push(s);
    if (out.length >= 20) break;
  }
  return out;
}

export const addExpense = createServerFn({ method: "POST" })

  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => expenseInput.parse(input))
  .handler(async ({ context, data }) => {
    const { data: row, error } = await context.supabase
      .from("expenses")
      .insert({
        household_id: data.household_id,
        added_by_user_id: context.userId,
        amount: data.amount,
        category: data.category,
        merchant: data.merchant ?? null,
        occurred_at: data.occurred_at ?? new Date().toISOString(),
        note: data.note ?? null,
        source: data.source as never,
        source_meta: (data.source_meta ?? {}) as never,
        kind: data.kind,
        is_salary: data.kind === "income" ? !!data.is_salary : false,
        labels: normalizeLabels(data.labels),
        intent: data.kind === "income" ? null : (data.intent ?? null),
      })
      .select()
      .single();
    if (error) throw error;

    // Receiving the anchor income rolls an event/payday space into a new cycle —
    // so the previous cycle is now closed. Snapshot it for the history/trends.
    // Best-effort: a failure here must never block recording the salary.
    const isAnchor = data.kind === "income" && !!data.is_salary;
    if (isAnchor) {
      try {
        const { data: hh } = await context.supabase
          .from("households")
          .select("*")
          .eq("id", data.household_id)
          .maybeSingle();
        const isEventMode = ((hh as { cycle_mode?: string } | null)?.cycle_mode ?? "event") !== "time";
        if (hh && isEventMode) {
          await snapshotJustClosedCycle(context.supabase, data.household_id, hh, "close");
        }
      } catch (e) {
        console.error("cycle snapshot on rollover failed", e);
      }
    }
    return row;
  });


export const addExpensesBulk = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) =>
    z.object({ items: z.array(expenseInput).min(1).max(500) }).parse(input),
  )
  .handler(async ({ context, data }) => {
    const rows = data.items.map((d) => ({
      household_id: d.household_id,
      added_by_user_id: context.userId,
      amount: d.amount,
      category: d.category,
      merchant: d.merchant ?? null,
      occurred_at: d.occurred_at ?? new Date().toISOString(),
      note: d.note ?? null,
      source: d.source as never,
      source_meta: (d.source_meta ?? {}) as never,
      kind: d.kind,
      is_salary: d.kind === "income" ? !!d.is_salary : false,
      labels: normalizeLabels(d.labels),
      intent: d.kind === "income" ? null : (d.intent ?? null),
    }));
    const { data: inserted, error } = await context.supabase.from("expenses").insert(rows).select();
    if (error) throw error;
    return inserted;
  });

export const deleteExpense = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({ id: z.string().uuid() }).parse(input))
  .handler(async ({ context, data }) => {
    const { error } = await context.supabase.from("expenses").delete().eq("id", data.id);
    if (error) throw error;
    return { ok: true };
  });

// Set (or clear) an expense's need-level tag. null clears it back to the
// category default. RLS scopes the update to the caller's households.
export const setExpenseIntent = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) =>
    z
      .object({
        id: z.string().uuid(),
        intent: z.enum(["essential", "important", "nice_to_have", "treat"]).nullable(),
      })
      .parse(input),
  )
  .handler(async ({ context, data }) => {
    const { data: row, error } = await context.supabase
      .from("expenses")
      .update({ intent: data.intent })
      .eq("id", data.id)
      .select()
      .single();
    if (error) throw error;
    return row;
  });

// Move a recorded expense to another category. The name is normalised the same
// way household categories are stored (trimmed, lowercased). RLS scopes the
// update to the caller's households.
export const setExpenseCategory = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) =>
    z
      .object({
        id: z.string().uuid(),
        category: z.string().trim().toLowerCase().min(1).max(60),
      })
      .parse(input),
  )
  .handler(async ({ context, data }) => {
    const { data: row, error } = await context.supabase
      .from("expenses")
      .update({ category: data.category })
      .eq("id", data.id)
      .select()
      .single();
    if (error) throw error;
    return row;
  });

// Set an expense's labels (free-text tags). Normalised (lowercased, deduped,
// capped at 20). RLS scopes the update to the caller's households.
export const setExpenseLabels = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) =>
    z
      .object({
        id: z.string().uuid(),
        labels: z.array(z.string().min(1).max(40)).max(20),
      })
      .parse(input),
  )
  .handler(async ({ context, data }) => {
    const { data: row, error } = await context.supabase
      .from("expenses")
      .update({ labels: normalizeLabels(data.labels) })
      .eq("id", data.id)
      .select()
      .single();
    if (error) throw error;
    return row;
  });

// Mark a specific recurring income as received for the current cycle. Records a
// money-in receipt linked back to that income (income_id) so a cycle can show
// which expected inflows have arrived. Only the cycle-anchor income's receipt
// is flagged is_salary — i.e. only it rolls an event-mode cycle; other incomes
// (a partner's pay, rent) are recorded as money-in without starting a new cycle.
export const markIncomeReceived = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) =>
    z
      .object({
        household_id: z.string().uuid(),
        income_id: z.string().uuid(),
        amount: z.number().positive().max(10_000_000).optional(),
        occurred_at: z.string().datetime().optional(),
      })
      .parse(input),
  )
  .handler(async ({ context, data }) => {
    const [{ data: income, error: incErr }, { data: hh }] = await Promise.all([
      context.supabase
        .from("incomes")
        .select("id, label, native_amount, monthly_amount, type")
        .eq("id", data.income_id)
        .eq("household_id", data.household_id)
        .maybeSingle(),
      context.supabase
        .from("households")
        .select("cycle_anchor_income_id, kind, cycle, cycle_mode, cycle_anchor_date")
        .eq("id", data.household_id)
        .maybeSingle(),
    ]);
    if (incErr) throw incErr;
    if (!income) throw new Error("Income not found for this household.");

    const amount = data.amount ?? Number(income.native_amount ?? income.monthly_amount);
    if (!amount || amount <= 0) {
      throw new Error("This income has no amount set.");
    }

    // The anchor income rolls the cycle. Priority: an explicit anchor, else the
    // income tagged 'salary', else — so an event-mode cycle still rolls even
    // when nothing is tagged — the household's largest recurring income.
    const anchorId = hh?.cycle_anchor_income_id ?? null;
    let isAnchor: boolean;
    if (anchorId) {
      isAnchor = anchorId === income.id;
    } else if ((income.type ?? "") === "salary") {
      isAnchor = true;
    } else {
      const { data: allIncomes } = await context.supabase
        .from("incomes")
        .select("id, monthly_amount, type")
        .eq("household_id", data.household_id);
      const hasSalary = (allIncomes ?? []).some((i) => (i.type ?? "") === "salary");
      if (hasSalary) {
        // A salary is tagged elsewhere; this non-salary income doesn't roll.
        isAnchor = false;
      } else {
        const primaryId = (allIncomes ?? [])
          .slice()
          .sort((a, b) => Number(b.monthly_amount || 0) - Number(a.monthly_amount || 0))[0]?.id;
        isAnchor = primaryId ? primaryId === income.id : true;
      }
    }

    const { data: row, error } = await context.supabase
      .from("expenses")
      .insert({
        household_id: data.household_id,
        added_by_user_id: context.userId,
        amount,
        category: "income",
        merchant: income.label,
        occurred_at: data.occurred_at ?? new Date().toISOString(),
        note: null,
        source: "manual",
        source_meta: {} as never,
        kind: "income",
        is_salary: isAnchor,
        income_id: income.id,
      })
      .select()
      .single();
    if (error) throw error;
    return row;
  });

// Mark a recurring fixed cost as settled this cycle (payables checklist). This
// is a pure tracking overlay — it does NOT change the baseline or "actual out",
// which keep treating fixed costs as assumptions, so nothing is double-counted.
export const markFixedExpensePaid = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) =>
    z
      .object({
        household_id: z.string().uuid(),
        fixed_expense_id: z.string().uuid(),
        amount: z.number().positive().max(10_000_000).optional(),
        occurred_at: z.string().datetime().optional(),
      })
      .parse(input),
  )
  .handler(async ({ context, data }) => {
    const { data: fx, error: fxErr } = await context.supabase
      .from("fixed_expenses")
      .select("id, native_amount, monthly_amount")
      .eq("id", data.fixed_expense_id)
      .eq("household_id", data.household_id)
      .maybeSingle();
    if (fxErr) throw fxErr;
    if (!fx) throw new Error("Fixed cost not found for this household.");

    const amount = data.amount ?? (Number(fx.native_amount ?? fx.monthly_amount) || 0);
    const { data: row, error } = await context.supabase
      .from("fixed_expense_settlements")
      .insert({
        household_id: data.household_id,
        fixed_expense_id: data.fixed_expense_id,
        amount,
        occurred_at: data.occurred_at ?? new Date().toISOString(),
        created_by: context.userId,
      })
      .select()
      .single();
    if (error) throw error;
    return row;
  });

// Undo a fixed-cost settlement (removes it from the payables checklist).
export const unmarkFixedExpensePaid = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) =>
    z.object({ settlement_id: z.string().uuid() }).parse(input),
  )
  .handler(async ({ context, data }) => {
    const { error } = await context.supabase
      .from("fixed_expense_settlements")
      .delete()
      .eq("id", data.settlement_id);
    if (error) throw error;
    return { ok: true };
  });

// ---- Incomes ----
export const upsertIncome = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) =>
    z
      .object({
        id: z.string().uuid().optional(),
        household_id: z.string().uuid(),
        label: z.string().min(1).max(80),
        // Either monthly_amount (legacy callers) or native_amount + cadence.
        monthly_amount: z.number().min(0).optional(),
        native_amount: z.number().min(0).optional(),
        cadence: z.enum(CADENCES).optional(),
        type: z
          .enum([
            "salary",
            "rent",
            "pension",
            "benefits",
            "services",
            "sales",
            "subscriptions",
            "interest",
            "grants",
            "other",
          ])
          .optional(),
        owner_user_id: z.string().uuid().nullable().optional(),
      })
      .refine((d) => d.monthly_amount != null || d.native_amount != null, {
        message: "amount required",
      })
      .parse(input),
  )
  .handler(async ({ context, data }) => {
    const { id, native_amount, cadence, monthly_amount, ...rest } = data;
    const cad = cadence ?? "monthly";
    // native_amount is the figure at the chosen cadence; monthly_amount is the
    // canonical monthly-equivalent all budget math reads. Legacy callers send
    // only monthly_amount (implicitly monthly), so native falls back to it.
    const native = native_amount ?? monthly_amount ?? 0;
    const payload = {
      ...rest,
      cadence: cad,
      native_amount: native,
      monthly_amount: monthlyEquivalent(native, cad),
    };
    if (id) {
      const { data: row, error } = await context.supabase
        .from("incomes")
        .update(payload)
        .eq("id", id)
        .select()
        .single();
      if (error) throw error;
      return row;
    }
    const { data: row, error } = await context.supabase
      .from("incomes")
      .insert(payload)
      .select()
      .single();
    if (error) throw error;
    return row;
  });

export const deleteIncome = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({ id: z.string().uuid() }).parse(input))
  .handler(async ({ context, data }) => {
    const { error } = await context.supabase.from("incomes").delete().eq("id", data.id);
    if (error) throw error;
    return { ok: true };
  });

// ---- Fixed expenses ----
export const upsertFixedExpense = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) =>
    z
      .object({
        id: z.string().uuid().optional(),
        household_id: z.string().uuid(),
        label: z.string().min(1).max(80),
        category: z.string().max(50).optional().nullable(),
        monthly_amount: z.number().min(0).optional(),
        native_amount: z.number().min(0).optional(),
        cadence: z.enum(CADENCES).optional(),
        intent: z.enum(["essential", "important", "nice_to_have", "treat"]).optional().nullable(),
        is_estimated: z.boolean().optional(),
      })
      .refine((d) => d.monthly_amount != null || d.native_amount != null, {
        message: "amount required",
      })
      .parse(input),
  )
  .handler(async ({ context, data }) => {
    const { id, native_amount, cadence, monthly_amount, ...rest } = data;
    const cad = cadence ?? "monthly";
    const native = native_amount ?? monthly_amount ?? 0;
    const payload = {
      ...rest,
      cadence: cad,
      native_amount: native,
      monthly_amount: monthlyEquivalent(native, cad),
    };
    if (id) {
      const { data: row, error } = await context.supabase
        .from("fixed_expenses")
        .update(payload)
        .eq("id", id)
        .select()
        .single();
      if (error) throw error;
      return row;
    }
    const { data: row, error } = await context.supabase
      .from("fixed_expenses")
      .insert(payload)
      .select()
      .single();
    if (error) throw error;
    return row;
  });

export const deleteFixedExpense = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({ id: z.string().uuid() }).parse(input))
  .handler(async ({ context, data }) => {
    const { error } = await context.supabase.from("fixed_expenses").delete().eq("id", data.id);
    if (error) throw error;
    return { ok: true };
  });

// ---- Variable estimates ----
export const upsertVariableEstimate = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) =>
    z
      .object({
        id: z.string().uuid().optional(),
        household_id: z.string().uuid(),
        label: z.string().min(1).max(80),
        category: z.string().max(50).optional().nullable(),
        monthly_amount: z.number().min(0),
        is_estimated: z.boolean().optional(),
      })
      .parse(input),
  )
  .handler(async ({ context, data }) => {
    const { id, ...payload } = data;
    if (id) {
      const { data: row, error } = await context.supabase
        .from("variable_estimates")
        .update(payload)
        .eq("id", id)
        .select()
        .single();
      if (error) throw error;
      return row;
    }
    const { data: row, error } = await context.supabase
      .from("variable_estimates")
      .insert(payload)
      .select()
      .single();
    if (error) throw error;
    return row;
  });

export const deleteVariableEstimate = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({ id: z.string().uuid() }).parse(input))
  .handler(async ({ context, data }) => {
    const { error } = await context.supabase.from("variable_estimates").delete().eq("id", data.id);
    if (error) throw error;
    return { ok: true };
  });

/**
 * Set the estimate for a whole category to a figure the user chose (their actual
 * spend this cycle). Replaces every estimate row for that category with a single
 * one, so the category's estimate becomes exactly the adopted amount. This is the
 * "learn from reality" action behind the estimate-vs-actual view.
 */
export const adoptCategoryEstimate = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) =>
    z
      .object({
        household_id: z.string().uuid(),
        category: z.string().min(1).max(50),
        label: z.string().min(1).max(80),
        monthly_amount: z.number().min(0).max(10_000_000),
      })
      .parse(input),
  )
  .handler(async ({ context, data }) => {
    const sb = context.supabase;
    await sb
      .from("variable_estimates")
      .delete()
      .eq("household_id", data.household_id)
      .eq("category", data.category);
    const { error } = await sb.from("variable_estimates").insert({
      household_id: data.household_id,
      label: data.label,
      category: data.category,
      monthly_amount: data.monthly_amount,
    });
    if (error) throw error;
    return { ok: true };
  });

// ---- Buckets ----
export const upsertBucket = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) =>
    z
      .object({
        id: z.string().uuid().optional(),
        household_id: z.string().uuid(),
        name: z.string().min(1).max(60),
        target_type: z.enum(["pct_surplus", "fixed_monthly", "fixed_yearly", "goal_by_date"]),
        target_value: z.number().min(0),
        target_deadline: z.string().date().nullable().optional(),
        color: z.string().max(20).optional().nullable(),
        sort_order: z.number().int().optional(),
        initial_balance: z.number().min(0).optional(),
        initial_funds_date: z.string().date().nullable().optional(),
        kind: z.enum(["savings", "emergency", "investment"]).optional(),
        // The dream, not the percentage: a face (emoji) and the household's own
        // reason for saving, shown wherever the project appears.
        emoji: z.string().max(8).nullable().optional(),
        why: z.string().max(140).nullable().optional(),
      })
      .parse(input),
  )
  .handler(async ({ context, data }) => {
    const { id, ...payload } = data;
    if (id) {
      const { data: row, error } = await context.supabase
        .from("buckets")
        .update(payload)
        .eq("id", id)
        .select()
        .single();
      if (error) throw error;
      return row;
    }
    const { data: row, error } = await context.supabase
      .from("buckets")
      .insert(payload)
      .select()
      .single();
    if (error) throw error;
    return row;
  });

export const deleteBucket = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({ id: z.string().uuid() }).parse(input))
  .handler(async ({ context, data }) => {
    const { error } = await context.supabase.from("buckets").delete().eq("id", data.id);
    if (error) throw error;
    return { ok: true };
  });

// ---- Debts ----
export const upsertDebt = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) =>
    z
      .object({
        id: z.string().uuid().optional(),
        household_id: z.string().uuid(),
        label: z.string().min(1).max(80),
        kind: z
          .enum([
            // Household loan kinds
            "mortgage",
            "personal",
            "auto",
            "credit_card",
            "student",
            "other",
            // Business financing kinds
            "business_loan",
            "credit_line",
            "equipment_finance",
            "leasing",
            "vehicle",
            "factoring",
            "property",
          ])
          .default("other"),
        monthly_amount: z.number().min(0),
        taeg_pct: z.number().min(0).max(100).nullable().optional(),
        // Balance owed today (optional override). When a start date + original
        // amount are given without this, the balance is derived from the schedule.
        principal_remaining: z.number().min(0).nullable().optional(),
        // Original amount borrowed — the progress-bar denominator.
        starting_principal: z.number().min(0).nullable().optional(),
        // The date the loan started, so past progress can be reconstructed.
        opened_at: z.string().date().nullable().optional(),
        maturity_date: z.string().date().nullable().optional(),
        note: z.string().max(500).nullable().optional(),
        sort_order: z.number().int().optional(),
      })
      .parse(input),
  )
  .handler(async ({ context, data }) => {
    const { id, ...payload } = data;
    const today = new Date();
    const todayStr = today.toISOString().slice(0, 10);

    // --- Decide the schedule anchor -----------------------------------------
    // "Historical" path: the user gave the original amount and the start date but
    // no explicit balance-today. Anchor to the start date with the original
    // principal, so the projection reconstructs today's balance and progress.
    // Otherwise anchor to today: a known balance-today (or the simple path where
    // that balance is all we have) starts the schedule from now.
    const origPrincipal = payload.starting_principal ?? null;
    const balanceToday = payload.principal_remaining ?? null;
    const openedAt = payload.opened_at ?? null;
    const historical = origPrincipal != null && openedAt != null && balanceToday == null;

    const anchorDateStr = historical ? openedAt! : todayStr;
    const anchorPrincipal = historical ? origPrincipal : (balanceToday ?? origPrincipal);
    const startingPrincipal = origPrincipal ?? balanceToday;
    const openedAtStore = openedAt ?? todayStr;

    // Deduce the annual effective rate from the anchor principal + monthly +
    // (anchor → maturity). Null when the inputs can't amortize.
    let deduced_rate_pct: number | null = null;
    if (payload.maturity_date && anchorPrincipal && payload.monthly_amount > 0) {
      const term = differenceInCalendarMonths(new Date(payload.maturity_date), new Date(anchorDateStr));
      if (term > 0) deduced_rate_pct = impliedAnnualRate(anchorPrincipal, payload.monthly_amount, term);
    }

    if (id) {
      // Edits re-anchor to today against the (possibly updated) balance.
      const editDeduced =
        payload.maturity_date && balanceToday && payload.monthly_amount > 0
          ? impliedAnnualRate(
              balanceToday,
              payload.monthly_amount,
              differenceInCalendarMonths(new Date(payload.maturity_date), today),
            )
          : null;
      const { data: row, error } = await context.supabase
        .from("debts")
        .update({ ...payload, deduced_rate_pct: editDeduced, last_recompute_at: todayStr })
        .eq("id", id)
        .select()
        .single();
      if (error) throw error;
      return row;
    }
    const { data: row, error } = await context.supabase
      .from("debts")
      .insert({
        // Explicit anchor fields below intentionally override the raw payload.
        ...payload,
        deduced_rate_pct,
        principal_remaining: anchorPrincipal,
        starting_principal: startingPrincipal,
        opened_at: openedAtStore,
        last_recompute_at: anchorDateStr,
      })
      .select()
      .single();
    if (error) throw error;
    return row;
  });

export const deleteDebt = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({ id: z.string().uuid() }).parse(input))
  .handler(async ({ context, data }) => {
    const { error } = await context.supabase.from("debts").delete().eq("id", data.id);
    if (error) throw error;
    return { ok: true };
  });
