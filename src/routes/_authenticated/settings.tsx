import { pageMeta } from "@/lib/route-meta";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useState } from "react";

import { supabase } from "@/integrations/supabase/client";
import {
  getOrCreateHousehold,
  updateHousehold,
  inviteMember,
  listMyHouseholds,
} from "@/lib/household.functions";
import { useActiveHouseholdId } from "@/lib/active-household";
import { invalidateHouseholdData } from "@/lib/household-queries";
import { pageShellClass } from "@/components/page-shell";
import {
  upsertIncome,
  deleteIncome,
  upsertFixedExpense,
  deleteFixedExpense,
  upsertVariableEstimate,
  deleteVariableEstimate,
  upsertBucket,
  deleteBucket,
  upsertDebt,
  deleteDebt,
} from "@/lib/budget.functions";
import { getHouseholdCreditUsage } from "@/lib/credits.functions";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { money, setCurrentCurrency } from "@/lib/format";
import {
  CADENCES,
  type Cadence,
  CYCLES,
  type Cycle,
  cycleForSpace,
  perCycleFromMonthly,
} from "@/lib/cadence";
import { impliedAnnualRate, scheduleSummary, monthlyRateFromTaeg } from "@/lib/amortization";
import { differenceInCalendarMonths } from "date-fns";
import { toast } from "sonner";
import { Plus, Trash2, Mail, Copy, Check, Pencil, X, Zap, AlertTriangle, Sparkles, Users } from "lucide-react";
import { TOUR_OPEN_EVENT } from "@/components/app-tour";
import { NotificationSettings } from "@/components/notification-settings";
import { DangerZone } from "@/components/danger-zone";
import { StatementImportButton } from "@/components/statement-import-flow";
import { parseAmount } from "@/lib/statement-import";
import { LanguageSettings } from "@/components/language-settings";
import { ValuesPicker } from "@/components/values-picker";
import { PeopleEditor } from "@/components/people-editor";
import { parseValues, type HouseholdValue } from "@/lib/values";
import { CategoryManager } from "@/components/category-manager";
import { CategorySelect } from "@/components/category-select";
import { useCategoryNames } from "@/hooks/use-categories";
import { EmojiPicker } from "@/components/emoji-picker";

import { useT, type MessageKey } from "@/lib/i18n";
import { AGE_BANDS } from "@/lib/benchmarks";
import { debtKindOptions, debtKindLabel, type DebtKind } from "@/lib/debt-kinds";
import {
  defaultIntentForCategory,
  resolveIntent,
  INTENT_LEVELS,
  intentLabelKey,
  type IntentLevel,
} from "@/lib/intent";

export const Route = createFileRoute("/_authenticated/settings")({
  head: () =>
    pageMeta({
      path: "/settings",
      title: "Settings · bynku",
      description:
        "Configure your pay cycle, categories, language, notifications and privacy controls.",
      noindex: true,
    }),
  component: SettingsPage,
});

function SettingsPage() {
  const qc = useQueryClient();
  const t = useT();
  const activeHouseholdId = useActiveHouseholdId();
  const fetchHh = useServerFn(getOrCreateHousehold);
  const {
    data: hh,
    isLoading: hhLoading,
    error: hhError,
    refetch: refetchHh,
  } = useQuery({
    queryKey: ["household", activeHouseholdId],
    queryFn: () => fetchHh({ data: activeHouseholdId ? { household_id: activeHouseholdId } : {} }),
    retry: 1,
  });
  const householdId = hh?.household?.id;

  return (
    <div className={pageShellClass("4xl")}>
      <header>
        <h1 className="text-3xl font-display">{t("settings.title")}</h1>
        <p className="text-sm text-muted-foreground">{t("settings.subtitle")}</p>
      </header>

      <LanguageSettings />

      <Card>
        <CardContent className="flex flex-wrap items-center justify-between gap-3 pt-6">
          <div>
            <p className="font-medium">{t("tour.settingsTitle")}</p>
            <p className="text-sm text-muted-foreground">{t("tour.settingsBody")}</p>
          </div>
          <Button
            variant="outline"
            onClick={() => window.dispatchEvent(new CustomEvent(TOUR_OPEN_EVENT))}
          >
            <Sparkles className="size-4" /> {t("tour.settingsCta")}
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="flex flex-wrap items-center justify-between gap-3 pt-6">
          <div>
            <p className="font-medium">{t("nav.privacy")}</p>
            <p className="text-sm text-muted-foreground">{t("settings.privacyBody")}</p>
          </div>
          <Button variant="outline" asChild>
            <Link to="/privacy">{t("settings.privacyCta")}</Link>
          </Button>
        </CardContent>
      </Card>

      {hhLoading && !hh && (
        <div className="space-y-3">
          <div className="h-32 rounded-lg bg-muted animate-pulse" />
          <div className="h-32 rounded-lg bg-muted animate-pulse" />
        </div>
      )}

      {hhError && !hh && (
        <div className="rounded-lg border border-destructive/40 bg-destructive/5 p-4 text-sm">
          <p className="font-medium text-destructive">{t("settings.loadError")}</p>
          <p className="text-muted-foreground mt-1">{(hhError as Error).message}</p>
          <button
            type="button"
            onClick={() => refetchHh()}
            className="mt-3 inline-flex items-center rounded-md border px-3 py-1.5 text-xs hover:bg-muted"
          >
            {t("common.retry")}
          </button>
        </div>
      )}

      {householdId && (
        <>
          <SpacesSection />
          <HouseholdSection
            household={hh!.household!}
            onChange={() => qc.invalidateQueries({ queryKey: ["household"] })}
          />
          <ValuesSection household={hh!.household!} />
          <CategoryManager householdId={householdId} />
          <MembersSection householdId={householdId} />
          <NotificationSettings householdId={householdId} />
          <CreditUsageSection household={hh!.household!} />
          <DangerZone
            householdId={householdId}
            householdName={hh!.household!.name ?? t("hh.defaultName")}
            role={hh!.role ?? "member"}
          />
        </>
      )}
    </div>
  );
}

/**
 * Spaces overview: show the households the user belongs to and link to the
 * full management screen. Kept inside Settings so space-level actions live in
 * one place.
 */
function SpacesSection() {
  const t = useT();
  const activeId = useActiveHouseholdId();
  const list = useServerFn(listMyHouseholds);
  const { data: households = [], isLoading } = useQuery({
    queryKey: ["my-households"],
    queryFn: () => list(),
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Users className="size-5 text-primary" />
          {t("shell.yourSpaces")}
        </CardTitle>
        <CardDescription>{t("households.description")}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {isLoading && <div className="h-16 rounded-lg bg-muted animate-pulse" />}
        {!isLoading && households.length === 0 && (
          <p className="text-sm text-muted-foreground">{t("households.noHouseholds")}</p>
        )}
        {!isLoading && households.length > 0 && (
          <ul className="divide-y">
            {households.map((h) => (
              <li key={h.household.id} className="flex items-center justify-between py-2">
                <span className="truncate">{h.household.name || t("households.untitled")}</span>
                {h.household.id === activeId && (
                  <span className="inline-flex items-center gap-1 text-[11px] uppercase tracking-wide text-primary">
                    <Check className="size-3" /> {t("households.active")}
                  </span>
                )}
              </li>
            ))}
          </ul>
        )}
        <Button variant="outline" asChild className="w-full">
          <Link to="/households">{t("shell.manageSpaces")}</Link>
        </Button>
      </CardContent>
    </Card>
  );
}

/**
 * Values and people, editable after setup. Values are saved explicitly (the
 * picker is a ranking, so an accidental tap should not rewrite the journey);
 * people save as you add or remove them.
 */
function ValuesSection({ household }: { household: { id: string; life_values?: unknown } }) {
  const t = useT();
  const qc = useQueryClient();
  const updateHh = useServerFn(updateHousehold);
  const [values, setValues] = useState<HouseholdValue[]>(() => parseValues(household.life_values));
  const [busy, setBusy] = useState(false);

  async function save() {
    setBusy(true);
    try {
      await updateHh({
        data: {
          household_id: household.id,
          life_values: values.map((v) => ({ key: v.key, text: v.text ?? null })),
        },
      });
      toast.success(t("values.saved"));
      await qc.invalidateQueries();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : t("hh.failedToast"));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t("values.title")}</CardTitle>
        <CardDescription>{t("values.subtitle")}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div>
          <ValuesPicker value={values} onChange={setValues} compact />
          <Button className="mt-3" onClick={save} disabled={busy}>
            {t("common.save")}
          </Button>
        </div>
        <div className="border-t pt-4">
          <p className="font-medium">{t("people.title")}</p>
          <p className="mb-3 text-sm text-muted-foreground">{t("people.subtitle")}</p>
          <PeopleEditor householdId={household.id} compact />
        </div>
      </CardContent>
    </Card>
  );
}

