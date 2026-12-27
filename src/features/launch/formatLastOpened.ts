/**
 * Writes when a vault was last opened, as the user reads it: "today", "Dec 9" or, in another year,
 * "Dec 9, 2025". Uses the user's time zone.
 *
 * @param lastOpened When the vault was last opened, as RFC 3339 text.
 * @param now The current time, which decides what is today and this year.
 */
export function formatLastOpened(lastOpened: string, now: Date) {
  const date = new Date(lastOpened);
  if (date.toDateString() === now.toDateString()) return "today";

  const sameYear = date.getFullYear() === now.getFullYear();
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: sameYear ? undefined : "numeric",
  });
}
