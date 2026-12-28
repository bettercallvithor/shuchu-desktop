import { CantCallReasonId, type Reason } from "@/shared/answer";
import { callCommand } from "@/shared/commands/callCommand";

/** The titles that are the same for every action, by the ID of the reason. */
const sharedTitles: Record<string, string | undefined> = {
  [CantCallReasonId.Unexpected]: "Something went wrong",
};

/**
 * Shows the user why something failed. The answer's value says whether they chose the first button.
 *
 * @param title What failed. When the reason's ID is `unexpected`, the title is "Something went
 * wrong" instead.
 * @param reason Why it failed, from the command's answer.
 * @param buttons The texts of the first and the second button. Closing the message counts as
 * choosing the second one. Without them, the message only has OK.
 */
export function showErrorDialog(
  title: string,
  reason: Reason<string>,
  buttons?: [first: string, second: string],
) {
  return callCommand<boolean, never>("show_error_dialog", {
    title: sharedTitles[reason.id] ?? title,
    text: reason.text,
    buttons,
  });
}
