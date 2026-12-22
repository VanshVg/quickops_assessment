import { describe, expect, it } from "vitest";
import { formatDate } from "@/lib/utils/date.util";

describe("formatDate", () => {
  it("shows an unambiguous UTC date", () => {
    expect(formatDate("2026-11-10T09:00:00.000Z")).toBe(
      "10 Nov 2026, 09:00 UTC",
    );
  });
});
