import { CantCallReasonId, type Reason } from "@/shared/answer";
import { callCommand } from "@/shared/commands/callCommand";

/** The titles that are the same for every action, by the ID of the reason. */
const sharedTitles: Record<string, string | undefined> = {
  [CantCallReasonId.Unexpected]: "Something went wrong",
};

/**
 * Shows the user why something failed, and answers whether they chose the first button. It's also
 * `false` when the message can't be shown.
 *
 * @param title What failed. When the reason's ID is `unexpected`, the title is "Something went
 * wrong" instead.
 * @param reason Why it failed, from the command's answer.
 * @param buttons The texts of the first and the second button. Closing the message counts as
 * choosing the second one. Without them, the message only has OK.
 */
export async function showError(
  title: string,
  reason: Reason<string>,
  buttons?: [first: string, second: string],
) {
  const answer = await callCommand<boolean, never>("show_error", {
    title: sharedTitles[reason.id] ?? title,
    text: reason.text,
    buttons,
  });

  return answer.ok && answer.value;
}
