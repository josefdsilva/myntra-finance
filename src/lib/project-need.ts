// How much a project needs per month — the ONE definition every screen uses
// (Projects, Dashboard, tips, analysis, the money-received suggestion).
//
// For a goal with a deadline the amount is the REMAINING gap (target minus what
// the project already holds) spread over the months left. Dividing the whole
// target instead asks the household to save money it has already saved.

export type ProjectNeedInput = {
  target_type: string;
  target_value: number | string;
  target_deadline?: string | null;
};

/** Whole months left until a deadline, counting the current one; at least 1. */
export function monthsUntil(deadline: string | null | undefined, now: Date = new Date()): number {
  if (!deadline) return 1;
  const t = new Date(deadline);
  if (Number.isNaN(t.getTime())) return 1;
  const m =
    (t.getFullYear() - now.getFullYear()) * 12 +
    (t.getMonth() - now.getMonth()) +
    (t.getDate() >= now.getDate() ? 0 : -1) +
    1;
  return Math.max(1, m);
}

/**
 * Monthly amount a project calls for.
 * @param surplus monthly surplus, used by percentage-of-surplus projects
 * @param saved   what the project already holds (starting balance + funding + net transfers)
 */
export function projectMonthlyNeed(
  b: ProjectNeedInput,
  surplus: number,
  saved: number,
  now: Date = new Date(),
): number {
  const v = Number(b.target_value) || 0;
  if (b.target_type === "pct_surplus") return (surplus * v) / 100;
  if (b.target_type === "fixed_monthly") return v;
  if (b.target_type === "fixed_yearly") return v / 12;
  if (b.target_type === "goal_by_date") {
    return Math.max(0, v - Math.max(0, saved)) / monthsUntil(b.target_deadline, now);
  }
  return v;
}

type AllocationRow = { bucket_id: string; amount: number | string };
type MovementRow = {
  amount: number | string;
  to_type: string | null;
  from_type: string | null;
  to_id: string | null;
  from_id: string | null;
};

/** Money added to each project since tracking began: funding plus net transfers. */
export function contributionsByProject(
  allocations: AllocationRow[],
  movements: MovementRow[],
): Record<string, number> {
  const map: Record<string, number> = {};
  for (const a of allocations) map[a.bucket_id] = (map[a.bucket_id] ?? 0) + Number(a.amount);
  for (const m of movements) {
    if (m.to_type === "bucket" && m.to_id) map[m.to_id] = (map[m.to_id] ?? 0) + Number(m.amount);
    if (m.from_type === "bucket" && m.from_id)
      map[m.from_id] = (map[m.from_id] ?? 0) - Number(m.amount);
  }
  return map;
}
