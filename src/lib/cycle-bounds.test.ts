import { describe, expect, it } from "bun:test";
import { historyFloorFrom } from "./cycle-bounds";

describe("historyFloorFrom", () => {
  it("starts at the oldest entry or creation when history was never cleared", () => {
    const f = historyFloorFrom({ createdAt: "2026-06-29T10:00:00Z", firstEntryAt: "2026-06-25T00:00:00Z" });
    expect(f?.toISOString()).toBe("2026-06-25T00:00:00.000Z");
  });

  it("never reaches back before the moment the past history was cleared", () => {
    const f = historyFloorFrom({
      createdAt: "2026-06-29T10:00:00Z",
      historyStart: "2026-11-30T11:00:00Z",
      firstEntryAt: null,
    });
    expect(f?.toISOString()).toBe("2026-11-30T11:00:00.000Z");
  });
});
