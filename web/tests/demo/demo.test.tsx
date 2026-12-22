import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { JobRow } from "@/components/feed/JobRow";
import { demoRows } from "@/lib/demo/data";
import { isPublicRoute } from "@/lib/auth/routes";

describe("public demo", () => {
  it("is a public route", () => {
    expect(isPublicRoute("/demo")).toBe(true);
  });

  it("scores every made-up job with the real scorer, best fit first", () => {
    const rows = demoRows(new Date("2026-12-22T12:00:00Z"));
    expect(rows.length).toBeGreaterThan(0);
    for (const r of rows) {
      expect(r.match).toBeDefined();
      expect(r.companyName).toMatch(/\(sample\)$/);
      expect(r.applyUrl).toBeNull();
      // every sample job is one the sample profile can take, so none is blocked by a hard rule
      expect(r.match!.blocked).toBeNull();
    }
    const scores = rows.map((r) => r.match!.score);
    expect([...scores].sort((a, b) => b - a)).toEqual(scores);
  });

  it("renders a demo row without a detail link, apply link or Save button", () => {
    const [row] = demoRows(new Date("2026-12-22T12:00:00Z"));
    render(<ul><JobRow row={row} demo /></ul>);
    expect(screen.getByText(row.title).closest("a")).toBeNull();
    expect(screen.getByText("Sample job")).toBeTruthy();
    expect(screen.queryByRole("button", { name: /save/i })).toBeNull();
    expect(screen.queryByRole("link", { name: /apply/i })).toBeNull();
  });
});
