import { describe, expect, it } from "bun:test";
import { contributionsByProject, monthsUntil, projectMonthlyNeed } from "./project-need";

const now = new Date("2026-12-02T12:00:00Z");

describe("projectMonthlyNeed", () => {
  it("spreads only the remaining gap of a dated goal over the months left", () => {
    const goal = { target_type: "goal_by_date", target_value: 16500, target_deadline: "2027-06-30" };
    expect(monthsUntil(goal.target_deadline, now)).toBe(7);
    // 16,500 target with 13,800 already saved: 2,700 left over 7 months.
    expect(projectMonthlyNeed(goal, 0, 13800, now)).toBeCloseTo(2700 / 7, 5);
  });

  it("asks for less when the deadline moves further away", () => {
    const near = { target_type: "goal_by_date", target_value: 10000, target_deadline: "2027-03-31" };
    const far = { ...near, target_deadline: "2028-03-31" };
    expect(projectMonthlyNeed(far, 0, 4000, now)).toBeLessThan(projectMonthlyNeed(near, 0, 4000, now));
  });

  it("asks for nothing once the goal is reached", () => {
    const goal = { target_type: "goal_by_date", target_value: 5000, target_deadline: "2027-06-30" };
    expect(projectMonthlyNeed(goal, 0, 5200, now)).toBe(0);
  });

  it("keeps fixed and percentage projects independent of the balance", () => {
    expect(projectMonthlyNeed({ target_type: "fixed_monthly", target_value: 150 }, 1000, 9999, now)).toBe(150);
    expect(projectMonthlyNeed({ target_type: "fixed_yearly", target_value: 1200 }, 1000, 9999, now)).toBe(100);
    expect(projectMonthlyNeed({ target_type: "pct_surplus", target_value: 20 }, 1000, 9999, now)).toBe(200);
  });
});

describe("contributionsByProject", () => {
  it("adds funding and transfers in, and subtracts transfers out", () => {
    const map = contributionsByProject(
      [
        { bucket_id: "a", amount: 1200 },
        { bucket_id: "a", amount: "100" },
      ],
      [
        { amount: 50, to_type: "bucket", to_id: "a", from_type: "cash", from_id: null },
        { amount: 300, to_type: "cash", to_id: null, from_type: "bucket", from_id: "a" },
      ],
    );
    expect(map["a"]).toBe(1050);
  });
});