function operationLabels(t: ReturnType<typeof useT>): Record<string, string> {
  return {
    ai_coach_overview: t("credits.opCoachOverview"),
    ai_coach_chat: t("credits.opCoachChat"),
    ai_parse_memo: t("credits.opParseMemo"),
    ai_parse_voice: t("credits.opParseVoice"),
    ai_parse_photo: t("credits.opParsePhoto"),
    ai_parse_statement: t("credits.opParseStatement"),
  };
}

const DEFAULT_CAP = 7.5;

function rowsOrEmpty<T>(rows: T[] | null | undefined): T[] {
  return Array.isArray(rows) ? rows : [];
}

function CreditUsageSection({ household }: { household: { id: string } }) {
  const t = useT();
  const opLabels = operationLabels(t);
  const fetchUsage = useServerFn(getHouseholdCreditUsage);
  const { data } = useQuery({
    queryKey: ["credit-usage", household.id],
    queryFn: () => fetchUsage({ data: { householdId: household.id } }),
    refetchInterval: 60_000,
  });

  const total = data?.total ?? 0;
  const capValue = data?.cap ?? DEFAULT_CAP;
  const pct = Math.min(100, (total / capValue) * 100);
  const remaining = Math.max(0, capValue - total);
  const overCap = total > capValue;

  const periodLabel = data?.periodStart
    ? new Date(data.periodStart).toLocaleDateString("en-GB", { month: "long", year: "numeric" })
    : "";

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Zap className="size-5 text-primary" />
          {t("credits.title")}{" "}
          {periodLabel && (
            <span className="text-sm font-normal text-muted-foreground">· {periodLabel}</span>
          )}
        </CardTitle>
        <CardDescription>{t("credits.description")}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        <div>
          <div className="flex items-baseline justify-between mb-2">
            <div>
              <span className="text-3xl font-display tabular-nums" data-lovable-blur-currency>
                {total.toFixed(3)}
              </span>
              <span className="text-sm text-muted-foreground ml-2">
                / {capValue.toFixed(2)} credits
              </span>
            </div>
            <div
              className={`text-sm tabular-nums ${overCap ? "text-destructive font-medium" : "text-muted-foreground"}`}
            >
              {overCap
                ? t("credits.overBy", { value: (total - capValue).toFixed(3) })
                : t("credits.remaining", { value: remaining.toFixed(3) })}
            </div>
          </div>
          <Progress value={pct} className={overCap ? "[&>*]:bg-destructive" : ""} />
        </div>

        <p className="text-xs text-muted-foreground">
          {t("credits.capNote", { cap: capValue })}{" "}
          <span className="italic">{t("credits.topupHint")}</span>
        </p>

        {data?.breakdown && data.breakdown.length > 0 ? (
          <div>
            <div className="text-sm font-medium mb-2">{t("credits.byFeature")}</div>
            <div className="space-y-1.5">
              {data.breakdown.map((b) => (
                <div
                  key={b.operation}
                  className="flex items-center justify-between text-sm rounded-md px-3 py-2 bg-muted/40"
                >
                  <div>
                    <div>{opLabels[b.operation] ?? b.operation}</div>
                    <div className="text-xs text-muted-foreground">
                      {b.count} call{b.count === 1 ? "" : "s"}
                    </div>
                  </div>
                  <div className="tabular-nums font-medium">{b.credits.toFixed(3)}</div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">{t("credits.noActivity")}</p>
        )}

        {data?.recent && data.recent.length > 0 && (
          <details className="text-sm">
            <summary className="cursor-pointer text-muted-foreground hover:text-foreground">
              {t("credits.recent", { count: data.recent.length })}
            </summary>
            <div className="mt-2 space-y-1">
              {data.recent.map((r, i) => (
                <div key={i} className="flex justify-between text-xs py-1 border-b last:border-b-0">
                  <span className="text-muted-foreground">
                    {new Date(r.created_at).toLocaleString("en-GB", {
                      day: "2-digit",
                      month: "2-digit",
                      year: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                    {" · "}
                    {opLabels[r.operation] ?? r.operation}
                  </span>
                  <span className="tabular-nums">
                    {r.credits.toFixed(4)}
                    {r.input_tokens || r.output_tokens ? (
                      <span className="text-muted-foreground ml-2">
                        ({r.input_tokens ?? 0}→{r.output_tokens ?? 0} tok)
                      </span>
                    ) : null}
                  </span>
                </div>
              ))}
            </div>
          </details>
        )}

        <p className="text-xs text-muted-foreground">{t("credits.pricingNote")}</p>
      </CardContent>
    </Card>
  );
}

function HouseholdSection({
  household,
  onChange,
}: {
  household: {
    id: string;
    name: string;
    baseline_budget: number | string;
    margin_pct: number | string;
    country?: string | null;
    adults?: number | null;
    children?: number | null;
    age_band?: string | null;
    currency?: string | null;
    kind?: string | null;
    cycle?: string | null;
    cycle_mode?: string | null;
    cycle_anchor_income_id?: string | null;
    cycle_anchor_date?: string | null;
  };
  onChange: () => void;
}) {
  const t = useT();
  const update = useServerFn(updateHousehold);
  const qc = useQueryClient();
  const [name, setName] = useState(household.name);
  const [margin, setMargin] = useState(Number(household.margin_pct));
  const [country, setCountry] = useState((household.country ?? "PT").toUpperCase());
  const [adults, setAdults] = useState(Number(household.adults ?? 2));
  const [children, setChildren] = useState(Number(household.children ?? 0));
  const [ageBand, setAgeBand] = useState<string>(household.age_band ?? "");
  const [currency, setCurrency] = useState<"EUR" | "USD" | "GBP">(
    (String(household.currency ?? "EUR").toUpperCase() as "EUR" | "USD" | "GBP") ?? "EUR",
  );
  const [cycle, setCycle] = useState<Cycle>(cycleForSpace(household));
  const [cycleMode, setCycleMode] = useState<"event" | "time">(
    household.cycle_mode === "time" ? "time" : "event",
  );
  const [anchorIncomeId, setAnchorIncomeId] = useState<string>(
    household.cycle_anchor_income_id ?? "",
  );
  const [anchorDate, setAnchorDate] = useState<string>(household.cycle_anchor_date ?? "");
  const cadenceMaps = useCadenceMaps();

  // Incomes for the event-mode anchor picker (the salary whose receipt rolls
  // the cycle). Empty selection = use the primary salary automatically.
  const { data: incomeRows } = useQuery({
    queryKey: ["incomes-anchor", household.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("incomes")
        .select("id,label")
        .eq("household_id", household.id)
        .order("created_at", { ascending: true });
      if (error) throw error;
      return rowsOrEmpty(data);
    },
  });

  const { data: fixedRows } = useQuery({
    queryKey: ["fixed-total", household.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("fixed_expenses")
        .select("monthly_amount")
        .eq("household_id", household.id);
      if (error) throw error;
      return rowsOrEmpty(data);
    },
  });
  const { data: debtRows } = useQuery({
    queryKey: ["debts-total", household.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("debts")
        .select("monthly_amount")
        .eq("household_id", household.id);
      if (error) throw error;
      return rowsOrEmpty(data);
    },
  });
  const { data: varRows } = useQuery({
    queryKey: ["variable-estimates-total", household.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("variable_estimates")
        .select("monthly_amount")
        .eq("household_id", household.id);
      if (error) throw error;
      return rowsOrEmpty(data);
    },
  });

  const fixedTotal = rowsOrEmpty(fixedRows).reduce((s, r) => s + Number(r.monthly_amount), 0);
  const debtTotal = rowsOrEmpty(debtRows).reduce((s, r) => s + Number(r.monthly_amount), 0);
  const varTotal = rowsOrEmpty(varRows).reduce((s, r) => s + Number(r.monthly_amount), 0);
  const safetyReserve = ((fixedTotal + debtTotal + varTotal) * margin) / 100;
  const baseline = fixedTotal + debtTotal + varTotal + safetyReserve; // shown as a live preview below

  // Persist only the safety-margin slider. The database recomputes
  // baseline_budget from fixed + debt + variable + margin via triggers, so the
  // client no longer writes the baseline itself (keeping both risked drift).
  useEffect(() => {
    if (margin === Number(household.margin_pct)) return;
    update({ data: { household_id: household.id, margin_pct: margin } })
      .then(() => {
        onChange();
        invalidateHouseholdData(qc);
        qc.invalidateQueries({ queryKey: ["allocations"] });
      })
      .catch(() => {});
    // Only the margin is persisted here; the DB trigger derives baseline from it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [margin]);

  async function saveName() {
    try {
      await update({ data: { household_id: household.id, name } });
      toast.success(t("hh.savedToast"));
      onChange();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : t("hh.failedToast"));
    }
  }

  async function saveCurrency(next: "EUR" | "USD" | "GBP") {
    setCurrency(next);
    setCurrentCurrency(next); // update money() formatting immediately
    try {
      await update({ data: { household_id: household.id, currency: next } });
      onChange();
      qc.invalidateQueries({ queryKey: ["household", household.id] });
      qc.invalidateQueries({ queryKey: ["household"] });
      toast.success(t("hh.savedToast"));
    } catch (e) {
      toast.error(e instanceof Error ? e.message : t("hh.failedToast"));
    }
  }

  async function saveCycle(next: Cycle) {
    setCycle(next);
    try {
      await update({ data: { household_id: household.id, cycle: next } });
      onChange();
      qc.invalidateQueries({ queryKey: ["household", household.id] });
      qc.invalidateQueries({ queryKey: ["household"] });
      toast.success(t("hh.savedToast"));
    } catch (e) {
      toast.error(e instanceof Error ? e.message : t("hh.failedToast"));
    }
  }

  async function saveCycleField(patch: {
    cycle_mode?: "event" | "time";
    cycle_anchor_income_id?: string | null;
    cycle_anchor_date?: string | null;
  }) {
    try {
      await update({ data: { household_id: household.id, ...patch } });
      onChange();
      qc.invalidateQueries({ queryKey: ["household", household.id] });
      qc.invalidateQueries({ queryKey: ["household"] });
      invalidateHouseholdData(qc);
      toast.success(t("hh.savedToast"));
    } catch (e) {
      toast.error(e instanceof Error ? e.message : t("hh.failedToast"));
    }
  }

  async function saveProfile() {
    try {
      await update({
        data: {
          household_id: household.id,
          country: country.toUpperCase().slice(0, 2),
          adults: Math.max(1, Math.round(adults)),
          children: Math.max(0, Math.round(children)),
          age_band: (ageBand || null) as
            | "under35"
            | "35_44"
            | "45_54"
            | "55_64"
            | "65_74"
            | "75plus"
            | null,
        },
      });
      toast.success(t("hh.savedToast"));
      onChange();
      qc.invalidateQueries({ queryKey: ["household-demographics", household.id] });
      qc.invalidateQueries({ queryKey: ["coach"] });
    } catch (e) {
      toast.error(e instanceof Error ? e.message : t("hh.failedToast"));
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t("hh.title")}</CardTitle>
        <CardDescription>{t("hh.description")}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <Label>{t("hh.name")}</Label>
            <div className="flex gap-2">
              <Input value={name} onChange={(e) => setName(e.target.value)} />
              <Button onClick={saveName} variant="outline">
                {t("common.save")}
              </Button>
            </div>
          </div>
          <div>
            <Label>{t("hh.safetyMargin", { value: margin })}</Label>
            <Slider
              value={[margin]}
              min={0}
              max={30}
              step={1}
              onValueChange={(v) => setMargin(v[0])}
              className="mt-3"
            />
          </div>
          <div>
            <Label>{t("hh.currency")}</Label>
            <Select
              value={currency}
              onValueChange={(v) => saveCurrency(v as "EUR" | "USD" | "GBP")}
            >
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="EUR">€ EUR</SelectItem>
                <SelectItem value="USD">$ USD</SelectItem>
                <SelectItem value="GBP">£ GBP</SelectItem>
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground mt-1">{t("hh.currencyHint")}</p>
          </div>
          <div>
            <Label>{t("hh.cycle")}</Label>
            <Select value={cycle} onValueChange={(v) => saveCycle(v as Cycle)}>
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {CYCLES.map((c) => (
                  <SelectItem key={c} value={c}>
                    {cadenceMaps.label[c]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground mt-1">{t("hh.cycleHint")}</p>
          </div>
        </div>

        <div className="rounded-lg border p-4 space-y-3">
          <div>
            <div className="font-medium text-sm">{t("hh.cycleModeTitle")}</div>
            <div className="text-xs text-muted-foreground">{t("hh.cycleModeHint")}</div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <Label>{t("hh.cycleModeLabel")}</Label>
              <Select
                value={cycleMode}
                onValueChange={(v) => {
                  const mode = v as "event" | "time";
                  setCycleMode(mode);
                  saveCycleField({ cycle_mode: mode });
                }}
              >
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="event">{t("hh.cycleModeEvent")}</SelectItem>
                  <SelectItem value="time">{t("hh.cycleModeTime")}</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {cycleMode === "event" ? (
              <div>
                <Label>{t("hh.anchorIncome")}</Label>
                <Select
                  value={anchorIncomeId || "auto"}
                  onValueChange={(v) => {
                    const id = v === "auto" ? "" : v;
                    setAnchorIncomeId(id);
                    saveCycleField({ cycle_anchor_income_id: id || null });
                  }}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="auto">{t("hh.anchorIncomeAuto")}</SelectItem>
                    {rowsOrEmpty(incomeRows).map((r) => (
                      <SelectItem key={r.id} value={r.id}>
                        {r.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="text-xs text-muted-foreground mt-1">{t("hh.anchorIncomeHint")}</p>
              </div>
            ) : (
              <div>
                <Label>{t("hh.fiscalStart")}</Label>
                <Input
                  type="date"
                  value={anchorDate}
                  onChange={(e) => setAnchorDate(e.target.value)}
                  onBlur={() => saveCycleField({ cycle_anchor_date: anchorDate || null })}
                />
                <p className="text-xs text-muted-foreground mt-1">{t("hh.fiscalStartHint")}</p>
              </div>
            )}
          </div>
        </div>

        <div className="rounded-lg border p-4 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <div className="font-medium text-sm">{t("hh.profile")}</div>
              <div className="text-xs text-muted-foreground">{t("hh.profileHint")}</div>
            </div>
            <Button onClick={saveProfile} variant="outline" size="sm">
              {t("common.save")}
            </Button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div>
              <Label>{t("hh.country")}</Label>
              <Input
                value={country}
                maxLength={2}
                onChange={(e) => setCountry(e.target.value.toUpperCase())}
                placeholder="PT"
              />
            </div>
            <div>
              <Label>{t("hh.adults")}</Label>
              <Input
                type="number"
                min={1}
                value={adults}
                onChange={(e) => setAdults(Number(e.target.value))}
              />
            </div>
            <div>
              <Label>{t("hh.children")}</Label>
              <Input
                type="number"
                min={0}
                value={children}
                onChange={(e) => setChildren(Number(e.target.value))}
              />
            </div>
            <div>
              <Label>{t("hh.ageBand")}</Label>
              <select
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                value={ageBand}
                onChange={(e) => setAgeBand(e.target.value)}
              >
                <option value="">{t("hh.ageBandNone")}</option>
                {AGE_BANDS.map((b) => (
                  <option key={b} value={b}>
                    {t(`hh.ageBand.${b}` as MessageKey)}
                  </option>
                ))}
              </select>
              <p className="text-xs text-muted-foreground mt-1">{t("hh.ageBandHint")}</p>
            </div>
          </div>
        </div>
        <div className="rounded-lg border bg-muted/30 p-4 space-y-2">
          <div className="flex justify-between text-sm">
            <span>{t("hh.fixedMonthly")}</span>
            <span className="tabular-nums">{money(fixedTotal)}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span>Debt payments</span>
            <span className="tabular-nums">{money(debtTotal)}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span>{t("hh.variableEst")}</span>
            <span className="tabular-nums">{money(varTotal)}</span>
          </div>
          <div className="flex justify-between text-sm text-muted-foreground">
            <span>{t("hh.marginRow", { value: margin })}</span>
            <span className="tabular-nums">{money(safetyReserve)}</span>
          </div>
          <div className="border-t pt-2 flex justify-between font-medium">
            <span>{t("hh.baseline")}</span>
            <span className="tabular-nums text-lg">{money(baseline)}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export function VariableEstimatesSection({ householdId }: { householdId: string }) {
  const t = useT();
  const qc = useQueryClient();
  const upsert = useServerFn(upsertVariableEstimate);
  const del = useServerFn(deleteVariableEstimate);
  const { data: rows, refetch } = useQuery({
    queryKey: ["variable-estimates", householdId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("variable_estimates")
        .select("*")
        .eq("household_id", householdId)
        .order("created_at");
      if (error) throw error;
      return data;
    },
  });
  const [label, setLabel] = useState("");
  const [amount, setAmount] = useState("");
  const { names: catNames } = useCategoryNames(householdId);
  const categoryOptions = catNames.length ? catNames : ["groceries", "other"];
  const [category, setCategory] = useState("groceries");
  const [editingAmountId, setEditingAmountId] = useState<string | null>(null);
  const [amountDraft, setAmountDraft] = useState("");
  const [savingAmountId, setSavingAmountId] = useState<string | null>(null);

  useEffect(() => {
    if (categoryOptions.length && !categoryOptions.includes(category)) {
      setCategory(categoryOptions[0]);
    }
  }, [categoryOptions, category]);

  async function add() {
    if (!label || !amount) return;
    await upsert({
      data: { household_id: householdId, label, category, monthly_amount: parseFloat(amount) || 0 },
    });
    setLabel("");
    setAmount("");
    refetch();
    qc.invalidateQueries({ queryKey: ["variable-estimates-total", householdId] });
    qc.invalidateQueries({ queryKey: ["household"] });
    invalidateHouseholdData(qc);
  }
  async function remove(id: string) {
    await del({ data: { id } });
    refetch();
    qc.invalidateQueries({ queryKey: ["variable-estimates-total", householdId] });
    qc.invalidateQueries({ queryKey: ["household"] });
    invalidateHouseholdData(qc);
  }
  // The category decides how an estimate is read: "kids" money is family money,
  // and it is the yardstick for "are we above our own plan?", so it is editable
  // right here instead of only at creation time.
  async function setRowCategory(
    r: { id: string; label: string; monthly_amount: number | string },
    next: string,
  ) {
    await upsert({
      data: {
        id: r.id,
        household_id: householdId,
        label: r.label,
        category: next,
        monthly_amount: Number(r.monthly_amount) || 0,
      },
    });
    refetch();
    invalidateHouseholdData(qc);
  }

  const parsedAmountDraft = parseAmount(amountDraft);
  const amountDraftValid = parsedAmountDraft != null && parsedAmountDraft >= 0;

  function beginAmountEdit(r: { id: string; monthly_amount: number | string }) {
    setEditingAmountId(r.id);
    setAmountDraft((Number(r.monthly_amount) || 0).toFixed(2));
  }

  async function saveRowAmount(r: {
    id: string;
    label: string;
    category: string | null;
    monthly_amount: number | string;
  }) {
    if (!amountDraftValid || parsedAmountDraft == null || savingAmountId) return;
    setSavingAmountId(r.id);
    try {
      await upsert({
        data: {
          id: r.id,
          household_id: householdId,
          label: r.label,
          category: r.category ?? null,
          monthly_amount: parsedAmountDraft,
        },
      });
      setEditingAmountId(null);
      await refetch();
      qc.invalidateQueries({ queryKey: ["variable-estimates-total", householdId] });
      qc.invalidateQueries({ queryKey: ["household"] });
      invalidateHouseholdData(qc);
    } finally {
      setSavingAmountId(null);
    }
  }

  const total = (rows ?? []).reduce((s, r) => s + Number(r.monthly_amount), 0);

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-row items-start justify-between gap-3">
          <div>
            <CardTitle>{t("var.title")}</CardTitle>
            <CardDescription>
              {t("var.description")} {t("common.total")}:{" "}
              <span className="font-medium text-foreground">{money(total)}</span>
            </CardDescription>
          </div>
          <StatementImportButton householdId={householdId} />
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <ul className="divide-y">
          {(rows ?? []).map((r) => (
            <li key={r.id} className="flex items-center justify-between gap-2 py-2">
              <div className="min-w-0">
                <p className="truncate">{r.label}</p>
                <div className="mt-0.5">
                  <CategorySelect
                    householdId={householdId}
                    value={r.category ?? categoryOptions[0]}
                    onChange={(v) => setRowCategory(r, v)}
                    fallback={categoryOptions}
                    triggerClassName="h-6 w-auto gap-1 border-none bg-muted/60 px-2 text-[11px] text-muted-foreground"
                    ariaLabel={t("categoryMgr.title")}
                  />
                </div>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                {editingAmountId === r.id ? (
                  <div className="flex items-center gap-1">
                    <Input
                      autoFocus
                      inputMode="decimal"
                      aria-label={`${t("common.edit")}: ${r.label}`}
                      aria-invalid={!amountDraftValid}
                      className="h-8 w-24 px-2 text-right tabular-nums"
                      value={amountDraft}
                      onChange={(e) => setAmountDraft(e.target.value)}
                      onFocus={(e) => e.target.select()}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          void saveRowAmount(r);
                        } else if (e.key === "Escape") {
                          setEditingAmountId(null);
                        }
                      }}
                    />
                    <Button
                      aria-label={t("common.save")}
                      variant="ghost"
                      size="icon"
                      className="size-8"
                      disabled={!amountDraftValid || savingAmountId === r.id}
                      onClick={() => void saveRowAmount(r)}
                    >
                      <Check className="size-4" />
                    </Button>
                    <Button
                      aria-label={t("common.cancel")}
                      variant="ghost"
                      size="icon"
                      className="size-8"
                      disabled={savingAmountId === r.id}
                      onClick={() => setEditingAmountId(null)}
                    >
                      <X className="size-4" />
                    </Button>
                  </div>
                ) : (
                  <Button
                    variant="ghost"
                    aria-label={`${t("common.edit")}: ${r.label}`}
                    title={t("common.edit")}
                    className="group h-auto gap-1 px-1.5 py-1"
                    onClick={() => beginAmountEdit(r)}
                  >
                    <span className="tabular-nums font-medium">{money(r.monthly_amount)}</span>
                    <Pencil className="size-3.5 text-muted-foreground opacity-60 transition-opacity group-hover:opacity-100" />
                  </Button>
                )}
                {editingAmountId !== r.id && (
                  <Button
                    aria-label={t("common.delete")}
                    variant="ghost"
                    size="icon"
                    onClick={() => remove(r.id)}
                  >
                    <Trash2 className="size-4" />
                  </Button>
                )}
              </div>
            </li>
          ))}
        </ul>

        <div className="grid grid-cols-1 md:grid-cols-[2fr_1fr_1fr_auto] gap-2">
          <Input
            placeholder={t("var.placeholder")}
            value={label}
            onChange={(e) => setLabel(e.target.value)}
          />
          <CategorySelect
            householdId={householdId}
            value={category}
            onChange={setCategory}
            fallback={categoryOptions}
          />

          <Input
            inputMode="decimal"
            placeholder="0.00"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />
          <Button onClick={add}>
            <Plus /> {t("common.add")}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

function useCadenceMaps() {
  const t = useT();
  const label: Record<Cadence, string> = {
    weekly: t("cadence.weekly"),
    fortnightly: t("cadence.fortnightly"),
    monthly: t("cadence.monthly"),
    quarterly: t("cadence.quarterly"),
    yearly: t("cadence.yearly"),
  };
  const short: Record<Cadence, string> = {
    weekly: t("cadence.short.weekly"),
    fortnightly: t("cadence.short.fortnightly"),
    monthly: t("cadence.short.monthly"),
    quarterly: t("cadence.short.quarterly"),
    yearly: t("cadence.short.yearly"),
  };
  return { label, short };
}

function CadenceSelect({ value, onChange }: { value: Cadence; onChange: (v: Cadence) => void }) {
  const { label } = useCadenceMaps();
  return (
    <Select value={value} onValueChange={(v) => onChange(v as Cadence)}>
      <SelectTrigger>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {CADENCES.map((c) => (
          <SelectItem key={c} value={c}>
            {label[c]}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

// Value column for a recurring line: the native amount at its own cadence, plus
// the cycle-equivalent underneath when the line's cadence differs from the
// space cycle (so a weekly wage in a monthly cycle shows "≈ €X/mo").
function CadenceLineValue({
  nativeAmount,
  monthlyAmount,
  cadence,
  cycle,
}: {
  nativeAmount: number;
  monthlyAmount: number;
  cadence: Cadence;
  cycle: Cycle;
}) {
  const { short } = useCadenceMaps();
  return (
    <span className="flex flex-col items-end leading-tight">
      <span className="tabular-nums font-medium">
        {money(nativeAmount)}
        {short[cadence]}
      </span>
      {cadence !== cycle && (
        <span className="text-[10px] text-muted-foreground tabular-nums">
          ≈ {money(perCycleFromMonthly(monthlyAmount, cycle))}
          {short[cycle]}
        </span>
      )}
    </span>
  );
}

// Recurring-income categories for a household.
const PERSONAL_INCOME_TYPES = ["salary", "rent", "pension", "benefits", "other"] as const;
type IncomeType = (typeof PERSONAL_INCOME_TYPES)[number];

export function IncomesSection({
  householdId,
  cycle = "monthly",
}: {
  householdId: string;
  cycle?: Cycle;
}) {
  const t = useT();
  const qc = useQueryClient();
  const cadenceMaps = useCadenceMaps();
  const upsert = useServerFn(upsertIncome);
  const del = useServerFn(deleteIncome);
  const { data: rows, refetch } = useQuery({
    queryKey: ["incomes", householdId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("incomes")
        .select("*")
        .eq("household_id", householdId)
        .order("created_at");
      if (error) throw error;
      return data;
    },
  });
  const [label, setLabel] = useState("");
  const [amount, setAmount] = useState("");
  const [type, setType] = useState<IncomeType>("salary");
  const [cadence, setCadence] = useState<Cadence>("monthly");
  const typeOptions = PERSONAL_INCOME_TYPES;

  const TYPE_LABEL: Record<string, string> = {
    salary: t("income.typeSalary"),
    rent: t("income.typeRent"),
    pension: t("income.typePension"),
    benefits: t("income.typeBenefits"),
    services: t("income.typeServices"),
    sales: t("income.typeSales"),
    subscriptions: t("income.typeSubscriptions"),
    interest: t("income.typeInterest"),
    grants: t("income.typeGrants"),
    other: t("income.typeOther"),
  };

  async function add() {
    if (!label || !amount) return;
    await upsert({
      data: {
        household_id: householdId,
        label,
        native_amount: parseFloat(amount) || 0,
        cadence,
        type,
      },
    });
    setLabel("");
    setAmount("");
    setCadence("monthly");
    refetch();
    invalidateHouseholdData(qc);
    qc.invalidateQueries({ queryKey: ["allocations"] });
  }
  // Change the income type/category of an existing line, keeping amount+cadence.
  async function setRowType(
    r: {
      id: string;
      label: string;
      native_amount: number | string | null;
      monthly_amount: number | string;
      cadence: string | null;
      owner_user_id?: string | null;
    },
    next: IncomeType,
  ) {
    await upsert({
      data: {
        id: r.id,
        household_id: householdId,
        label: r.label,
        native_amount: Number(r.native_amount ?? r.monthly_amount) || 0,
        cadence: (r.cadence as Cadence) ?? "monthly",
        type: next,
      },
    });
    refetch();
    invalidateHouseholdData(qc);
    qc.invalidateQueries({ queryKey: ["allocations"] });
  }
  async function remove(id: string) {
    await del({ data: { id } });
    refetch();
    invalidateHouseholdData(qc);
    qc.invalidateQueries({ queryKey: ["allocations"] });
  }

  const total = (rows ?? []).reduce((s, r) => s + Number(r.monthly_amount), 0);

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-row items-start justify-between gap-3">
          <div>
            <CardTitle>{t("income.title")}</CardTitle>
            <CardDescription>
              {t("common.total")}:{" "}
              <span className="font-medium text-foreground">
                {money(perCycleFromMonthly(total, cycle))}
                {cadenceMaps.short[cycle]}
              </span>
            </CardDescription>
          </div>
          <StatementImportButton householdId={householdId} />
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {(rows?.length ?? 0) > 0 &&
          !(rows ?? []).some((r) => r.type === "salary") && (
            <div className="flex items-start gap-2 rounded-lg border border-amber-500/40 bg-amber-500/5 p-2.5 text-xs">
              <AlertTriangle className="size-3.5 mt-0.5 shrink-0 text-amber-600" />
              <p>{t("income.tagSalaryHint")}</p>
            </div>
          )}
        <ul className="divide-y">
          {(rows ?? []).map((r) => (
            <li key={r.id} className="flex items-center justify-between gap-2 py-2">
              <span className="flex items-center gap-2 min-w-0">
                <span className="truncate">{r.label}</span>
                <Select value={r.type} onValueChange={(v) => setRowType(r, v as IncomeType)}>
                  <SelectTrigger
                    className="h-6 w-auto shrink-0 gap-1 border-none bg-muted/60 px-2 text-[11px] text-muted-foreground"
                    aria-label={t("categoryMgr.title")}
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {typeOptions.map((ty) => (
                      <SelectItem key={ty} value={ty}>
                        {TYPE_LABEL[ty]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </span>

              <div className="flex items-center gap-3 shrink-0">
                <CadenceLineValue
                  nativeAmount={Number(r.native_amount ?? r.monthly_amount)}
                  monthlyAmount={Number(r.monthly_amount)}
                  cadence={(r.cadence as Cadence) ?? "monthly"}
                  cycle={cycle}
                />
                <Button
                  aria-label={t("common.delete")}
                  variant="ghost"
                  size="icon"
                  onClick={() => remove(r.id)}
                >
                  <Trash2 className="size-4" />
                </Button>
              </div>
            </li>
          ))}
        </ul>
        <div className="grid grid-cols-1 md:grid-cols-[1.6fr_1fr_1fr_1fr_auto] gap-2">
          <Input
            placeholder={t("income.placeholder")}
            value={label}
            onChange={(e) => setLabel(e.target.value)}
          />
          <Select value={type} onValueChange={(v) => setType(v as IncomeType)}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {typeOptions.map((ty) => (
                <SelectItem key={ty} value={ty}>
                  {TYPE_LABEL[ty]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <CadenceSelect value={cadence} onChange={setCadence} />
          <Input
            inputMode="decimal"
            placeholder="0.00"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />
          <Button onClick={add}>
            <Plus /> {t("common.add")}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

export function FixedExpensesSection({
  householdId,
  cycle = "monthly",
}: {
  householdId: string;
  cycle?: Cycle;
}) {
  const t = useT();
  const qc = useQueryClient();
  const cadenceMaps = useCadenceMaps();
  const upsert = useServerFn(upsertFixedExpense);
  const del = useServerFn(deleteFixedExpense);
  const { data: rows, refetch } = useQuery({
    queryKey: ["fixed", householdId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("fixed_expenses")
        .select("*")
        .eq("household_id", householdId)
        .order("created_at");
      if (error) throw error;
      return data;
    },
  });
  const [label, setLabel] = useState("");
  const [amount, setAmount] = useState("");
  const [cadence, setCadence] = useState<Cadence>("monthly");
  const { names: catNames } = useCategoryNames(householdId);
  const categoryOptions = catNames.length ? catNames : ["housing", "other"];
  const [category, setCategory] = useState("housing");
  const [intent, setIntent] = useState<IntentLevel>(() => defaultIntentForCategory("housing"));
  const [editingAmountId, setEditingAmountId] = useState<string | null>(null);
  const [amountDraft, setAmountDraft] = useState("");
  const [savingAmountId, setSavingAmountId] = useState<string | null>(null);
  const applyCategory = (v: string) => {
    setCategory(v);
    setIntent(defaultIntentForCategory(v));
  };

  useEffect(() => {
    if (categoryOptions.length && !categoryOptions.includes(category)) {
      applyCategory(categoryOptions[0]);
    }
  }, [categoryOptions, category]);

  async function add() {
    if (!label || !amount) return;
    await upsert({
      data: {
        household_id: householdId,
        label,
        category,
        native_amount: parseFloat(amount) || 0,
        cadence,
        intent,
      },
    });
    setLabel("");
    setAmount("");
    setCadence("monthly");
    refetch();
    qc.invalidateQueries({ queryKey: ["fixed-total", householdId] });
    qc.invalidateQueries({ queryKey: ["household"] });
    invalidateHouseholdData(qc);
  }

  // Change the category of an existing fixed cost (re-upsert with its current
  // values so amount/cadence/need-level are preserved).
  async function setRowCategory(
    r: {
      id: string;
      label: string;
      native_amount: number | string | null;
      monthly_amount: number | string;
      cadence: string | null;
      intent?: string | null;
    },
    next: string,
  ) {
    await upsert({
      data: {
        id: r.id,
        household_id: householdId,
        label: r.label,
        category: next,
        native_amount: Number(r.native_amount ?? r.monthly_amount) || 0,
        cadence: (r.cadence as Cadence) ?? "monthly",
        intent: (r.intent as IntentLevel) ?? defaultIntentForCategory(next),
      },
    });
    refetch();
    qc.invalidateQueries({ queryKey: ["fixed-total", householdId] });
    qc.invalidateQueries({ queryKey: ["household"] });
    invalidateHouseholdData(qc);
  }

  // Update just the need-level of an existing fixed cost (re-upsert with its
  // current values so the amount/cadence are preserved).
  async function setRowIntent(
    r: {
      id: string;
      label: string;
      category: string | null;
      native_amount: number | string | null;
      monthly_amount: number | string;
      cadence: string | null;
    },
    next: IntentLevel,
  ) {
    await upsert({
      data: {
        id: r.id,
        household_id: householdId,
        label: r.label,
        category: r.category ?? null,
        native_amount: Number(r.native_amount ?? r.monthly_amount) || 0,
        cadence: (r.cadence as Cadence) ?? "monthly",
        intent: next,
      },
    });
    refetch();
    invalidateHouseholdData(qc);
  }

  const parsedAmountDraft = parseAmount(amountDraft);
  const amountDraftValid = parsedAmountDraft != null && parsedAmountDraft >= 0;

  function beginAmountEdit(r: {
    id: string;
    native_amount: number | string | null;
    monthly_amount: number | string;
  }) {
    setEditingAmountId(r.id);
    setAmountDraft((Number(r.native_amount ?? r.monthly_amount) || 0).toFixed(2));
  }

  // Update an amount in place while preserving the cost's category, cadence and
  // need-level. The server recalculates its monthly equivalent from the cadence.
  async function saveRowAmount(r: {
    id: string;
    label: string;
    category: string | null;
    native_amount: number | string | null;
    monthly_amount: number | string;
    cadence: string | null;
    intent?: string | null;
  }) {
    if (!amountDraftValid || parsedAmountDraft == null || savingAmountId) return;
    setSavingAmountId(r.id);
    try {
      await upsert({
        data: {
          id: r.id,
          household_id: householdId,
          label: r.label,
          category: r.category ?? null,
          native_amount: parsedAmountDraft,
          cadence: (r.cadence as Cadence) ?? "monthly",
          intent: (r.intent as IntentLevel) ?? defaultIntentForCategory(r.category ?? "other"),
        },
      });
      setEditingAmountId(null);
      await refetch();
      qc.invalidateQueries({ queryKey: ["fixed-total", householdId] });
      qc.invalidateQueries({ queryKey: ["household"] });
      invalidateHouseholdData(qc);
    } finally {
      setSavingAmountId(null);
    }
  }

  async function remove(id: string) {
    await del({ data: { id } });
    refetch();
    qc.invalidateQueries({ queryKey: ["fixed-total", householdId] });
    qc.invalidateQueries({ queryKey: ["household"] });
    invalidateHouseholdData(qc);
  }

  const total = (rows ?? []).reduce((s, r) => s + Number(r.monthly_amount), 0);

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-row items-start justify-between gap-3">
          <div>
            <CardTitle>{t("fixed.title")}</CardTitle>
            <CardDescription>
              {t("fixed.description")} {t("common.total")}:{" "}
              <span className="font-medium text-foreground">
                {money(perCycleFromMonthly(total, cycle))}
                {cadenceMaps.short[cycle]}
              </span>
            </CardDescription>
          </div>
          <StatementImportButton householdId={householdId} />
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <ul className="divide-y">
          {(rows ?? []).map((r) => (
            <li key={r.id} className="flex items-center justify-between gap-2 py-2">
              <div className="min-w-0">
                <p className="truncate">{r.label}</p>
                <div className="mt-0.5 flex flex-wrap items-center gap-1.5">
                  <CategorySelect
                    householdId={householdId}
                    value={r.category ?? categoryOptions[0]}
                    onChange={(v) => setRowCategory(r, v)}
                    fallback={categoryOptions}
                    triggerClassName="h-6 w-auto gap-1 border-none bg-muted/60 px-2 text-[11px] text-muted-foreground"
                    ariaLabel={t("categoryMgr.title")}
                  />

                  <Select
                    value={resolveIntent(r)}
                    onValueChange={(v) => setRowIntent(r, v as IntentLevel)}
                  >
                    <SelectTrigger
                      className="h-6 w-auto gap-1 border-none bg-muted/60 px-2 text-[11px] text-muted-foreground"
                      aria-label={t("intent.label")}
                    >
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {INTENT_LEVELS.map((lvl) => (
                        <SelectItem key={lvl} value={lvl}>
                          {t(intentLabelKey(lvl) as MessageKey)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                {editingAmountId === r.id ? (
                  <div className="flex items-center gap-1">
                    <Input
                      autoFocus
                      inputMode="decimal"
                      aria-label={`${t("common.edit")}: ${r.label}`}
                      aria-invalid={!amountDraftValid}
                      className="h-8 w-24 px-2 text-right tabular-nums"
                      value={amountDraft}
                      onChange={(e) => setAmountDraft(e.target.value)}
                      onFocus={(e) => e.target.select()}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          void saveRowAmount(r);
                        } else if (e.key === "Escape") {
                          setEditingAmountId(null);
                        }
                      }}
                    />
                    <span className="w-7 text-xs text-muted-foreground">
                      {cadenceMaps.short[(r.cadence as Cadence) ?? "monthly"]}
                    </span>
                    <Button
                      aria-label={t("common.save")}
                      variant="ghost"
                      size="icon"
                      className="size-8"
                      disabled={!amountDraftValid || savingAmountId === r.id}
                      onClick={() => void saveRowAmount(r)}
                    >
                      <Check className="size-4" />
                    </Button>
                    <Button
                      aria-label={t("common.cancel")}
                      variant="ghost"
                      size="icon"
                      className="size-8"
                      disabled={savingAmountId === r.id}
                      onClick={() => setEditingAmountId(null)}
                    >
                      <X className="size-4" />
                    </Button>
                  </div>
                ) : (
                  <Button
                    variant="ghost"
                    aria-label={`${t("common.edit")}: ${r.label}`}
                    title={t("common.edit")}
                    className="group h-auto gap-1 px-1.5 py-1"
                    onClick={() => beginAmountEdit(r)}
                  >
                    <CadenceLineValue
                      nativeAmount={Number(r.native_amount ?? r.monthly_amount)}
                      monthlyAmount={Number(r.monthly_amount)}
                      cadence={(r.cadence as Cadence) ?? "monthly"}
                      cycle={cycle}
                    />
                    <Pencil className="size-3.5 text-muted-foreground opacity-60 transition-opacity group-hover:opacity-100" />
                  </Button>
                )}
                {editingAmountId !== r.id && (
                  <Button
                    aria-label={t("common.delete")}
                    variant="ghost"
                    size="icon"
                    onClick={() => remove(r.id)}
                  >
                    <Trash2 className="size-4" />
                  </Button>
                )}
              </div>
            </li>
          ))}
        </ul>
        <div className="grid grid-cols-1 md:grid-cols-[1.6fr_1fr_1fr_1fr_1fr_auto] gap-2">
          <Input
            placeholder={t("fixed.placeholder")}
            value={label}
            onChange={(e) => setLabel(e.target.value)}
          />
          <CategorySelect
            householdId={householdId}
            value={category}
            onChange={applyCategory}
            fallback={categoryOptions}
          />

          <Select value={intent} onValueChange={(v) => setIntent(v as IntentLevel)}>
            <SelectTrigger aria-label={t("intent.label")}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {INTENT_LEVELS.map((lvl) => (
                <SelectItem key={lvl} value={lvl}>
                  {t(intentLabelKey(lvl) as MessageKey)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <CadenceSelect value={cadence} onChange={setCadence} />
          <Input
            inputMode="decimal"
            placeholder="0.00"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />
          <Button onClick={add}>
            <Plus /> {t("common.add")}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

export function BucketsSection({ householdId }: { householdId: string }) {
  const t = useT();
  const qc = useQueryClient();
  const upsert = useServerFn(upsertBucket);
  const del = useServerFn(deleteBucket);
  const { data: rows, refetch } = useQuery({
    queryKey: ["buckets-settings", householdId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("buckets")
        .select("*")
        .eq("household_id", householdId)
        .order("sort_order");
      if (error) throw error;
      return data;
    },
  });

  async function save(b: typeof rows extends (infer T)[] | null | undefined ? T : never) {
    await upsert({
      data: {
        id: b.id,
        household_id: householdId,
        name: b.name,
        target_type: b.target_type,
        target_value: Number(b.target_value),
        target_deadline: b.target_deadline ?? null,
        color: b.color,
        sort_order: b.sort_order,
        initial_balance: Number(b.initial_balance ?? 0),
        initial_funds_date: b.initial_funds_date ?? null,
        kind: (b.kind as "savings" | "emergency" | "investment") ?? "savings",
        emoji: (b.emoji as string | null) ?? null,
        why: (b.why as string | null) ?? null,
      },
    });
    qc.invalidateQueries({ queryKey: ["allocations"] });
    invalidateHouseholdData(qc);
    refetch();
  }
  async function remove(id: string) {
    await del({ data: { id } });
    refetch();
    qc.invalidateQueries({ queryKey: ["allocations"] });
    invalidateHouseholdData(qc);
  }
  async function addNew() {
    await upsert({
      data: {
        household_id: householdId,
        name: t("buckets.newBucketName"),
        target_type: "pct_surplus",
        target_value: 10,
        color: "#2c6e6b",
        sort_order: rows?.length ?? 0,
        initial_balance: 0,
        kind: "savings",
      },
    });
    invalidateHouseholdData(qc);
    refetch();
  }

  const pctTotal = (rows ?? [])
    .filter((r) => r.target_type === "pct_surplus")
    .reduce((s, r) => s + Number(r.target_value), 0);

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t("buckets.title")}</CardTitle>
        <CardDescription>
          {t("buckets.description", { pct: "<PCT>" })
            .split("<PCT>")
            .flatMap((part, i, arr) =>
              i < arr.length - 1
                ? [
                    part,
                    <span
                      key={i}
                      className={`font-medium ${pctTotal > 100 ? "text-destructive" : "text-foreground"}`}
                    >
                      {pctTotal}%
                    </span>,
                  ]
                : [part],
            )}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {(rows ?? []).map((b) => (
          <BucketRow key={b.id} bucket={b} onSave={save} onRemove={() => remove(b.id)} />
        ))}
        <Button variant="outline" onClick={addNew}>
          <Plus /> {t("buckets.add")}
        </Button>
      </CardContent>
    </Card>
  );
}

type BucketRowShape = {
  id: string;
  name: string;
  color?: string | null;
  target_type: string;
  target_value: number | string;
  target_deadline: string | null;
  priority?: number | null;
  initial_balance?: number | string | null;
  initial_funds_date?: string | null;
  kind?: "savings" | "emergency" | "investment" | null;
  emoji?: string | null;
  why?: string | null;
  [key: string]: unknown;
};

function BucketRow<T extends BucketRowShape>({
  bucket,
  onSave,
  onRemove,
}: {
  bucket: T;
  onSave: (b: T) => void;
  onRemove: () => void;
}) {
  const t = useT();
  const [b, setB] = useState(bucket);
  const dirty = JSON.stringify(b) !== JSON.stringify(bucket);

  return (
    <div className="rounded-lg border p-3 space-y-2">
      <div className="grid grid-cols-[auto_minmax(0,1fr)_auto_auto] gap-2 items-center">
        <EmojiPicker
          value={b.emoji ?? null}
          onChange={(emoji) => setB({ ...b, emoji })}
          ariaLabel={t("buckets.emoji")}
        />

        <Input
          value={b.name}
          onChange={(e) => setB({ ...b, name: e.target.value })}
          className="h-8"
          placeholder={t("buckets.name")}
        />
        <Input
          type="color"
          value={b.color ?? "#2c6e6b"}
          onChange={(e) => setB({ ...b, color: e.target.value })}
          className="w-10 h-8 p-1 shrink-0"
          aria-label={t("buckets.color")}
        />
        <Button
          aria-label={t("common.delete")}
          variant="ghost"
          size="icon"
          className="h-8 w-8 shrink-0"
          onClick={onRemove}
        >
          <Trash2 className="size-4" />
        </Button>
      </div>
      <div>
        <Label className="text-xs">{t("buckets.why")}</Label>
        <Input
          value={b.why ?? ""}
          onChange={(e) => setB({ ...b, why: e.target.value.slice(0, 140) || null })}
          className="h-8"
          placeholder={t("buckets.whyPlaceholder")}
        />
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        <div>
          <Label className="text-xs">{t("buckets.kindLabel")}</Label>
          <Select
            value={b.kind ?? "savings"}
            onValueChange={(v) => setB({ ...b, kind: v as "savings" | "emergency" | "investment" })}
          >
            <SelectTrigger className="h-8">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="savings">{t("buckets.kindSavings")}</SelectItem>
              <SelectItem value="emergency">{t("buckets.kindEmergency")}</SelectItem>
              <SelectItem value="investment">{t("buckets.kindInvestment")}</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label className="text-xs">{t("buckets.targetType")}</Label>
          <Select value={b.target_type} onValueChange={(v) => setB({ ...b, target_type: v })}>
            <SelectTrigger className="h-8">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="pct_surplus">{t("buckets.pctSurplus")}</SelectItem>
              <SelectItem value="fixed_monthly">{t("buckets.fixedMonthly")}</SelectItem>
              <SelectItem value="fixed_yearly">{t("buckets.fixedYearly")}</SelectItem>
              <SelectItem value="goal_by_date">{t("buckets.goalByDate")}</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label className="text-xs">
            {b.target_type === "pct_surplus"
              ? t("buckets.targetPct", { value: b.target_value })
              : b.target_type === "goal_by_date"
                ? t("buckets.goalAmount")
                : t("buckets.targetAmount")}
          </Label>
          {b.target_type === "pct_surplus" ? (
            <Slider
              value={[Number(b.target_value)]}
              min={0}
              max={100}
              step={1}
              onValueChange={(v) => setB({ ...b, target_value: v[0] })}
              className="mt-2.5"
            />
          ) : (
            <Input
              inputMode="decimal"
              value={b.target_value}
              onChange={(e) => setB({ ...b, target_value: parseFloat(e.target.value) || 0 })}
              className="h-8"
            />
          )}
        </div>
        <div>
          <Label className="text-xs">{t("buckets.initialBalance")}</Label>
          <Input
            inputMode="decimal"
            placeholder="0.00"
            value={b.initial_balance ?? 0}
            onChange={(e) => setB({ ...b, initial_balance: parseFloat(e.target.value) || 0 })}
            className="h-8"
          />
        </div>
        <div>
          <Label className="text-xs">{t("buckets.initialFundsDate")}</Label>
          <Input
            type="date"
            value={b.initial_funds_date ?? ""}
            onChange={(e) => setB({ ...b, initial_funds_date: e.target.value || null })}
            className="h-8"
          />
        </div>
        {b.target_type === "goal_by_date" && (
          <div className="col-span-2 sm:col-span-4">
            <Label className="text-xs">{t("buckets.reachBy")}</Label>
            <Input
              type="date"
              value={b.target_deadline ?? ""}
              onChange={(e) => setB({ ...b, target_deadline: e.target.value || null })}
              className="h-8"
            />
          </div>
        )}
      </div>
      {dirty && (
        <Button size="sm" onClick={() => onSave(b)} className="h-8">
          {t("common.saveChanges")}
        </Button>
      )}
    </div>
  );
}

function MembersSection({ householdId }: { householdId: string }) {
  const t = useT();
  const invite = useServerFn(inviteMember);
  const { data: members } = useQuery({
    queryKey: ["members", householdId],
    queryFn: async () => {
      const { data: hm } = await supabase
        .from("household_members")
        .select("user_id, role, joined_at")
        .eq("household_id", householdId);
      if (!hm?.length) return [];
      const ids = hm.map((m) => m.user_id);
      const { data: profiles } = await supabase
        .from("profiles")
        .select("user_id, display_name")
        .in("user_id", ids);
      return hm.map((m) => ({ ...m, profile: profiles?.find((p) => p.user_id === m.user_id) }));
    },
  });
  const { data: invites, refetch } = useQuery({
    queryKey: ["invites", householdId],
    queryFn: async () => {
      const { data } = await supabase
        .from("household_invitations")
        .select("*")
        .eq("household_id", householdId)
        .is("accepted_at", null)
        .order("created_at", { ascending: false });
      return data ?? [];
    },
  });
  const [email, setEmail] = useState("");
  const [copied, setCopied] = useState<string | null>(null);

  async function send() {
    if (!email) return;
    try {
      await invite({ data: { household_id: householdId, email } });
      setEmail("");
      toast.success(t("members.invitationCreatedToast"));
      refetch();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : t("members.failedToast"));
    }
  }

  function inviteLink(token: string) {
    return `${window.location.origin}/invite/${token}`;
  }

  async function copy(token: string) {
    await navigator.clipboard.writeText(inviteLink(token));
    setCopied(token);
    setTimeout(() => setCopied(null), 1500);
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t("members.title")}</CardTitle>
        <CardDescription>{t("members.description")}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <ul className="divide-y">
          {(members ?? []).map((m) => (
            <li key={m.user_id} className="flex justify-between py-2">
              <span>{m.profile?.display_name ?? t("members.fallbackName")}</span>
              <span className="text-xs uppercase text-muted-foreground">{m.role}</span>
            </li>
          ))}
        </ul>
        <div className="grid grid-cols-1 md:grid-cols-[1fr_auto] gap-2">
          <Input
            type="email"
            placeholder="partner@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <Button onClick={send}>
            <Mail /> {t("members.inviteBtn")}
          </Button>
        </div>
        {!!invites?.length && (
          <div className="space-y-2">
            <p className="text-sm font-medium">{t("members.pending")}</p>
            <ul className="space-y-2">
              {invites.map((i) => (
                <li
                  key={i.id}
                  className="flex items-center justify-between gap-2 rounded-md border p-2 text-sm"
                >
                  <div className="min-w-0">
                    <p className="truncate">{i.email}</p>
                    <p className="text-xs text-muted-foreground truncate">{inviteLink(i.token)}</p>
                  </div>
                  <Button size="sm" variant="outline" onClick={() => copy(i.token)}>
                    {copied === i.token ? (
                      <Check className="size-4" />
                    ) : (
                      <Copy className="size-4" />
                    )}
                  </Button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export function DebtsSection({ householdId }: { householdId: string }) {
  const t = useT();
  const DEBT_KINDS = debtKindOptions(t);
  const qc = useQueryClient();
  const upsert = useServerFn(upsertDebt);
  const del = useServerFn(deleteDebt);
  const { data: rows, refetch } = useQuery({
    queryKey: ["debts", householdId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("debts")
        .select("*")
        .eq("household_id", householdId)
        .order("created_at");
      if (error) throw error;
      return data ?? [];
    },
  });

  const [label, setLabel] = useState("");
  const [kind, setKind] = useState<DebtKind>("mortgage");
  const [monthly, setMonthly] = useState("");
  const [taeg, setTaeg] = useState("");
  const [principal, setPrincipal] = useState("");
  const [origPrincipal, setOrigPrincipal] = useState("");
  const [openedAt, setOpenedAt] = useState("");
  const [maturity, setMaturity] = useState("");

  function bumpCaches() {
    qc.invalidateQueries({ queryKey: ["debts-total", householdId] });
    qc.invalidateQueries({ queryKey: ["debts-section", householdId] });
    qc.invalidateQueries({ queryKey: ["household"] });
    invalidateHouseholdData(qc);
    qc.invalidateQueries({ queryKey: ["fixed-total", householdId] });
    qc.invalidateQueries({ queryKey: ["fixed-rows", householdId] });
  }

  async function add() {
    if (!label || !monthly) return;
    await upsert({
      data: {
        household_id: householdId,
        label,
        kind,
        monthly_amount: parseFloat(monthly) || 0,
        taeg_pct: taeg ? parseFloat(taeg) : null,
        principal_remaining: principal ? parseFloat(principal) : null,
        starting_principal: origPrincipal ? parseFloat(origPrincipal) : null,
        opened_at: openedAt || null,
        maturity_date: maturity || null,
      },
    });
    setLabel("");
    setMonthly("");
    setTaeg("");
    setPrincipal("");
    setOrigPrincipal("");
    setOpenedAt("");
    setMaturity("");
    refetch();
    bumpCaches();
  }

  async function remove(id: string) {
    await del({ data: { id } });
    refetch();
    bumpCaches();
  }

  const total = (rows ?? []).reduce((s, r) => s + Number(r.monthly_amount), 0);
  const principalTotal = (rows ?? []).reduce((s, r) => s + Number(r.principal_remaining ?? 0), 0);

  // Live "deduced rate" preview: solve the annual effective rate from the anchor
  // principal + monthly + months to maturity. This is what the app uses for
  // payoff/interest — the entered all-in rate is only a reference estimate.
  // The anchor mirrors the server: with an original amount + start date and no
  // balance-today, we anchor to the start date; otherwise to today.
  const balNum = parseFloat(principal);
  const origNum = parseFloat(origPrincipal);
  const mNum = parseFloat(monthly);
  const openedDate = openedAt ? new Date(openedAt) : null;
  const maturityDate = maturity ? new Date(maturity) : null;
  const historical = origNum > 0 && !!openedDate && !balNum;
  const anchorForPreview = historical ? openedDate! : new Date();
  const anchorPrincipalForPreview = historical ? origNum : balNum || origNum || 0;
  const termToMaturity = maturityDate
    ? differenceInCalendarMonths(maturityDate, anchorForPreview)
    : 0;
  const deducedRate =
    anchorPrincipalForPreview && mNum && termToMaturity > 0
      ? impliedAnnualRate(anchorPrincipalForPreview, mNum, termToMaturity)
      : null;
  const deducedUnsolvable = !!(
    anchorPrincipalForPreview &&
    mNum &&
    termToMaturity > 0 &&
    deducedRate == null
  );

  // For the historical path, project today's balance so the user can sanity-check
  // it against their bank statement before saving.
  let estBalanceToday: number | null = null;
  if (historical && deducedRate != null && mNum > 0 && openedDate) {
    const summary = scheduleSummary({
      principal: origNum,
      startingPrincipal: origNum,
      monthlyRate: monthlyRateFromTaeg(deducedRate),
      installment: mNum,
      anchorDate: openedDate,
      today: new Date(),
    });
    estBalanceToday = summary.remaining;
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
          <div className="min-w-0">
            <CardTitle>{t("debts.setupTitle")}</CardTitle>
            <CardDescription>
              {t("debts.setupDesc", {
                rate: t("settings.debtRateLabel"),
              })}{" "}
              {t("debts.totalLabel")}:{" "}
              <span className="font-medium text-foreground">{money(total)}</span>
              {principalTotal > 0 && (
                <>
                  {" "}
                  · {t("debts.principalOutstanding")}{" "}
                  <span className="font-medium text-foreground">{money(principalTotal)}</span>
                </>
              )}
              .
            </CardDescription>
          </div>
          <div className="shrink-0 self-start">
            <StatementImportButton householdId={householdId} />
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <ul className="divide-y">
          {(rows ?? []).map((r) => (
            <li
              key={r.id}
              className="flex flex-col gap-2 py-2 sm:flex-row sm:items-center sm:justify-between sm:gap-3"
            >
              <div className="min-w-0">
                <p className="truncate font-medium">{r.label}</p>
                <p className="text-xs text-muted-foreground break-words">
                  {debtKindLabel(t, r.kind)}
                  {r.taeg_pct != null &&
                    ` · ${t("debt.apr", { pct: Number(r.taeg_pct).toFixed(2) })}`}
                  {r.principal_remaining != null &&
                    ` · principal ${money(Number(r.principal_remaining))}`}
                  {r.maturity_date && ` · until ${r.maturity_date}`}
                </p>
              </div>
              <div className="flex items-center justify-between gap-3 shrink-0 sm:justify-end">
                <span className="tabular-nums font-medium">
                  {money(r.monthly_amount)}
                  <span className="text-xs text-muted-foreground">/mo</span>
                </span>
                <Button
                  aria-label={t("common.delete")}
                  variant="ghost"
                  size="icon"
                  onClick={() => remove(r.id)}
                >
                  <Trash2 className="size-4" />
                </Button>
              </div>
            </li>
          ))}
        </ul>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          <div>
            <Label className="text-xs">{t("debts.labelField")}</Label>
            <Input
              placeholder={t("debts.labelPh")}
              value={label}
              onChange={(e) => setLabel(e.target.value)}
            />
          </div>
          <div>
            <Label className="text-xs">{t("debts.typeField")}</Label>
            <Select value={kind} onValueChange={(v) => setKind(v as typeof kind)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {DEBT_KINDS.map((k) => (
                  <SelectItem key={k.value} value={k.value}>
                    {k.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
          <div>
            <Label className="text-xs">Monthly</Label>
            <Input
              inputMode="decimal"
              placeholder="0.00"
              value={monthly}
              onChange={(e) => setMonthly(e.target.value)}
            />
          </div>
          <div>
            <Label className="text-xs">{t("settings.debtRateLabel")} %</Label>
            <Input
              inputMode="decimal"
              placeholder="e.g. 4.25"
              value={taeg}
              onChange={(e) => setTaeg(e.target.value)}
            />
          </div>
          <div>
            <Label className="text-xs">Original amount borrowed</Label>
            <Input
              inputMode="decimal"
              placeholder="e.g. 150000"
              value={origPrincipal}
              onChange={(e) => setOrigPrincipal(e.target.value)}
            />
          </div>
          <div>
            <Label className="text-xs">Loan start date</Label>
            <Input type="date" value={openedAt} onChange={(e) => setOpenedAt(e.target.value)} />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <Label className="text-xs">Balance today (optional)</Label>
            <Input
              inputMode="decimal"
              placeholder="leave blank to estimate"
              value={principal}
              onChange={(e) => setPrincipal(e.target.value)}
            />
          </div>
          <div>
            <Label className="text-xs">Maturity</Label>
            <Input type="date" value={maturity} onChange={(e) => setMaturity(e.target.value)} />
          </div>
        </div>
        <p className="text-xs text-muted-foreground">
          Enter the original amount and start date and we estimate today&apos;s balance and your
          progress automatically. If you know today&apos;s exact balance, fill it in and we start
          from there.
        </p>
        {estBalanceToday != null && (
          <p className="text-xs text-muted-foreground">
            Estimated balance today:{" "}
            <span className="font-medium text-foreground">{money(estBalanceToday)}</span>
          </p>
        )}
        {deducedRate != null && (
          <p className="text-xs text-muted-foreground">
            Deduced rate (used for payoff calculations):{" "}
            <span className="font-medium text-foreground">{deducedRate.toFixed(2)}%</span>
          </p>
        )}
        {deducedUnsolvable && (
          <p className="text-xs text-destructive">
            These values don&apos;t add up. The monthly payment is too low to clear the principal by
            that date. Payoff will use your entered rate instead.
          </p>
        )}

        <div className="flex justify-end">
          <Button onClick={add}>
            <Plus /> Add debt
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
