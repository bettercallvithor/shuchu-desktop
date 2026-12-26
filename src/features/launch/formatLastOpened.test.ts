import { expect, test } from "vitest";
import { formatLastOpened } from "@/features/launch/formatLastOpened";

test("says today, the day, or the day with its year when it's another one", () => {
  // Local times, so the test passes in any time zone.
  const now = new Date(2026, 11, 26, 20);
  const thisMorning = new Date(2026, 11, 26, 8).toISOString();
  const thisYear = new Date(2026, 11, 9).toISOString();
  const lastYear = new Date(2025, 11, 9).toISOString();

  expect(formatLastOpened(thisMorning, now)).toBe("today");
  expect(formatLastOpened(thisYear, now)).toBe("Dec 9");
  expect(formatLastOpened(lastYear, now)).toBe("Dec 9, 2025");
});
